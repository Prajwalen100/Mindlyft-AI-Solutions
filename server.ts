import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
// Admin panel (/admin): CMS database, seed data and API routes
import { promoteScheduledPages } from './server/cmsHelpers';
import { seedCmsIfEmpty, syncSeededSectionsWithTheme } from './server/cmsSeed';
import { db as adminDb, initDatabase, UPLOADS_DIR } from './server/db';
import { adminAuthRouter } from './server/routes/adminAuthRoutes';
import { adminModulesRouter } from './server/routes/adminModulesRoutes';
import { adminPagesRouter } from './server/routes/adminPagesRoutes';
import { adminVisualRouter } from './server/routes/adminVisualRoutes';
import { publicCmsRouter } from './server/routes/publicCmsRoutes';

dotenv.config();

// Under IIS/iisnode PORT is a named pipe (\\.\pipe\...), not a number, so it
// must be passed through to listen() untouched.
const RAW_PORT = process.env.PORT;
const PORT: string | number =
  RAW_PORT && !/^\d+$/.test(RAW_PORT) ? RAW_PORT : Number(RAW_PORT || 3000);
const IS_PIPE = typeof PORT === 'string';
const SESSION_SIGNING_KEY = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

const DATA_DIR = path.resolve(process.cwd(), 'data');
fs.mkdirSync(DATA_DIR, { recursive: true });
const db = new DatabaseSync(path.join(DATA_DIR, 'mindlyft.db'));

db.exec(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    mobile TEXT NOT NULL,
    organisation TEXT NOT NULL DEFAULT '',
    user_type TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS revoked_tokens (
    jti TEXT PRIMARY KEY,
    expires_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS inquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    mobile TEXT NOT NULL DEFAULT '',
    organisation TEXT NOT NULL DEFAULT '',
    topic TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Received',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
  );
`);

// Admin panel database setup
initDatabase();
seedCmsIfEmpty();
syncSeededSectionsWithTheme();
promoteScheduledPages();

const inquiryColumns = db
  .prepare('PRAGMA table_info(inquiries)')
  .all() as Array<{ name: string }>;
if (!inquiryColumns.some((column) => column.name === 'mobile')) {
  db.exec("ALTER TABLE inquiries ADD COLUMN mobile TEXT NOT NULL DEFAULT ''");
}

const ALLOWED_USER_TYPES = new Set([
  'Enterprise Client',
  'Startup / Founder',
  'Research Collaborator',
  'Academic Partner',
  'Developer / Engineer',
]);

interface TokenPayload {
  jti: string;
  sub: number;
  email: string;
  exp: number;
}

interface AuthenticatedUser {
  id: number;
  fullName: string;
  email: string;
  mobile: string;
  organisation: string;
  userType: string;
  createdAt: string;
}

interface RequestWithUser extends Request {
  authUser?: AuthenticatedUser;
  authTokenPayload?: TokenPayload;
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

function signToken(userId: number, email: string): string {
  const payload: TokenPayload = {
    jti: crypto.randomUUID(),
    sub: userId,
    email,
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SIGNING_KEY).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): TokenPayload | null {
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;
  const encoded = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(encoded)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as TokenPayload;
    if (!payload.sub || !payload.email || !payload.exp || !payload.jti) return null;
    if (Date.now() > payload.exp) return null;

    const revoked = db.prepare('SELECT jti FROM revoked_tokens WHERE jti = ?').get(payload.jti);
    if (revoked) return null;

    return payload;
  } catch {
    return null;
  }
}

function mapUserRow(row: Record<string, unknown>): AuthenticatedUser {
  return {
    id: Number(row.id),
    fullName: String(row.full_name),
    email: String(row.email),
    mobile: String(row.mobile),
    organisation: String(row.organisation || ''),
    userType: String(row.user_type),
    createdAt: String(row.created_at),
  };
}

function getUserFromHeader(req: Request): { user: AuthenticatedUser; payload: TokenPayload } | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const payload = verifyToken(token);
  if (!payload) return null;

  const row = db
    .prepare(
      'SELECT id, full_name, email, mobile, organisation, user_type, created_at FROM users WHERE id = ?'
    )
    .get(payload.sub) as Record<string, unknown> | undefined;

  if (!row) return null;
  return { user: mapUserRow(row), payload };
}

function requireAuth(req: RequestWithUser, res: Response, next: NextFunction): void {
  const auth = getUserFromHeader(req);
  if (!auth) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  req.authUser = auth.user;
  req.authTokenPayload = auth.payload;
  next();
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE_RE = /^[+\d][\d\s()-]{6,19}$/;

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  // Admin panel: larger request bodies (media uploads, page content) and uploaded files
  app.use('/api/admin/media/upload', express.json({ limit: '36mb' }));
  app.use('/api/admin', express.json({ limit: '512kb' }));
  app.use('/uploads', express.static(UPLOADS_DIR));
  setInterval(() => {
    try {
      adminDb.prepare('DELETE FROM admin_sessions WHERE expires_at < ?').run(Date.now());
      promoteScheduledPages();
    } catch {
      // Ignore periodic task errors
    }
  }, 1000 * 60).unref();
  app.use(express.json({ limit: '64kb' }));

  // Admin panel API routes
  app.use(publicCmsRouter);
  app.use(adminAuthRouter);
  app.use('/api/admin', adminPagesRouter);
  app.use('/api/admin', adminModulesRouter);
  app.use('/api/admin', adminVisualRouter);

  // Clean up expired revoked tokens periodically
  setInterval(() => {
    try {
      db.prepare('DELETE FROM revoked_tokens WHERE expires_at < ?').run(Date.now());
    } catch {
      // Ignore cleanup errors
    }
  }, 1000 * 60 * 60).unref();

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/auth/register', (req: Request, res: Response) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const mobile = typeof body.mobile === 'string' ? body.mobile.trim() : '';
    const organisation = typeof body.organisation === 'string' ? body.organisation.trim() : '';
    const userType = typeof body.userType === 'string' ? body.userType.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const confirmPassword = typeof body.confirmPassword === 'string' ? body.confirmPassword : '';

    if (fullName.length < 2 || fullName.length > 100) {
      res.status(400).json({ error: 'Full name must be between 2 and 100 characters.' });
      return;
    }
    if (!EMAIL_RE.test(email) || email.length > 160) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!MOBILE_RE.test(mobile)) {
      res.status(400).json({ error: 'Please enter a valid mobile number.' });
      return;
    }
    if (!ALLOWED_USER_TYPES.has(userType)) {
      res.status(400).json({ error: 'Please select a valid user type.' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }
    if (password !== confirmPassword) {
      res.status(400).json({ error: 'Passwords do not match.' });
      return;
    }

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) {
      res.status(409).json({ error: 'An account with this email address already exists.' });
      return;
    }

    const passwordHash = hashPassword(password);
    const result = db
      .prepare(
        `INSERT INTO users (full_name, email, mobile, organisation, user_type, password_hash)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(fullName, email, mobile, organisation, userType, passwordHash);

    const userId = Number(result.lastInsertRowid);
    const userRow = db
      .prepare(
        'SELECT id, full_name, email, mobile, organisation, user_type, created_at FROM users WHERE id = ?'
      )
      .get(userId) as Record<string, unknown>;

    const user = mapUserRow(userRow);
    const token = signToken(user.id, user.email);
    res.status(201).json({ token, user });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!EMAIL_RE.test(email) || !password) {
      res.status(400).json({ error: 'Please enter both your email address and password.' });
      return;
    }

    const row = db
      .prepare(
        'SELECT id, full_name, email, mobile, organisation, user_type, password_hash, created_at FROM users WHERE email = ?'
      )
      .get(email) as Record<string, unknown> | undefined;

    if (!row || !verifyPassword(password, String(row.password_hash))) {
      res.status(401).json({ error: 'Invalid email address or password.' });
      return;
    }

    const user = mapUserRow(row);
    const token = signToken(user.id, user.email);
    res.json({ token, user });
  });

  app.post('/api/auth/forgot-password', (req: Request, res: Response) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (!EMAIL_RE.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    res.json({
      message:
        'If an account matches that email address, password recovery instructions have been queued.',
    });
  });

  app.post('/api/auth/logout', requireAuth, (req: RequestWithUser, res: Response) => {
    if (req.authTokenPayload) {
      db.prepare('INSERT OR IGNORE INTO revoked_tokens (jti, expires_at) VALUES (?, ?)').run(
        req.authTokenPayload.jti,
        req.authTokenPayload.exp
      );
    }
    res.json({ ok: true });
  });

  app.get('/api/auth/me', requireAuth, (req: RequestWithUser, res: Response) => {
    res.json({ user: req.authUser });
  });

  app.get('/api/inquiries', requireAuth, (req: RequestWithUser, res: Response) => {
    const user = req.authUser!;
    const rows = db
      .prepare(
        `SELECT id, name, email, mobile, organisation, topic, message, status, created_at
         FROM inquiries
         WHERE user_id = ? OR LOWER(email) = ?
         ORDER BY id DESC
         LIMIT 50`
      )
      .all(user.id, user.email.toLowerCase()) as Array<Record<string, unknown>>;

    res.json({
      inquiries: rows.map((r) => ({
        id: Number(r.id),
        name: String(r.name),
        email: String(r.email),
        mobile: String(r.mobile || ''),
        organisation: String(r.organisation || ''),
        topic: String(r.topic),
        message: String(r.message),
        status: String(r.status),
        createdAt: String(r.created_at),
      })),
    });
  });

  app.post('/api/inquiries', (req: Request, res: Response) => {
    const auth = getUserFromHeader(req);
    const body = (req.body ?? {}) as Record<string, unknown>;
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const mobile = typeof body.mobile === 'string' ? body.mobile.trim() : '';
    const organisation = typeof body.organisation === 'string' ? body.organisation.trim() : '';
    const topic = typeof body.topic === 'string' ? body.topic.trim() : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (name.length < 2 || name.length > 100) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (!EMAIL_RE.test(email) || email.length > 160) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!MOBILE_RE.test(mobile)) {
      res.status(400).json({ error: 'Please enter a valid mobile number.' });
      return;
    }
    if (organisation.length > 160) {
      res.status(400).json({ error: 'Please keep your organisation name under 160 characters.' });
      return;
    }
    if (topic.length === 0 || topic.length > 120) {
      res.status(400).json({ error: 'Please select an inquiry focus.' });
      return;
    }
    if (message.length < 10 || message.length > 2000) {
      res.status(400).json({ error: 'Please share a brief overview (at least 10 characters).' });
      return;
    }

    const result = db
      .prepare(
        `INSERT INTO inquiries (user_id, name, email, mobile, organisation, topic, message)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(auth ? auth.user.id : null, name, email, mobile, organisation, topic, message);

    res.status(201).json({
      id: Number(result.lastInsertRowid),
      message: 'Your inquiry has been recorded. Our team will respond within two working days.',
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    // Imported lazily so production never needs vite (a devDependency) installed.
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  // Binding a host alongside a named pipe is invalid, so only pass one for TCP.
  const onReady = () => {
    console.log(
      IS_PIPE
        ? `MindLyft AI server listening on pipe ${PORT}`
        : `MindLyft AI server listening on http://localhost:${PORT}`
    );
  };

  if (IS_PIPE) {
    app.listen(PORT as string, onReady);
  } else {
    app.listen(PORT as number, '0.0.0.0', onReady);
  }
}

startServer();

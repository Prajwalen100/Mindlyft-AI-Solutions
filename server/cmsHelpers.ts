import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { db } from './db';

export const SESSION_SIGNING_KEY =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

export const ADMIN_COOKIE_NAME = 'mindlyft_admin_token';
export const ADMIN_TOKEN_TTL_MS = 1000 * 60 * 60 * 24 * 7;

export const CMS_MODULES = [
  'dashboard',
  'pages',
  'sections',
  'homepage',
  'portfolio',
  'products',
  'services',
  'rnd',
  'team',
  'events',
  'navigation',
  'media',
  'seo',
  'settings',
  'users',
  'logs',
] as const;

export type CmsModule = (typeof CMS_MODULES)[number];
export type PermissionAction = 'view' | 'create' | 'edit' | 'delete' | 'publish';

export interface ModulePermission {
  module: string;
  canView: boolean;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  canPublish: boolean;
}

export interface AdminUserContext {
  id: number;
  fullName: string;
  email: string;
  roleId: number;
  roleSlug: string;
  roleName: string;
  isActive: boolean;
  permissions: Record<string, ModulePermission>;
}

export interface AdminRequest extends Request {
  adminUser?: AdminUserContext;
  adminJti?: string;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

interface AdminTokenPayload {
  jti: string;
  sub: number;
  email: string;
  roleSlug: string;
  kind: 'admin';
  exp: number;
}

export function signAdminToken(admin: { id: number; email: string; roleSlug: string }): {
  token: string;
  jti: string;
  expiresAt: number;
} {
  const jti = crypto.randomUUID();
  const expiresAt = Date.now() + ADMIN_TOKEN_TTL_MS;
  const payload: AdminTokenPayload = {
    jti,
    sub: admin.id,
    email: admin.email,
    roleSlug: admin.roleSlug,
    kind: 'admin',
    exp: expiresAt,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SIGNING_KEY).update(encoded).digest('base64url');
  db.prepare('INSERT INTO admin_sessions (jti, admin_id, expires_at) VALUES (?, ?, ?)').run(
    jti,
    admin.id,
    expiresAt
  );
  return { token: `${encoded}.${sig}`, jti, expiresAt };
}

export function verifyAdminToken(token: string): AdminTokenPayload | null {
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
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as AdminTokenPayload;
    if (payload.kind !== 'admin' || !payload.sub || !payload.jti || !payload.exp) return null;
    if (Date.now() > payload.exp) return null;
    const sessionRow = db
      .prepare('SELECT revoked, expires_at FROM admin_sessions WHERE jti = ?')
      .get(payload.jti) as { revoked: number; expires_at: number } | undefined;
    if (!sessionRow || sessionRow.revoked || Date.now() > sessionRow.expires_at) return null;
    return payload;
  } catch {
    return null;
  }
}

export function extractCookie(req: Request, name: string): string | null {
  const raw = req.headers.cookie;
  if (!raw) return null;
  const segments = raw.split(';');
  for (const seg of segments) {
    const idx = seg.indexOf('=');
    if (idx <= 0) continue;
    const k = seg.slice(0, idx).trim();
    if (k === name) {
      return decodeURIComponent(seg.slice(idx + 1).trim());
    }
  }
  return null;
}

export function extractAdminTokenFromRequest(req: Request): string | null {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    const bearer = auth.slice(7).trim();
    if (bearer) return bearer;
  }
  return extractCookie(req, ADMIN_COOKIE_NAME);
}

export function loadAdminUser(adminId: number): AdminUserContext | null {
  const row = db
    .prepare(
      `SELECT u.id, u.full_name, u.email, u.role_id, u.is_active, r.slug AS role_slug, r.name AS role_name
       FROM admin_users u
       JOIN admin_roles r ON r.id = u.role_id
       WHERE u.id = ?`
    )
    .get(adminId) as Record<string, unknown> | undefined;

  if (!row || !Number(row.is_active)) return null;

  const permRows = db
    .prepare('SELECT * FROM admin_permissions WHERE role_id = ?')
    .all(Number(row.role_id)) as Array<Record<string, unknown>>;

  const permissions: Record<string, ModulePermission> = {};
  for (const p of permRows) {
    const mod = String(p.module);
    permissions[mod] = {
      module: mod,
      canView: Boolean(Number(p.can_view)),
      canCreate: Boolean(Number(p.can_create)),
      canEdit: Boolean(Number(p.can_edit)),
      canDelete: Boolean(Number(p.can_delete)),
      canPublish: Boolean(Number(p.can_publish)),
    };
  }

  return {
    id: Number(row.id),
    fullName: String(row.full_name),
    email: String(row.email),
    roleId: Number(row.role_id),
    roleSlug: String(row.role_slug),
    roleName: String(row.role_name),
    isActive: Boolean(Number(row.is_active)),
    permissions,
  };
}

export function getAdminFromRequest(req: Request): { user: AdminUserContext; jti: string } | null {
  const token = extractAdminTokenFromRequest(req);
  if (!token) return null;
  const payload = verifyAdminToken(token);
  if (!payload) return null;
  const user = loadAdminUser(payload.sub);
  if (!user) return null;
  return { user, jti: payload.jti };
}

export function requireAdmin(req: AdminRequest, res: Response, next: NextFunction): void {
  const resolved = getAdminFromRequest(req);
  if (!resolved) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }
  req.adminUser = resolved.user;
  req.adminJti = resolved.jti;
  next();
}

export function hasPermission(
  admin: AdminUserContext | undefined,
  module: CmsModule,
  action: PermissionAction
): boolean {
  if (!admin) return false;
  if (admin.roleSlug === 'super_admin') return true;
  const p = admin.permissions[module];
  if (!p) return false;
  switch (action) {
    case 'view':
      return p.canView;
    case 'create':
      return p.canCreate;
    case 'edit':
      return p.canEdit;
    case 'delete':
      return p.canDelete;
    case 'publish':
      return p.canPublish;
  }
}

export function requirePermission(module: CmsModule, action: PermissionAction) {
  return (req: AdminRequest, res: Response, next: NextFunction): void => {
    if (!req.adminUser) {
      res.status(401).json({ error: 'Admin authentication required.' });
      return;
    }
    if (!hasPermission(req.adminUser, module, action)) {
      res.status(403).json({
        error: `Permission denied: "${action}" on module "${module}" requires higher privileges.`,
      });
      return;
    }
    next();
  };
}

export function logActivity(params: {
  admin?: AdminUserContext;
  module: string;
  action: string;
  entityType: string;
  entityId?: number | null;
  entityLabel: string;
  status?: string;
  details?: string;
}): void {
  db.prepare(
    `INSERT INTO activity_logs (admin_id, admin_name, admin_email, module, action, entity_type, entity_id, entity_label, status, details)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    params.admin?.id ?? null,
    params.admin?.fullName ?? 'System',
    params.admin?.email ?? '',
    params.module,
    params.action,
    params.entityType,
    params.entityId ?? null,
    params.entityLabel,
    params.status ?? 'published',
    params.details ?? ''
  );
}

export function recordRevision(params: {
  entityType: string;
  entityId: number;
  entityLabel: string;
  snapshot: unknown;
  action: 'save_draft' | 'publish' | 'unpublish' | 'restore' | 'update';
  admin?: AdminUserContext;
}): void {
  const row = db
    .prepare(
      'SELECT COALESCE(MAX(version_number), 0) AS max_ver FROM content_revisions WHERE entity_type = ? AND entity_id = ?'
    )
    .get(params.entityType, params.entityId) as { max_ver: number };
  const nextVer = Number(row.max_ver || 0) + 1;
  db.prepare(
    `INSERT INTO content_revisions (entity_type, entity_id, entity_label, version_number, snapshot_json, action, created_by, created_by_name)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    params.entityType,
    params.entityId,
    params.entityLabel,
    nextVer,
    JSON.stringify(params.snapshot),
    params.action,
    params.admin?.id ?? null,
    params.admin?.fullName ?? 'System'
  );
}

export function safeJsonParse<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== 'string' || !raw.trim()) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function sanitizeSlug(input: string, ensureLeadingSlash = false): string {
  let s = input.trim().toLowerCase();
  s = s.replace(/\s+/g, '-').replace(/[^a-z0-9/_-]/g, '').replace(/\/+/g, '/');
  if (ensureLeadingSlash) {
    if (!s.startsWith('/')) s = `/${s}`;
    if (s.length > 1 && s.endsWith('/')) s = s.slice(0, -1);
  } else {
    s = s.replace(/^\/+|\/+$/g, '');
  }
  return s || (ensureLeadingSlash ? '/' : 'item');
}

export function publishPageSnapshot(pageId: number, admin?: AdminUserContext): void {
  const sections = db
    .prepare('SELECT * FROM page_sections WHERE page_id = ? ORDER BY display_order ASC, id ASC')
    .all(pageId) as Array<Record<string, unknown>>;

  for (const sec of sections) {
    const snap = {
      id: Number(sec.id),
      sectionKey: String(sec.section_key),
      sectionType: String(sec.section_type),
      title: String(sec.title),
      subheading: String(sec.subheading),
      description: String(sec.description),
      content: safeJsonParse(sec.content_json, {}),
      displayOrder: Number(sec.display_order),
      isVisible: Boolean(Number(sec.is_visible)),
      desktopVisible: Boolean(Number(sec.desktop_visible)),
      mobileVisible: Boolean(Number(sec.mobile_visible)),
    };
    db.prepare(
      `UPDATE page_sections
       SET status = 'published', published_snapshot_json = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).run(JSON.stringify(snap), Number(sec.id));
  }

  db.prepare(
    `UPDATE website_pages
     SET status = 'published', published_at = COALESCE(published_at, datetime('now')), scheduled_publish_at = NULL, updated_by = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(admin?.id ?? null, pageId);
}

export function promoteScheduledPages(): void {
  const duePages = db
    .prepare(
      `SELECT id, title FROM website_pages
       WHERE is_deleted = 0
         AND scheduled_publish_at IS NOT NULL
         AND datetime(scheduled_publish_at) <= datetime('now')
         AND status != 'published'`
    )
    .all() as Array<{ id: number; title: string }>;

  for (const page of duePages) {
    publishPageSnapshot(page.id);
    const fullPage = db.prepare('SELECT * FROM website_pages WHERE id = ?').get(page.id);
    const sections = db
      .prepare('SELECT * FROM page_sections WHERE page_id = ? ORDER BY display_order ASC')
      .all(page.id);
    recordRevision({
      entityType: 'page',
      entityId: page.id,
      entityLabel: page.title,
      snapshot: { page: fullPage, sections },
      action: 'publish',
    });
    logActivity({
      module: 'pages',
      action: 'scheduled_publish',
      entityType: 'page',
      entityId: page.id,
      entityLabel: page.title,
      status: 'published',
      details: 'Automatically published on schedule.',
    });
  }
}

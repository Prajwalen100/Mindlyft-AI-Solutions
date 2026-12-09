import { Router, type Request, type Response } from 'express';
import {
  ADMIN_COOKIE_NAME,
  ADMIN_TOKEN_TTL_MS,
  type AdminRequest,
  loadAdminUser,
  logActivity,
  promoteScheduledPages,
  requireAdmin,
  requirePermission,
  signAdminToken,
  verifyPassword,
} from '../cmsHelpers';
import { db } from '../db';

export const adminAuthRouter = Router();

adminAuthRouter.post('/api/admin/auth/login', (req: Request, res: Response) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!email || !password) {
    res.status(400).json({ error: 'Please enter both email and password.' });
    return;
  }

  const row = db
    .prepare(
      `SELECT u.id, u.full_name, u.email, u.password_hash, u.is_active, r.slug AS role_slug
       FROM admin_users u
       JOIN admin_roles r ON r.id = u.role_id
       WHERE u.email = ?`
    )
    .get(email) as
    | {
        id: number;
        full_name: string;
        email: string;
        password_hash: string;
        is_active: number;
        role_slug: string;
      }
    | undefined;

  if (!row || !verifyPassword(password, row.password_hash)) {
    res.status(401).json({ error: 'Invalid admin email or password.' });
    return;
  }

  if (!row.is_active) {
    res.status(403).json({ error: 'This admin account is deactivated.' });
    return;
  }

  db.prepare("UPDATE admin_users SET last_login_at = datetime('now') WHERE id = ?").run(row.id);

  const { token } = signAdminToken({
    id: row.id,
    email: row.email,
    roleSlug: row.role_slug,
  });

  const admin = loadAdminUser(row.id);
  if (!admin) {
    res.status(500).json({ error: 'Unable to load admin profile.' });
    return;
  }

  logActivity({
    admin,
    module: 'users',
    action: 'login',
    entityType: 'admin_user',
    entityId: admin.id,
    entityLabel: admin.email,
    status: 'active',
    details: 'Admin signed into CMS console.',
  });

  res.cookie(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: ADMIN_TOKEN_TTL_MS,
  });

  res.json({ token, admin });
});

adminAuthRouter.post('/api/admin/auth/logout', requireAdmin, (req: AdminRequest, res: Response) => {
  if (req.adminJti) {
    db.prepare('UPDATE admin_sessions SET revoked = 1 WHERE jti = ?').run(req.adminJti);
  }
  if (req.adminUser) {
    logActivity({
      admin: req.adminUser,
      module: 'users',
      action: 'logout',
      entityType: 'admin_user',
      entityId: req.adminUser.id,
      entityLabel: req.adminUser.email,
      status: 'active',
      details: 'Admin signed out.',
    });
  }
  res.clearCookie(ADMIN_COOKIE_NAME, { path: '/' });
  res.json({ ok: true });
});

adminAuthRouter.get('/api/admin/auth/me', requireAdmin, (req: AdminRequest, res: Response) => {
  res.json({ admin: req.adminUser });
});

adminAuthRouter.get(
  '/api/admin/dashboard',
  requireAdmin,
  requirePermission('dashboard', 'view'),
  (_req: AdminRequest, res: Response) => {
    promoteScheduledPages();

    const count = (sql: string) => Number((db.prepare(sql).get() as { cnt: number }).cnt || 0);

    const metrics = {
      totalPages: count('SELECT COUNT(*) AS cnt FROM website_pages WHERE is_deleted = 0'),
      publishedPages: count(
        "SELECT COUNT(*) AS cnt FROM website_pages WHERE is_deleted = 0 AND status = 'published'"
      ),
      draftPages: count(
        "SELECT COUNT(*) AS cnt FROM website_pages WHERE is_deleted = 0 AND status = 'draft'"
      ),
      hiddenPages: count(
        "SELECT COUNT(*) AS cnt FROM website_pages WHERE is_deleted = 0 AND status = 'hidden'"
      ),
      deletedPages: count('SELECT COUNT(*) AS cnt FROM website_pages WHERE is_deleted = 1'),
      totalSections: count(
        'SELECT COUNT(*) AS cnt FROM page_sections s JOIN website_pages p ON p.id = s.page_id WHERE p.is_deleted = 0'
      ),
      totalTeamMembers: count("SELECT COUNT(*) AS cnt FROM team_members WHERE status != 'archived'"),
      totalProducts: count('SELECT COUNT(*) AS cnt FROM products'),
      totalServices: count('SELECT COUNT(*) AS cnt FROM services'),
      totalProjects: count("SELECT COUNT(*) AS cnt FROM portfolio_projects WHERE status != 'archived'"),
      totalResearch: count('SELECT COUNT(*) AS cnt FROM research_projects'),
      totalEvents: count('SELECT COUNT(*) AS cnt FROM events_sessions'),
      totalMedia: count('SELECT COUNT(*) AS cnt FROM media_library'),
      totalInquiries: count('SELECT COUNT(*) AS cnt FROM inquiries'),
    };

    const recentActivities = db
      .prepare('SELECT * FROM activity_logs ORDER BY id DESC LIMIT 20')
      .all() as Array<Record<string, unknown>>;

    const recentRevisions = db
      .prepare(
        'SELECT id, entity_type, entity_id, entity_label, version_number, action, created_by_name, created_at FROM content_revisions ORDER BY id DESC LIMIT 12'
      )
      .all() as Array<Record<string, unknown>>;

    res.json({
      metrics,
      recentActivities: recentActivities.map((a) => ({
        id: Number(a.id),
        adminName: String(a.admin_name),
        adminEmail: String(a.admin_email),
        module: String(a.module),
        action: String(a.action),
        entityType: String(a.entity_type),
        entityId: a.entity_id ? Number(a.entity_id) : null,
        entityLabel: String(a.entity_label),
        status: String(a.status),
        details: String(a.details),
        createdAt: String(a.created_at),
      })),
      recentRevisions: recentRevisions.map((r) => ({
        id: Number(r.id),
        entityType: String(r.entity_type),
        entityId: Number(r.entity_id),
        entityLabel: String(r.entity_label),
        versionNumber: Number(r.version_number),
        action: String(r.action),
        createdByName: String(r.created_by_name),
        createdAt: String(r.created_at),
      })),
    });
  }
);

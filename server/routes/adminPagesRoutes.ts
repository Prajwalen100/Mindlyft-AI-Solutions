import { Router, type Response } from 'express';
import {
  type AdminRequest,
  hasPermission,
  logActivity,
  publishPageSnapshot,
  recordRevision,
  requireAdmin,
  requirePermission,
  safeJsonParse,
  sanitizeSlug,
} from '../cmsHelpers';
import { db } from '../db';

function syncPageNavigationItem({
  title,
  slug,
  oldSlug,
  pageType,
  status,
  navVisible,
  isDeleted,
}: {
  title: string;
  slug: string;
  oldSlug?: string;
  pageType: string;
  status: string;
  navVisible: boolean;
  isDeleted: boolean;
}) {
  const shouldShow = status === 'published' && navVisible && !isDeleted;
  const existingNav = db
    .prepare("SELECT * FROM navigation_items WHERE location = 'header' AND url IN (?, ?) ORDER BY id ASC LIMIT 1")
    .get(slug, oldSlug || slug) as Record<string, unknown> | undefined;

  if (existingNav) {
    const nextLabel = pageType === 'custom' ? title : String(existingNav.label);
    db.prepare(
      'UPDATE navigation_items SET label = ?, url = ?, is_visible = ? WHERE id = ?'
    ).run(nextLabel, slug, shouldShow ? 1 : 0, Number(existingNav.id));
    return;
  }

  if (shouldShow) {
    const maxRow = db
      .prepare("SELECT COALESCE(MAX(display_order), 0) AS max_ord FROM navigation_items WHERE location = 'header'")
      .get() as { max_ord: number };
    db.prepare(
      `INSERT INTO navigation_items (location, parent_id, label, url, is_external, is_visible, display_order, open_in_new_tab)
       VALUES ('header', NULL, ?, ?, 0, 1, ?, 0)`
    ).run(title, slug, Number(maxRow.max_ord || 0) + 1);
  }
}

export const adminPagesRouter = Router();
adminPagesRouter.use(requireAdmin);

function formatPageRow(row: Record<string, unknown>) {
  const pageId = Number(row.id);
  const seo = db.prepare('SELECT * FROM seo_metadata WHERE page_id = ?').get(pageId) as
    | Record<string, unknown>
    | undefined;
  const secCountRow = db
    .prepare('SELECT COUNT(*) AS cnt FROM page_sections WHERE page_id = ?')
    .get(pageId) as { cnt: number };

  return {
    id: pageId,
    title: String(row.title),
    slug: String(row.slug),
    pageType: String(row.page_type),
    description: String(row.description || ''),
    featuredImage: String(row.featured_image || ''),
    status: String(row.status),
    navVisible: Boolean(Number(row.nav_visible)),
    scheduledPublishAt: row.scheduled_publish_at ? String(row.scheduled_publish_at) : null,
    isDeleted: Boolean(Number(row.is_deleted)),
    deletedAt: row.deleted_at ? String(row.deleted_at) : null,
    publishedAt: row.published_at ? String(row.published_at) : null,
    updatedAt: String(row.updated_at),
    sectionCount: Number(secCountRow.cnt || 0),
    seo: seo
      ? {
          seoTitle: String(seo.seo_title || ''),
          metaDescription: String(seo.meta_description || ''),
          ogImage: String(seo.og_image || ''),
          socialTitle: String(seo.social_title || ''),
          socialDescription: String(seo.social_description || ''),
          canonicalUrl: String(seo.canonical_url || ''),
          robotsIndex: String(seo.robots_index || 'index'),
        }
      : {
          seoTitle: String(row.title),
          metaDescription: String(row.description || ''),
          ogImage: String(row.featured_image || ''),
          socialTitle: String(row.title),
          socialDescription: String(row.description || ''),
          canonicalUrl: '',
          robotsIndex: 'index',
        },
  };
}

function formatSectionRow(row: Record<string, unknown>) {
  return {
    id: Number(row.id),
    pageId: Number(row.page_id),
    sectionKey: String(row.section_key),
    sectionType: String(row.section_type),
    title: String(row.title || ''),
    subheading: String(row.subheading || ''),
    description: String(row.description || ''),
    content: safeJsonParse<Record<string, unknown>>(row.content_json, {}),
    displayOrder: Number(row.display_order),
    isVisible: Boolean(Number(row.is_visible)),
    desktopVisible: Boolean(Number(row.desktop_visible)),
    mobileVisible: Boolean(Number(row.mobile_visible)),
    status: String(row.status),
    hasUnpublishedChanges:
      row.status !== 'published' ||
      (() => {
        const snap = safeJsonParse<Record<string, unknown> | null>(row.published_snapshot_json, null);
        if (!snap) return true;
        return (
          snap.title !== String(row.title || '') ||
          snap.subheading !== String(row.subheading || '') ||
          snap.description !== String(row.description || '') ||
          Boolean(snap.isVisible) !== Boolean(Number(row.is_visible)) ||
          Boolean(snap.desktopVisible) !== Boolean(Number(row.desktop_visible)) ||
          Boolean(snap.mobileVisible) !== Boolean(Number(row.mobile_visible)) ||
          Number(snap.displayOrder) !== Number(row.display_order) ||
          JSON.stringify(snap.content ?? {}) !== JSON.stringify(safeJsonParse(row.content_json, {}))
        );
      })(),
    updatedAt: String(row.updated_at),
  };
}

function savePageRevision(pageId: number, action: 'save_draft' | 'publish' | 'unpublish' | 'restore' | 'update', req: AdminRequest) {
  const page = db.prepare('SELECT * FROM website_pages WHERE id = ?').get(pageId) as
    | Record<string, unknown>
    | undefined;
  if (!page) return;
  const sections = db
    .prepare('SELECT * FROM page_sections WHERE page_id = ? ORDER BY display_order ASC, id ASC')
    .all(pageId);
  const seo = db.prepare('SELECT * FROM seo_metadata WHERE page_id = ?').get(pageId);
  recordRevision({
    entityType: 'page',
    entityId: pageId,
    entityLabel: String(page.title),
    snapshot: { page, sections, seo },
    action,
    admin: req.adminUser,
  });
}

// --- WEBSITE PAGES ---

adminPagesRouter.get('/pages', requirePermission('pages', 'view'), (req: AdminRequest, res: Response) => {
  const includeDeleted = req.query.includeDeleted === '1';
  const rows = db
    .prepare(
      includeDeleted
        ? 'SELECT * FROM website_pages ORDER BY is_deleted ASC, id ASC'
        : 'SELECT * FROM website_pages WHERE is_deleted = 0 ORDER BY id ASC'
    )
    .all() as Array<Record<string, unknown>>;
  res.json({ pages: rows.map(formatPageRow) });
});

adminPagesRouter.post('/pages', requirePermission('pages', 'create'), (req: AdminRequest, res: Response) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const rawSlug = typeof body.slug === 'string' ? body.slug : title;
  const slug = sanitizeSlug(rawSlug, true);
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const featuredImage = typeof body.featuredImage === 'string' ? body.featuredImage.trim() : '';
  const status = ['published', 'draft', 'hidden'].includes(String(body.status))
    ? String(body.status)
    : 'draft';
  const navVisible = body.navVisible !== false ? 1 : 0;

  if (title.length < 2) {
    res.status(400).json({ error: 'Page title must be at least 2 characters.' });
    return;
  }

  const existing = db.prepare('SELECT id FROM website_pages WHERE slug = ?').get(slug);
  if (existing) {
    res.status(409).json({ error: `A page with URL slug "${slug}" already exists.` });
    return;
  }

  const seoTitle =
    typeof body.seoTitle === 'string' && body.seoTitle.trim() ? body.seoTitle.trim() : `${title} | MindLyft AI`;
  const seoDescription =
    typeof body.seoDescription === 'string' && body.seoDescription.trim()
      ? body.seoDescription.trim()
      : description;

  const insert = db
    .prepare(
      `INSERT INTO website_pages (title, slug, page_type, description, featured_image, status, nav_visible, updated_by)
       VALUES (?, ?, 'custom', ?, ?, ?, ?, ?)`
    )
    .run(title, slug, description, featuredImage, status, navVisible, req.adminUser?.id ?? null);

  const pageId = Number(insert.lastInsertRowid);

  db.prepare(
    `INSERT INTO seo_metadata (page_id, seo_title, meta_description, og_image, social_title, social_description)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(pageId, seoTitle, seoDescription, featuredImage, seoTitle, seoDescription);

  // Create default Hero section for new custom pages
  db.prepare(
    `INSERT INTO page_sections (page_id, section_key, section_type, title, subheading, description, content_json, display_order, is_visible, desktop_visible, mobile_visible, status)
     VALUES (?, ?, 'hero', ?, ?, ?, ?, 1, 1, 1, 1, ?)`
  ).run(
    pageId,
    `custom-hero-${pageId}`,
    title,
    'MindLyft AI Page',
    description || 'Edit this hero section or add more sections from the Section Builder.',
    JSON.stringify({
      primaryButtonText: 'Start a Project',
      primaryButtonLink: 'collab:Start a Project',
      alignment: 'center',
      bgType: 'gradient',
      bgGradient: 'linear-gradient(155deg, #06091E 0%, #130E3D 55%, #070C26 100%)',
    }),
    status === 'published' ? 'published' : 'draft'
  );

  if (status === 'published') {
    publishPageSnapshot(pageId, req.adminUser);
  }
  syncPageNavigationItem({
    title,
    slug,
    pageType: 'custom',
    status,
    navVisible: Boolean(navVisible),
    isDeleted: false,
  });

  savePageRevision(pageId, status === 'published' ? 'publish' : 'save_draft', req);
  logActivity({
    admin: req.adminUser,
    module: 'pages',
    action: 'create',
    entityType: 'page',
    entityId: pageId,
    entityLabel: `${title} (${slug})`,
    status,
    details: 'Created new website page.',
  });

  const created = db.prepare('SELECT * FROM website_pages WHERE id = ?').get(pageId) as Record<
    string,
    unknown
  >;
  res.status(201).json({ page: formatPageRow(created) });
});

adminPagesRouter.put('/pages/:id', requirePermission('pages', 'edit'), (req: AdminRequest, res: Response) => {
  const pageId = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM website_pages WHERE id = ?').get(pageId) as
    | Record<string, unknown>
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Page not found.' });
    return;
  }

  const body = (req.body ?? {}) as Record<string, unknown>;
  const title = typeof body.title === 'string' && body.title.trim() ? body.title.trim() : String(existing.title);
  const isSystem = String(existing.page_type).startsWith('system_');
  const nextSlug =
    !isSystem && typeof body.slug === 'string' && body.slug.trim()
      ? sanitizeSlug(body.slug, true)
      : String(existing.slug);

  if (nextSlug !== String(existing.slug)) {
    const clash = db
      .prepare('SELECT id FROM website_pages WHERE slug = ? AND id != ?')
      .get(nextSlug, pageId);
    if (clash) {
      res.status(409).json({ error: `Slug "${nextSlug}" is already in use.` });
      return;
    }
  }

  const description = typeof body.description === 'string' ? body.description.trim() : String(existing.description);
  const featuredImage =
    typeof body.featuredImage === 'string' ? body.featuredImage.trim() : String(existing.featured_image);
  const navVisible = body.navVisible !== undefined ? (body.navVisible ? 1 : 0) : Number(existing.nav_visible);

  let status = String(existing.status);
  if (typeof body.status === 'string' && ['published', 'draft', 'hidden'].includes(body.status)) {
    if (body.status === 'published' && !hasPermission(req.adminUser, 'pages', 'publish')) {
      res.status(403).json({ error: 'You do not have publish permissions.' });
      return;
    }
    status = body.status;
  }

  db.prepare(
    `UPDATE website_pages
     SET title = ?, slug = ?, description = ?, featured_image = ?, status = ?, nav_visible = ?, updated_by = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(title, nextSlug, description, featuredImage, status, navVisible, req.adminUser?.id ?? null, pageId);

  if (body.seoTitle !== undefined || body.seoDescription !== undefined) {
    const curSeo = db.prepare('SELECT * FROM seo_metadata WHERE page_id = ?').get(pageId) as
      | Record<string, unknown>
      | undefined;
    const seoTitle = typeof body.seoTitle === 'string' ? body.seoTitle.trim() : String(curSeo?.seo_title ?? title);
    const seoDesc =
      typeof body.seoDescription === 'string'
        ? body.seoDescription.trim()
        : String(curSeo?.meta_description ?? description);
    if (curSeo) {
      db.prepare(
        "UPDATE seo_metadata SET seo_title = ?, meta_description = ?, updated_at = datetime('now') WHERE page_id = ?"
      ).run(seoTitle, seoDesc, pageId);
    } else {
      db.prepare(
        'INSERT INTO seo_metadata (page_id, seo_title, meta_description) VALUES (?, ?, ?)'
      ).run(pageId, seoTitle, seoDesc);
    }
  }

  if (status === 'published') {
    publishPageSnapshot(pageId, req.adminUser);
  }
  syncPageNavigationItem({
    title,
    slug: nextSlug,
    oldSlug: String(existing.slug),
    pageType: String(existing.page_type),
    status,
    navVisible: Boolean(navVisible),
    isDeleted: Boolean(Number(existing.is_deleted)),
  });

  savePageRevision(pageId, status === 'published' ? 'publish' : 'save_draft', req);
  logActivity({
    admin: req.adminUser,
    module: 'pages',
    action: 'update',
    entityType: 'page',
    entityId: pageId,
    entityLabel: `${title} (${nextSlug})`,
    status,
    details: 'Updated page settings.',
  });

  const updated = db.prepare('SELECT * FROM website_pages WHERE id = ?').get(pageId) as Record<
    string,
    unknown
  >;
  res.json({ page: formatPageRow(updated) });
});

adminPagesRouter.post('/pages/:id/publish', requirePermission('pages', 'publish'), (req: AdminRequest, res: Response) => {
  const pageId = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM website_pages WHERE id = ? AND is_deleted = 0').get(pageId) as
    | Record<string, unknown>
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Page not found.' });
    return;
  }

  publishPageSnapshot(pageId, req.adminUser);
  syncPageNavigationItem({
    title: String(existing.title),
    slug: String(existing.slug),
    pageType: String(existing.page_type),
    status: 'published',
    navVisible: Boolean(Number(existing.nav_visible)),
    isDeleted: false,
  });
  savePageRevision(pageId, 'publish', req);
  logActivity({
    admin: req.adminUser,
    module: 'pages',
    action: 'publish',
    entityType: 'page',
    entityId: pageId,
    entityLabel: String(existing.title),
    status: 'published',
    details: 'Published page and all sections to live website.',
  });

  const updated = db.prepare('SELECT * FROM website_pages WHERE id = ?').get(pageId) as Record<string, unknown>;
  res.json({ page: formatPageRow(updated) });
});

adminPagesRouter.post('/pages/:id/unpublish', requirePermission('pages', 'publish'), (req: AdminRequest, res: Response) => {
  const pageId = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM website_pages WHERE id = ? AND is_deleted = 0').get(pageId) as
    | Record<string, unknown>
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Page not found.' });
    return;
  }

  db.prepare(
    "UPDATE website_pages SET status = 'draft', scheduled_publish_at = NULL, updated_by = ?, updated_at = datetime('now') WHERE id = ?"
  ).run(req.adminUser?.id ?? null, pageId);
  syncPageNavigationItem({
    title: String(existing.title),
    slug: String(existing.slug),
    pageType: String(existing.page_type),
    status: 'draft',
    navVisible: Boolean(Number(existing.nav_visible)),
    isDeleted: false,
  });

  savePageRevision(pageId, 'unpublish', req);
  logActivity({
    admin: req.adminUser,
    module: 'pages',
    action: 'unpublish',
    entityType: 'page',
    entityId: pageId,
    entityLabel: String(existing.title),
    status: 'draft',
    details: 'Unpublished page to draft.',
  });

  const updated = db.prepare('SELECT * FROM website_pages WHERE id = ?').get(pageId) as Record<string, unknown>;
  res.json({ page: formatPageRow(updated) });
});

adminPagesRouter.post('/pages/:id/schedule', requirePermission('pages', 'publish'), (req: AdminRequest, res: Response) => {
  const pageId = Number(req.params.id);
  const scheduledAt = typeof req.body?.scheduledPublishAt === 'string' ? req.body.scheduledPublishAt.trim() : '';
  if (!scheduledAt) {
    res.status(400).json({ error: 'Please specify a scheduled publish date/time.' });
    return;
  }
  const existing = db.prepare('SELECT * FROM website_pages WHERE id = ?').get(pageId) as
    | Record<string, unknown>
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Page not found.' });
    return;
  }

  db.prepare(
    "UPDATE website_pages SET scheduled_publish_at = ?, updated_by = ?, updated_at = datetime('now') WHERE id = ?"
  ).run(scheduledAt.replace('T', ' '), req.adminUser?.id ?? null, pageId);

  logActivity({
    admin: req.adminUser,
    module: 'pages',
    action: 'schedule',
    entityType: 'page',
    entityId: pageId,
    entityLabel: String(existing.title),
    status: 'scheduled',
    details: `Scheduled publish for ${scheduledAt}.`,
  });

  const updated = db.prepare('SELECT * FROM website_pages WHERE id = ?').get(pageId) as Record<string, unknown>;
  res.json({ page: formatPageRow(updated) });
});

adminPagesRouter.post('/pages/:id/duplicate', requirePermission('pages', 'create'), (req: AdminRequest, res: Response) => {
  const pageId = Number(req.params.id);
  const src = db.prepare('SELECT * FROM website_pages WHERE id = ?').get(pageId) as
    | Record<string, unknown>
    | undefined;
  if (!src) {
    res.status(404).json({ error: 'Source page not found.' });
    return;
  }

  const baseSlug = String(src.slug) === '/' ? '/home-copy' : `${String(src.slug)}-copy`;
  let candidate = baseSlug;
  let counter = 2;
  while (db.prepare('SELECT id FROM website_pages WHERE slug = ?').get(candidate)) {
    candidate = `${baseSlug}-${counter++}`;
  }

  const dupTitle = `${String(src.title)} (Copy)`;
  const insert = db
    .prepare(
      `INSERT INTO website_pages (title, slug, page_type, description, featured_image, status, nav_visible, updated_by)
       VALUES (?, ?, 'custom', ?, ?, 'draft', 0, ?)`
    )
    .run(dupTitle, candidate, String(src.description || ''), String(src.featured_image || ''), req.adminUser?.id ?? null);

  const newPageId = Number(insert.lastInsertRowid);

  const seo = db.prepare('SELECT * FROM seo_metadata WHERE page_id = ?').get(pageId) as
    | Record<string, unknown>
    | undefined;
  db.prepare(
    `INSERT INTO seo_metadata (page_id, seo_title, meta_description, og_image, social_title, social_description, robots_index)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    newPageId,
    `${String(seo?.seo_title || dupTitle)}`,
    String(seo?.meta_description || src.description || ''),
    String(seo?.og_image || src.featured_image || ''),
    String(seo?.social_title || dupTitle),
    String(seo?.social_description || ''),
    String(seo?.robots_index || 'index')
  );

  const sections = db
    .prepare('SELECT * FROM page_sections WHERE page_id = ? ORDER BY display_order ASC')
    .all(pageId) as Array<Record<string, unknown>>;
  for (const s of sections) {
    db.prepare(
      `INSERT INTO page_sections (page_id, section_key, section_type, title, subheading, description, content_json, display_order, is_visible, desktop_visible, mobile_visible, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'draft')`
    ).run(
      newPageId,
      `${String(s.section_key)}-copy-${newPageId}`,
      String(s.section_type),
      String(s.title),
      String(s.subheading),
      String(s.description),
      String(s.content_json),
      Number(s.display_order),
      Number(s.is_visible),
      Number(s.desktop_visible),
      Number(s.mobile_visible)
    );
  }

  savePageRevision(newPageId, 'save_draft', req);
  logActivity({
    admin: req.adminUser,
    module: 'pages',
    action: 'duplicate',
    entityType: 'page',
    entityId: newPageId,
    entityLabel: `${dupTitle} (${candidate})`,
    status: 'draft',
    details: `Duplicated from page "${String(src.title)}".`,
  });

  const created = db.prepare('SELECT * FROM website_pages WHERE id = ?').get(newPageId) as Record<
    string,
    unknown
  >;
  res.status(201).json({ page: formatPageRow(created) });
});

adminPagesRouter.delete('/pages/:id', requirePermission('pages', 'delete'), (req: AdminRequest, res: Response) => {
  const pageId = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM website_pages WHERE id = ?').get(pageId) as
    | Record<string, unknown>
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Page not found.' });
    return;
  }
  if (String(existing.slug) === '/') {
    res.status(400).json({ error: 'The Homepage (/) cannot be deleted. You can edit or hide its sections instead.' });
    return;
  }

  db.prepare(
    "UPDATE website_pages SET is_deleted = 1, deleted_at = datetime('now'), status = 'draft', updated_by = ?, updated_at = datetime('now') WHERE id = ?"
  ).run(req.adminUser?.id ?? null, pageId);
  syncPageNavigationItem({
    title: String(existing.title),
    slug: String(existing.slug),
    pageType: String(existing.page_type),
    status: 'draft',
    navVisible: false,
    isDeleted: true,
  });

  logActivity({
    admin: req.adminUser,
    module: 'pages',
    action: 'soft_delete',
    entityType: 'page',
    entityId: pageId,
    entityLabel: String(existing.title),
    status: 'deleted',
    details: 'Soft-deleted page (recoverable from Trash).',
  });

  res.json({ ok: true });
});

adminPagesRouter.post('/pages/:id/restore', requirePermission('pages', 'edit'), (req: AdminRequest, res: Response) => {
  const pageId = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM website_pages WHERE id = ?').get(pageId) as
    | Record<string, unknown>
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Page not found.' });
    return;
  }

  db.prepare(
    "UPDATE website_pages SET is_deleted = 0, deleted_at = NULL, status = 'draft', updated_by = ?, updated_at = datetime('now') WHERE id = ?"
  ).run(req.adminUser?.id ?? null, pageId);

  logActivity({
    admin: req.adminUser,
    module: 'pages',
    action: 'restore',
    entityType: 'page',
    entityId: pageId,
    entityLabel: String(existing.title),
    status: 'draft',
    details: 'Restored soft-deleted page as Draft.',
  });

  const restored = db.prepare('SELECT * FROM website_pages WHERE id = ?').get(pageId) as Record<
    string,
    unknown
  >;
  res.json({ page: formatPageRow(restored) });
});

// --- PAGE SECTIONS ---

adminPagesRouter.get(
  '/pages/:pageId/sections',
  requirePermission('sections', 'view'),
  (req: AdminRequest, res: Response) => {
    const pageId = Number(req.params.pageId);
    const rows = db
      .prepare('SELECT * FROM page_sections WHERE page_id = ? ORDER BY display_order ASC, id ASC')
      .all(pageId) as Array<Record<string, unknown>>;
    res.json({ sections: rows.map(formatSectionRow) });
  }
);

adminPagesRouter.post(
  '/pages/:pageId/sections',
  requirePermission('sections', 'create'),
  (req: AdminRequest, res: Response) => {
    const pageId = Number(req.params.pageId);
    const page = db.prepare('SELECT id, title, status FROM website_pages WHERE id = ?').get(pageId) as
      | { id: number; title: string; status: string }
      | undefined;
    if (!page) {
      res.status(404).json({ error: 'Page not found.' });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const sectionType = typeof body.sectionType === 'string' && body.sectionType.trim()
      ? body.sectionType.trim()
      : 'text_content';
    const title = typeof body.title === 'string' ? body.title.trim() : 'New Section';
    const subheading = typeof body.subheading === 'string' ? body.subheading.trim() : '';
    const description = typeof body.description === 'string' ? body.description.trim() : '';
    const content = typeof body.content === 'object' && body.content !== null ? body.content : {};
    const isVisible = body.isVisible !== false ? 1 : 0;
    const desktopVisible = body.desktopVisible !== false ? 1 : 0;
    const mobileVisible = body.mobileVisible !== false ? 1 : 0;

    if (sectionType === 'custom_html' && req.adminUser?.roleSlug !== 'super_admin') {
      res.status(403).json({ error: 'Custom HTML / Embed sections are restricted to Super Admins.' });
      return;
    }

    const maxOrderRow = db
      .prepare('SELECT COALESCE(MAX(display_order), 0) AS max_ord FROM page_sections WHERE page_id = ?')
      .get(pageId) as { max_ord: number };
    const displayOrder =
      typeof body.displayOrder === 'number' ? body.displayOrder : Number(maxOrderRow.max_ord || 0) + 1;

    const sectionKey =
      typeof body.sectionKey === 'string' && body.sectionKey.trim()
        ? body.sectionKey.trim()
        : `${sectionType}-${Date.now()}`;

    const insert = db
      .prepare(
        `INSERT INTO page_sections (page_id, section_key, section_type, title, subheading, description, content_json, display_order, is_visible, desktop_visible, mobile_visible, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'draft')`
      )
      .run(
        pageId,
        sectionKey,
        sectionType,
        title,
        subheading,
        description,
        JSON.stringify(content),
        displayOrder,
        isVisible,
        desktopVisible,
        mobileVisible
      );

    const sectionId = Number(insert.lastInsertRowid);
    if (body.publishNow && hasPermission(req.adminUser, 'sections', 'publish')) {
      publishPageSnapshot(pageId, req.adminUser);
    }

    savePageRevision(pageId, body.publishNow ? 'publish' : 'save_draft', req);
    logActivity({
      admin: req.adminUser,
      module: 'sections',
      action: 'create',
      entityType: 'section',
      entityId: sectionId,
      entityLabel: `${page.title} → ${title}`,
      status: body.publishNow ? 'published' : 'draft',
      details: `Added ${sectionType} section.`,
    });

    const created = db.prepare('SELECT * FROM page_sections WHERE id = ?').get(sectionId) as Record<
      string,
      unknown
    >;
    res.status(201).json({ section: formatSectionRow(created) });
  }
);

adminPagesRouter.put('/sections/:id', requirePermission('sections', 'edit'), (req: AdminRequest, res: Response) => {
  const sectionId = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM page_sections WHERE id = ?').get(sectionId) as
    | Record<string, unknown>
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Section not found.' });
    return;
  }

  const body = (req.body ?? {}) as Record<string, unknown>;
  const nextType =
    typeof body.sectionType === 'string' && body.sectionType.trim()
      ? body.sectionType.trim()
      : String(existing.section_type);
  if (nextType === 'custom_html' && req.adminUser?.roleSlug !== 'super_admin') {
    res.status(403).json({ error: 'Custom HTML / Embed sections are restricted to Super Admins.' });
    return;
  }

  const title = typeof body.title === 'string' ? body.title : String(existing.title);
  const subheading = typeof body.subheading === 'string' ? body.subheading : String(existing.subheading);
  const description = typeof body.description === 'string' ? body.description : String(existing.description);
  const content =
    body.content !== undefined ? body.content : safeJsonParse(existing.content_json, {});
  const displayOrder =
    typeof body.displayOrder === 'number' ? body.displayOrder : Number(existing.display_order);
  const isVisible =
    body.isVisible !== undefined ? (body.isVisible ? 1 : 0) : Number(existing.is_visible);
  const desktopVisible =
    body.desktopVisible !== undefined ? (body.desktopVisible ? 1 : 0) : Number(existing.desktop_visible);
  const mobileVisible =
    body.mobileVisible !== undefined ? (body.mobileVisible ? 1 : 0) : Number(existing.mobile_visible);

  db.prepare(
    `UPDATE page_sections
     SET section_type = ?, title = ?, subheading = ?, description = ?, content_json = ?,
         display_order = ?, is_visible = ?, desktop_visible = ?, mobile_visible = ?,
         status = 'draft', updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    nextType,
    title,
    subheading,
    description,
    JSON.stringify(content),
    displayOrder,
    isVisible,
    desktopVisible,
    mobileVisible,
    sectionId
  );

  const pageId = Number(existing.page_id);
  if (body.publishNow && hasPermission(req.adminUser, 'sections', 'publish')) {
    publishPageSnapshot(pageId, req.adminUser);
  }

  savePageRevision(pageId, body.publishNow ? 'publish' : 'save_draft', req);
  logActivity({
    admin: req.adminUser,
    module: 'sections',
    action: 'update',
    entityType: 'section',
    entityId: sectionId,
    entityLabel: title || String(existing.section_key),
    status: body.publishNow ? 'published' : 'draft',
    details: 'Updated section content/settings.',
  });

  const updated = db.prepare('SELECT * FROM page_sections WHERE id = ?').get(sectionId) as Record<
    string,
    unknown
  >;
  res.json({ section: formatSectionRow(updated) });
});

adminPagesRouter.post(
  '/sections/:id/duplicate',
  requirePermission('sections', 'create'),
  (req: AdminRequest, res: Response) => {
    const sectionId = Number(req.params.id);
    const src = db.prepare('SELECT * FROM page_sections WHERE id = ?').get(sectionId) as
      | Record<string, unknown>
      | undefined;
    if (!src) {
      res.status(404).json({ error: 'Section not found.' });
      return;
    }

    const pageId = Number(src.page_id);
    const maxOrderRow = db
      .prepare('SELECT COALESCE(MAX(display_order), 0) AS max_ord FROM page_sections WHERE page_id = ?')
      .get(pageId) as { max_ord: number };

    const newKey = `${String(src.section_key)}-copy-${Date.now()}`;
    const dupTitle = `${String(src.title)} (Copy)`;

    const insert = db
      .prepare(
        `INSERT INTO page_sections (page_id, section_key, section_type, title, subheading, description, content_json, display_order, is_visible, desktop_visible, mobile_visible, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'draft')`
      )
      .run(
        pageId,
        newKey,
        String(src.section_type),
        dupTitle,
        String(src.subheading),
        String(src.description),
        String(src.content_json),
        Number(maxOrderRow.max_ord || 0) + 1,
        Number(src.is_visible),
        Number(src.desktop_visible),
        Number(src.mobile_visible)
      );

    const newId = Number(insert.lastInsertRowid);
    savePageRevision(pageId, 'save_draft', req);
    logActivity({
      admin: req.adminUser,
      module: 'sections',
      action: 'duplicate',
      entityType: 'section',
      entityId: newId,
      entityLabel: dupTitle,
      status: 'draft',
      details: `Duplicated section "${String(src.title)}".`,
    });

    const created = db.prepare('SELECT * FROM page_sections WHERE id = ?').get(newId) as Record<
      string,
      unknown
    >;
    res.status(201).json({ section: formatSectionRow(created) });
  }
);

adminPagesRouter.put(
  '/pages/:pageId/sections/reorder',
  requirePermission('sections', 'edit'),
  (req: AdminRequest, res: Response) => {
    const pageId = Number(req.params.pageId);
    const orderedIds = Array.isArray(req.body?.orderedIds) ? (req.body.orderedIds as number[]) : [];
    if (orderedIds.length === 0) {
      res.status(400).json({ error: 'orderedIds array is required.' });
      return;
    }

    const updateStmt = db.prepare(
      "UPDATE page_sections SET display_order = ?, status = 'draft', updated_at = datetime('now') WHERE id = ? AND page_id = ?"
    );
    orderedIds.forEach((secId, idx) => {
      updateStmt.run(idx + 1, Number(secId), pageId);
    });

    if (req.body?.publishNow && hasPermission(req.adminUser, 'sections', 'publish')) {
      publishPageSnapshot(pageId, req.adminUser);
    }

    savePageRevision(pageId, req.body?.publishNow ? 'publish' : 'save_draft', req);
    logActivity({
      admin: req.adminUser,
      module: 'sections',
      action: 'reorder',
      entityType: 'page',
      entityId: pageId,
      entityLabel: `Page #${pageId} sections`,
      status: req.body?.publishNow ? 'published' : 'draft',
      details: 'Reordered page sections.',
    });

    const rows = db
      .prepare('SELECT * FROM page_sections WHERE page_id = ? ORDER BY display_order ASC, id ASC')
      .all(pageId) as Array<Record<string, unknown>>;
    res.json({ sections: rows.map(formatSectionRow) });
  }
);

adminPagesRouter.delete('/sections/:id', requirePermission('sections', 'delete'), (req: AdminRequest, res: Response) => {
  const sectionId = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM page_sections WHERE id = ?').get(sectionId) as
    | Record<string, unknown>
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Section not found.' });
    return;
  }

  const pageId = Number(existing.page_id);
  savePageRevision(pageId, 'update', req);
  db.prepare('DELETE FROM page_sections WHERE id = ?').run(sectionId);
  if (req.body?.publishNow && hasPermission(req.adminUser, 'sections', 'publish')) {
    publishPageSnapshot(pageId, req.adminUser);
  }

  logActivity({
    admin: req.adminUser,
    module: 'sections',
    action: 'delete',
    entityType: 'section',
    entityId: sectionId,
    entityLabel: String(existing.title || existing.section_key),
    status: 'deleted',
    details: 'Deleted section from page.',
  });

  res.json({ ok: true });
});

// --- REVISIONS & ACTIVITY LOGS ---

adminPagesRouter.get('/revisions', requirePermission('pages', 'view'), (req: AdminRequest, res: Response) => {
  const entityType = typeof req.query.entityType === 'string' ? req.query.entityType : 'page';
  const entityId = Number(req.query.entityId || 0);

  const rows = entityId
    ? (db
        .prepare(
          'SELECT * FROM content_revisions WHERE entity_type = ? AND entity_id = ? ORDER BY version_number DESC LIMIT 40'
        )
        .all(entityType, entityId) as Array<Record<string, unknown>>)
    : (db
        .prepare('SELECT * FROM content_revisions ORDER BY id DESC LIMIT 40')
        .all() as Array<Record<string, unknown>>);

  res.json({
    revisions: rows.map((r) => ({
      id: Number(r.id),
      entityType: String(r.entity_type),
      entityId: Number(r.entity_id),
      entityLabel: String(r.entity_label),
      versionNumber: Number(r.version_number),
      action: String(r.action),
      createdByName: String(r.created_by_name),
      createdAt: String(r.created_at),
      snapshot: safeJsonParse(r.snapshot_json, {}),
    })),
  });
});

adminPagesRouter.post('/revisions/:id/restore', requirePermission('pages', 'edit'), (req: AdminRequest, res: Response) => {
  const revId = Number(req.params.id);
  const rev = db.prepare('SELECT * FROM content_revisions WHERE id = ?').get(revId) as
    | Record<string, unknown>
    | undefined;
  if (!rev) {
    res.status(404).json({ error: 'Revision not found.' });
    return;
  }

  const entityType = String(rev.entity_type);
  const entityId = Number(rev.entity_id);
  const snapshot = safeJsonParse<Record<string, unknown>>(rev.snapshot_json, {});

  if (entityType === 'page' && snapshot.page) {
    const p = snapshot.page as Record<string, unknown>;
    db.prepare(
      `UPDATE website_pages
       SET title = ?, description = ?, featured_image = ?, status = 'draft', nav_visible = ?, is_deleted = 0, updated_by = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).run(
      String(p.title),
      String(p.description || ''),
      String(p.featured_image || ''),
      Number(p.nav_visible ?? 1),
      req.adminUser?.id ?? null,
      entityId
    );

    if (Array.isArray(snapshot.sections)) {
      db.prepare('DELETE FROM page_sections WHERE page_id = ?').run(entityId);
      const ins = db.prepare(
        `INSERT INTO page_sections (page_id, section_key, section_type, title, subheading, description, content_json, display_order, is_visible, desktop_visible, mobile_visible, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'draft')`
      );
      for (const s of snapshot.sections as Array<Record<string, unknown>>) {
        ins.run(
          entityId,
          String(s.section_key),
          String(s.section_type),
          String(s.title || ''),
          String(s.subheading || ''),
          String(s.description || ''),
          String(s.content_json || '{}'),
          Number(s.display_order || 0),
          Number(s.is_visible ?? 1),
          Number(s.desktop_visible ?? 1),
          Number(s.mobile_visible ?? 1)
        );
      }
    }

    savePageRevision(entityId, 'restore', req);
    logActivity({
      admin: req.adminUser,
      module: 'pages',
      action: 'restore_revision',
      entityType: 'page',
      entityId,
      entityLabel: String(p.title),
      status: 'draft',
      details: `Restored to version #${Number(rev.version_number)}.`,
    });

    res.json({ ok: true, restoredPageId: entityId });
    return;
  }

  res.status(400).json({ error: 'Unsupported revision entity type.' });
});

adminPagesRouter.get('/activity-logs', requirePermission('logs', 'view'), (req: AdminRequest, res: Response) => {
  const moduleFilter = typeof req.query.module === 'string' ? req.query.module.trim() : '';
  const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
  const limit = Math.min(200, Math.max(10, Number(req.query.limit || 100)));

  let sql = 'SELECT * FROM activity_logs WHERE 1=1';
  const params: Array<string | number> = [];

  if (moduleFilter) {
    sql += ' AND module = ?';
    params.push(moduleFilter);
  }
  if (search) {
    sql += ' AND (LOWER(admin_name) LIKE ? OR LOWER(entity_label) LIKE ? OR LOWER(action) LIKE ? OR LOWER(details) LIKE ?)';
    const pat = `%${search}%`;
    params.push(pat, pat, pat, pat);
  }
  sql += ' ORDER BY id DESC LIMIT ?';
  params.push(limit);

  const rows = db.prepare(sql).all(...params) as Array<Record<string, unknown>>;
  res.json({
    logs: rows.map((a) => ({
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
  });
});

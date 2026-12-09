import fs from 'node:fs';
import path from 'node:path';
import { Router, type Response } from 'express';
import {
  type AdminRequest,
  CMS_MODULES,
  hashPassword,
  logActivity,
  recordRevision,
  requireAdmin,
  requirePermission,
  safeJsonParse,
  sanitizeSlug,
} from '../cmsHelpers';
import { db, UPLOADS_DIR } from '../db';

export const adminModulesRouter = Router();
adminModulesRouter.use(requireAdmin);

const ALLOWED_MEDIA_MIMES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif',
  'image/svg+xml',
  'video/mp4',
  'video/webm',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
]);

function inferMediaType(mime: string): 'image' | 'video' | 'document' {
  if (mime.startsWith('image/')) return 'image';
  if (mime.startsWith('video/')) return 'video';
  return 'document';
}

// =========================
// A. PORTFOLIO PROJECTS
// =========================
adminModulesRouter.get('/portfolio', requirePermission('portfolio', 'view'), (_req, res: Response) => {
  const rows = db
    .prepare('SELECT * FROM portfolio_projects ORDER BY display_order ASC, id ASC')
    .all() as Array<Record<string, unknown>>;
  res.json({
    projects: rows.map((r) => ({
      id: Number(r.id),
      slug: String(r.slug),
      title: String(r.title),
      category: String(r.category),
      summary: String(r.summary),
      description: String(r.description),
      image: String(r.image),
      logo: String(r.logo),
      techTags: safeJsonParse<string[]>(r.tech_tags_json, []),
      projectLink: String(r.project_link),
      metrics: safeJsonParse<Record<string, unknown>>(r.metrics_json, {}),
      isFeatured: Boolean(Number(r.is_featured)),
      status: String(r.status),
      displayOrder: Number(r.display_order),
      updatedAt: String(r.updated_at),
    })),
  });
});

adminModulesRouter.post('/portfolio', requirePermission('portfolio', 'create'), (req: AdminRequest, res: Response) => {
  const b = (req.body ?? {}) as Record<string, unknown>;
  const title = typeof b.title === 'string' ? b.title.trim() : '';
  if (title.length < 2) {
    res.status(400).json({ error: 'Project title is required.' });
    return;
  }
  const slug = sanitizeSlug(typeof b.slug === 'string' && b.slug.trim() ? b.slug : title);
  if (db.prepare('SELECT id FROM portfolio_projects WHERE slug = ?').get(slug)) {
    res.status(409).json({ error: `Project slug "${slug}" already exists.` });
    return;
  }
  const maxOrd = Number(
    (db.prepare('SELECT COALESCE(MAX(display_order),0) AS m FROM portfolio_projects').get() as { m: number }).m
  );

  const ins = db
    .prepare(
      `INSERT INTO portfolio_projects (slug, title, category, summary, description, image, logo, tech_tags_json, project_link, metrics_json, is_featured, status, display_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      slug,
      title,
      String(b.category || 'AI & Automation'),
      String(b.summary || ''),
      String(b.description || ''),
      String(b.image || ''),
      String(b.logo || ''),
      JSON.stringify(Array.isArray(b.techTags) ? b.techTags : []),
      String(b.projectLink || `/case-studies/${slug}`),
      JSON.stringify(typeof b.metrics === 'object' && b.metrics ? b.metrics : {}),
      b.isFeatured ? 1 : 0,
      ['published', 'draft', 'archived'].includes(String(b.status)) ? String(b.status) : 'published',
      typeof b.displayOrder === 'number' ? b.displayOrder : maxOrd + 1
    );

  const id = Number(ins.lastInsertRowid);
  logActivity({
    admin: req.adminUser,
    module: 'portfolio',
    action: 'create',
    entityType: 'portfolio_project',
    entityId: id,
    entityLabel: title,
    status: String(b.status || 'published'),
  });
  res.status(201).json({ id, slug });
});

adminModulesRouter.put('/portfolio/:id', requirePermission('portfolio', 'edit'), (req: AdminRequest, res: Response) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM portfolio_projects WHERE id = ?').get(id) as
    | Record<string, unknown>
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Project not found.' });
    return;
  }
  const b = (req.body ?? {}) as Record<string, unknown>;
  const title = typeof b.title === 'string' && b.title.trim() ? b.title.trim() : String(existing.title);
  const slug =
    typeof b.slug === 'string' && b.slug.trim() ? sanitizeSlug(b.slug) : String(existing.slug);
  if (slug !== String(existing.slug) && db.prepare('SELECT id FROM portfolio_projects WHERE slug = ? AND id != ?').get(slug, id)) {
    res.status(409).json({ error: 'Slug already in use.' });
    return;
  }

  db.prepare(
    `UPDATE portfolio_projects
     SET slug = ?, title = ?, category = ?, summary = ?, description = ?, image = ?, logo = ?,
         tech_tags_json = ?, project_link = ?, metrics_json = ?, is_featured = ?, status = ?, display_order = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    slug,
    title,
    b.category !== undefined ? String(b.category) : String(existing.category),
    b.summary !== undefined ? String(b.summary) : String(existing.summary),
    b.description !== undefined ? String(b.description) : String(existing.description),
    b.image !== undefined ? String(b.image) : String(existing.image),
    b.logo !== undefined ? String(b.logo) : String(existing.logo),
    b.techTags !== undefined ? JSON.stringify(b.techTags) : String(existing.tech_tags_json),
    b.projectLink !== undefined ? String(b.projectLink) : String(existing.project_link),
    b.metrics !== undefined ? JSON.stringify(b.metrics) : String(existing.metrics_json),
    b.isFeatured !== undefined ? (b.isFeatured ? 1 : 0) : Number(existing.is_featured),
    b.status !== undefined ? String(b.status) : String(existing.status),
    typeof b.displayOrder === 'number' ? b.displayOrder : Number(existing.display_order),
    id
  );

  recordRevision({
    entityType: 'portfolio_project',
    entityId: id,
    entityLabel: title,
    snapshot: b,
    action: 'update',
    admin: req.adminUser,
  });
  logActivity({
    admin: req.adminUser,
    module: 'portfolio',
    action: 'update',
    entityType: 'portfolio_project',
    entityId: id,
    entityLabel: title,
    status: String(b.status ?? existing.status),
  });
  res.json({ ok: true });
});

adminModulesRouter.delete('/portfolio/:id', requirePermission('portfolio', 'delete'), (req: AdminRequest, res: Response) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT title FROM portfolio_projects WHERE id = ?').get(id) as
    | { title: string }
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Project not found.' });
    return;
  }
  db.prepare('DELETE FROM portfolio_projects WHERE id = ?').run(id);
  logActivity({
    admin: req.adminUser,
    module: 'portfolio',
    action: 'delete',
    entityType: 'portfolio_project',
    entityId: id,
    entityLabel: existing.title,
    status: 'deleted',
  });
  res.json({ ok: true });
});

// =========================
// B. PRODUCTS
// =========================
adminModulesRouter.get('/products', requirePermission('products', 'view'), (_req, res: Response) => {
  const rows = db
    .prepare('SELECT * FROM products ORDER BY display_order ASC, id ASC')
    .all() as Array<Record<string, unknown>>;
  res.json({
    products: rows.map((r) => ({
      id: Number(r.id),
      slug: String(r.slug),
      name: String(r.name),
      category: String(r.category),
      badgeStatus: String(r.badge_status),
      shortDescription: String(r.short_description),
      longDescription: String(r.long_description),
      logoUrl: String(r.logo_url),
      bannerUrl: String(r.banner_url),
      images: safeJsonParse<string[]>(r.images_json, []),
      videoUrl: String(r.video_url),
      modules: safeJsonParse<string[]>(r.modules_json, []),
      targetUsers: safeJsonParse<string[]>(r.target_users_json, []),
      productLink: String(r.product_link),
      accentType: String(r.accent_type),
      experience: safeJsonParse<Record<string, unknown>>(r.experience_json, {}),
      isFeatured: Boolean(Number(r.is_featured)),
      status: String(r.status),
      displayOrder: Number(r.display_order),
      updatedAt: String(r.updated_at),
    })),
  });
});

adminModulesRouter.post('/products', requirePermission('products', 'create'), (req: AdminRequest, res: Response) => {
  const b = (req.body ?? {}) as Record<string, unknown>;
  const name = typeof b.name === 'string' ? b.name.trim() : '';
  if (name.length < 2) {
    res.status(400).json({ error: 'Product name is required.' });
    return;
  }
  const slug = sanitizeSlug(typeof b.slug === 'string' && b.slug.trim() ? b.slug : name);
  if (db.prepare('SELECT id FROM products WHERE slug = ?').get(slug)) {
    res.status(409).json({ error: `Product slug "${slug}" already exists.` });
    return;
  }
  const maxOrd = Number(
    (db.prepare('SELECT COALESCE(MAX(display_order),0) AS m FROM products').get() as { m: number }).m
  );
  const ins = db
    .prepare(
      `INSERT INTO products (slug, name, category, badge_status, short_description, long_description, logo_url, banner_url, images_json, video_url, modules_json, target_users_json, product_link, accent_type, experience_json, is_featured, status, display_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      slug,
      name,
      String(b.category || 'Enterprise AI'),
      String(b.badgeStatus || 'Live'),
      String(b.shortDescription || ''),
      String(b.longDescription || ''),
      String(b.logoUrl || '/assets/mindlyft-mark.png'),
      String(b.bannerUrl || ''),
      JSON.stringify(Array.isArray(b.images) ? b.images : []),
      String(b.videoUrl || ''),
      JSON.stringify(Array.isArray(b.modules) ? b.modules : []),
      JSON.stringify(Array.isArray(b.targetUsers) ? b.targetUsers : []),
      String(b.productLink || `/products/${slug}`),
      String(b.accentType || 'gradient'),
      JSON.stringify(typeof b.experience === 'object' && b.experience ? b.experience : {}),
      b.isFeatured !== false ? 1 : 0,
      b.status === 'draft' ? 'draft' : 'published',
      typeof b.displayOrder === 'number' ? b.displayOrder : maxOrd + 1
    );
  const id = Number(ins.lastInsertRowid);
  logActivity({
    admin: req.adminUser,
    module: 'products',
    action: 'create',
    entityType: 'product',
    entityId: id,
    entityLabel: name,
    status: String(b.status || 'published'),
  });
  res.status(201).json({ id, slug });
});

adminModulesRouter.put('/products/:id', requirePermission('products', 'edit'), (req: AdminRequest, res: Response) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as
    | Record<string, unknown>
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  const b = (req.body ?? {}) as Record<string, unknown>;
  const name = typeof b.name === 'string' && b.name.trim() ? b.name.trim() : String(existing.name);
  const slug =
    typeof b.slug === 'string' && b.slug.trim() ? sanitizeSlug(b.slug) : String(existing.slug);
  if (slug !== String(existing.slug) && db.prepare('SELECT id FROM products WHERE slug = ? AND id != ?').get(slug, id)) {
    res.status(409).json({ error: 'Product slug already in use.' });
    return;
  }

  db.prepare(
    `UPDATE products
     SET slug = ?, name = ?, category = ?, badge_status = ?, short_description = ?, long_description = ?,
         logo_url = ?, banner_url = ?, images_json = ?, video_url = ?, modules_json = ?, target_users_json = ?,
         product_link = ?, accent_type = ?, experience_json = ?, is_featured = ?, status = ?, display_order = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    slug,
    name,
    b.category !== undefined ? String(b.category) : String(existing.category),
    b.badgeStatus !== undefined ? String(b.badgeStatus) : String(existing.badge_status),
    b.shortDescription !== undefined ? String(b.shortDescription) : String(existing.short_description),
    b.longDescription !== undefined ? String(b.longDescription) : String(existing.long_description),
    b.logoUrl !== undefined ? String(b.logoUrl) : String(existing.logo_url),
    b.bannerUrl !== undefined ? String(b.bannerUrl) : String(existing.banner_url),
    b.images !== undefined ? JSON.stringify(b.images) : String(existing.images_json),
    b.videoUrl !== undefined ? String(b.videoUrl) : String(existing.video_url),
    b.modules !== undefined ? JSON.stringify(b.modules) : String(existing.modules_json),
    b.targetUsers !== undefined ? JSON.stringify(b.targetUsers) : String(existing.target_users_json),
    b.productLink !== undefined ? String(b.productLink) : String(existing.product_link),
    b.accentType !== undefined ? String(b.accentType) : String(existing.accent_type),
    b.experience !== undefined ? JSON.stringify(b.experience) : String(existing.experience_json),
    b.isFeatured !== undefined ? (b.isFeatured ? 1 : 0) : Number(existing.is_featured),
    b.status !== undefined ? String(b.status) : String(existing.status),
    typeof b.displayOrder === 'number' ? b.displayOrder : Number(existing.display_order),
    id
  );
  logActivity({
    admin: req.adminUser,
    module: 'products',
    action: 'update',
    entityType: 'product',
    entityId: id,
    entityLabel: name,
    status: String(b.status ?? existing.status),
  });
  res.json({ ok: true });
});

adminModulesRouter.delete('/products/:id', requirePermission('products', 'delete'), (req: AdminRequest, res: Response) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT name FROM products WHERE id = ?').get(id) as
    | { name: string }
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  db.prepare('DELETE FROM products WHERE id = ?').run(id);
  logActivity({
    admin: req.adminUser,
    module: 'products',
    action: 'delete',
    entityType: 'product',
    entityId: id,
    entityLabel: existing.name,
    status: 'deleted',
  });
  res.json({ ok: true });
});

// =========================
// C. SERVICES
// =========================
adminModulesRouter.get('/services', requirePermission('services', 'view'), (_req, res: Response) => {
  const rows = db
    .prepare('SELECT * FROM services ORDER BY display_order ASC, id ASC')
    .all() as Array<Record<string, unknown>>;
  res.json({
    services: rows.map((r) => ({
      id: Number(r.id),
      slug: String(r.slug),
      title: String(r.title),
      category: String(r.category),
      description: String(r.description),
      image: String(r.image),
      capabilities: safeJsonParse<string[]>(r.features_json, []),
      benefits: safeJsonParse<string[]>(r.benefits_json, []),
      ctaText: String(r.cta_text),
      ctaLink: String(r.cta_link),
      departmentSlug: String(r.department_slug),
      iconKey: String(r.icon_key),
      isFeatured: Boolean(Number(r.is_featured)),
      status: String(r.status),
      displayOrder: Number(r.display_order),
      updatedAt: String(r.updated_at),
    })),
  });
});

adminModulesRouter.post('/services', requirePermission('services', 'create'), (req: AdminRequest, res: Response) => {
  const b = (req.body ?? {}) as Record<string, unknown>;
  const title = typeof b.title === 'string' ? b.title.trim() : '';
  if (title.length < 2) {
    res.status(400).json({ error: 'Service title is required.' });
    return;
  }
  const slug = sanitizeSlug(typeof b.slug === 'string' && b.slug.trim() ? b.slug : title);
  if (db.prepare('SELECT id FROM services WHERE slug = ?').get(slug)) {
    res.status(409).json({ error: `Service slug "${slug}" already exists.` });
    return;
  }
  const maxOrd = Number(
    (db.prepare('SELECT COALESCE(MAX(display_order),0) AS m FROM services').get() as { m: number }).m
  );
  const ins = db
    .prepare(
      `INSERT INTO services (slug, title, category, description, image, features_json, benefits_json, cta_text, cta_link, department_slug, icon_key, is_featured, status, display_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      slug,
      title,
      String(b.category || 'AI & Agents'),
      String(b.description || ''),
      String(b.image || ''),
      JSON.stringify(Array.isArray(b.capabilities) ? b.capabilities : []),
      JSON.stringify(Array.isArray(b.benefits) ? b.benefits : []),
      String(b.ctaText || 'Explore Department'),
      String(b.ctaLink || '/departments/ai-lab'),
      String(b.departmentSlug || 'ai-lab'),
      String(b.iconKey || 'cpu'),
      b.isFeatured !== false ? 1 : 0,
      b.status === 'draft' ? 'draft' : 'published',
      typeof b.displayOrder === 'number' ? b.displayOrder : maxOrd + 1
    );
  const id = Number(ins.lastInsertRowid);
  logActivity({
    admin: req.adminUser,
    module: 'services',
    action: 'create',
    entityType: 'service',
    entityId: id,
    entityLabel: title,
    status: String(b.status || 'published'),
  });
  res.status(201).json({ id, slug });
});

adminModulesRouter.put('/services/:id', requirePermission('services', 'edit'), (req: AdminRequest, res: Response) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM services WHERE id = ?').get(id) as
    | Record<string, unknown>
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Service not found.' });
    return;
  }
  const b = (req.body ?? {}) as Record<string, unknown>;
  const title = typeof b.title === 'string' && b.title.trim() ? b.title.trim() : String(existing.title);
  const slug =
    typeof b.slug === 'string' && b.slug.trim() ? sanitizeSlug(b.slug) : String(existing.slug);
  if (slug !== String(existing.slug) && db.prepare('SELECT id FROM services WHERE slug = ? AND id != ?').get(slug, id)) {
    res.status(409).json({ error: 'Service slug already in use.' });
    return;
  }

  db.prepare(
    `UPDATE services
     SET slug = ?, title = ?, category = ?, description = ?, image = ?, features_json = ?, benefits_json = ?,
         cta_text = ?, cta_link = ?, department_slug = ?, icon_key = ?, is_featured = ?, status = ?, display_order = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    slug,
    title,
    b.category !== undefined ? String(b.category) : String(existing.category),
    b.description !== undefined ? String(b.description) : String(existing.description),
    b.image !== undefined ? String(b.image) : String(existing.image),
    b.capabilities !== undefined ? JSON.stringify(b.capabilities) : String(existing.features_json),
    b.benefits !== undefined ? JSON.stringify(b.benefits) : String(existing.benefits_json),
    b.ctaText !== undefined ? String(b.ctaText) : String(existing.cta_text),
    b.ctaLink !== undefined ? String(b.ctaLink) : String(existing.cta_link),
    b.departmentSlug !== undefined ? String(b.departmentSlug) : String(existing.department_slug),
    b.iconKey !== undefined ? String(b.iconKey) : String(existing.icon_key),
    b.isFeatured !== undefined ? (b.isFeatured ? 1 : 0) : Number(existing.is_featured),
    b.status !== undefined ? String(b.status) : String(existing.status),
    typeof b.displayOrder === 'number' ? b.displayOrder : Number(existing.display_order),
    id
  );
  logActivity({
    admin: req.adminUser,
    module: 'services',
    action: 'update',
    entityType: 'service',
    entityId: id,
    entityLabel: title,
    status: String(b.status ?? existing.status),
  });
  res.json({ ok: true });
});

adminModulesRouter.delete('/services/:id', requirePermission('services', 'delete'), (req: AdminRequest, res: Response) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT title FROM services WHERE id = ?').get(id) as
    | { title: string }
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Service not found.' });
    return;
  }
  db.prepare('DELETE FROM services WHERE id = ?').run(id);
  logActivity({
    admin: req.adminUser,
    module: 'services',
    action: 'delete',
    entityType: 'service',
    entityId: id,
    entityLabel: existing.title,
    status: 'deleted',
  });
  res.json({ ok: true });
});

// =========================
// D. RESEARCH & DEVELOPMENT
// =========================
adminModulesRouter.get('/rnd', requirePermission('rnd', 'view'), (_req, res: Response) => {
  const rows = db
    .prepare('SELECT * FROM research_projects ORDER BY display_order ASC, id ASC')
    .all() as Array<Record<string, unknown>>;
  res.json({
    researchProjects: rows.map((r) => ({
      id: Number(r.id),
      slug: String(r.slug),
      indexLabel: String(r.index_label),
      title: String(r.title),
      tagline: String(r.tagline),
      category: String(r.category),
      description: String(r.description),
      longDescription: String(r.long_description),
      image: String(r.image),
      documentUrl: String(r.document_url),
      focusAreas: safeJsonParse<string[]>(r.focus_areas_json, []),
      deliverables: safeJsonParse<string[]>(r.deliverables_json, []),
      architectureHighlights: safeJsonParse<string[]>(r.architecture_highlights_json, []),
      researchStatus: String(r.research_status),
      status: String(r.status),
      displayOrder: Number(r.display_order),
      updatedAt: String(r.updated_at),
    })),
  });
});

adminModulesRouter.post('/rnd', requirePermission('rnd', 'create'), (req: AdminRequest, res: Response) => {
  const b = (req.body ?? {}) as Record<string, unknown>;
  const title = typeof b.title === 'string' ? b.title.trim() : '';
  if (title.length < 2) {
    res.status(400).json({ error: 'Research project/lab title is required.' });
    return;
  }
  const slug = sanitizeSlug(typeof b.slug === 'string' && b.slug.trim() ? b.slug : title);
  if (db.prepare('SELECT id FROM research_projects WHERE slug = ?').get(slug)) {
    res.status(409).json({ error: `R&D slug "${slug}" already exists.` });
    return;
  }
  const maxOrd = Number(
    (db.prepare('SELECT COALESCE(MAX(display_order),0) AS m FROM research_projects').get() as { m: number }).m
  );
  const idxLabel = String(maxOrd + 1).padStart(2, '0');
  const ins = db
    .prepare(
      `INSERT INTO research_projects (slug, index_label, title, tagline, category, description, long_description, image, document_url, focus_areas_json, deliverables_json, architecture_highlights_json, research_status, status, display_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      slug,
      typeof b.indexLabel === 'string' && b.indexLabel.trim() ? b.indexLabel.trim() : idxLabel,
      title,
      String(b.tagline || ''),
      String(b.category || 'department'),
      String(b.description || ''),
      String(b.longDescription || b.description || ''),
      String(b.image || ''),
      String(b.documentUrl || ''),
      JSON.stringify(Array.isArray(b.focusAreas) ? b.focusAreas : []),
      JSON.stringify(Array.isArray(b.deliverables) ? b.deliverables : []),
      JSON.stringify(Array.isArray(b.architectureHighlights) ? b.architectureHighlights : []),
      String(b.researchStatus || 'Active'),
      b.status === 'draft' ? 'draft' : 'published',
      typeof b.displayOrder === 'number' ? b.displayOrder : maxOrd + 1
    );
  const id = Number(ins.lastInsertRowid);
  logActivity({
    admin: req.adminUser,
    module: 'rnd',
    action: 'create',
    entityType: 'research_project',
    entityId: id,
    entityLabel: title,
    status: String(b.status || 'published'),
  });
  res.status(201).json({ id, slug });
});

adminModulesRouter.put('/rnd/:id', requirePermission('rnd', 'edit'), (req: AdminRequest, res: Response) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM research_projects WHERE id = ?').get(id) as
    | Record<string, unknown>
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'R&D item not found.' });
    return;
  }
  const b = (req.body ?? {}) as Record<string, unknown>;
  const title = typeof b.title === 'string' && b.title.trim() ? b.title.trim() : String(existing.title);
  const slug =
    typeof b.slug === 'string' && b.slug.trim() ? sanitizeSlug(b.slug) : String(existing.slug);
  if (slug !== String(existing.slug) && db.prepare('SELECT id FROM research_projects WHERE slug = ? AND id != ?').get(slug, id)) {
    res.status(409).json({ error: 'R&D slug already in use.' });
    return;
  }

  db.prepare(
    `UPDATE research_projects
     SET slug = ?, index_label = ?, title = ?, tagline = ?, category = ?, description = ?, long_description = ?,
         image = ?, document_url = ?, focus_areas_json = ?, deliverables_json = ?, architecture_highlights_json = ?,
         research_status = ?, status = ?, display_order = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    slug,
    b.indexLabel !== undefined ? String(b.indexLabel) : String(existing.index_label),
    title,
    b.tagline !== undefined ? String(b.tagline) : String(existing.tagline),
    b.category !== undefined ? String(b.category) : String(existing.category),
    b.description !== undefined ? String(b.description) : String(existing.description),
    b.longDescription !== undefined ? String(b.longDescription) : String(existing.long_description),
    b.image !== undefined ? String(b.image) : String(existing.image),
    b.documentUrl !== undefined ? String(b.documentUrl) : String(existing.document_url),
    b.focusAreas !== undefined ? JSON.stringify(b.focusAreas) : String(existing.focus_areas_json),
    b.deliverables !== undefined ? JSON.stringify(b.deliverables) : String(existing.deliverables_json),
    b.architectureHighlights !== undefined
      ? JSON.stringify(b.architectureHighlights)
      : String(existing.architecture_highlights_json),
    b.researchStatus !== undefined ? String(b.researchStatus) : String(existing.research_status),
    b.status !== undefined ? String(b.status) : String(existing.status),
    typeof b.displayOrder === 'number' ? b.displayOrder : Number(existing.display_order),
    id
  );
  logActivity({
    admin: req.adminUser,
    module: 'rnd',
    action: 'update',
    entityType: 'research_project',
    entityId: id,
    entityLabel: title,
    status: String(b.status ?? existing.status),
  });
  res.json({ ok: true });
});

adminModulesRouter.delete('/rnd/:id', requirePermission('rnd', 'delete'), (req: AdminRequest, res: Response) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT title FROM research_projects WHERE id = ?').get(id) as
    | { title: string }
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'R&D item not found.' });
    return;
  }
  db.prepare('DELETE FROM research_projects WHERE id = ?').run(id);
  logActivity({
    admin: req.adminUser,
    module: 'rnd',
    action: 'delete',
    entityType: 'research_project',
    entityId: id,
    entityLabel: existing.title,
    status: 'deleted',
  });
  res.json({ ok: true });
});

// =========================
// E. TEAM MANAGEMENT
// =========================
adminModulesRouter.get('/team', requirePermission('team', 'view'), (_req, res: Response) => {
  const rows = db
    .prepare('SELECT * FROM team_members ORDER BY display_order ASC, id ASC')
    .all() as Array<Record<string, unknown>>;
  res.json({
    teamMembers: rows.map((r) => ({
      id: Number(r.id),
      slug: String(r.slug),
      indexLabel: String(r.index_label),
      group: String(r.member_group),
      name: String(r.name),
      initials: String(r.initials),
      role: String(r.designation),
      department: String(r.department),
      affiliation: String(r.affiliation),
      location: String(r.location),
      photo: String(r.photo),
      bio: String(r.bio),
      expertise: safeJsonParse<string[]>(r.expertise_json, []),
      focusHighlights: safeJsonParse<string[]>(r.focus_highlights_json, []),
      socials: safeJsonParse<Record<string, string>>(r.socials_json, {}),
      isFeatured: Boolean(Number(r.is_featured)),
      status: String(r.status),
      displayOrder: Number(r.display_order),
      updatedAt: String(r.updated_at),
    })),
  });
});

adminModulesRouter.post('/team', requirePermission('team', 'create'), (req: AdminRequest, res: Response) => {
  const b = (req.body ?? {}) as Record<string, unknown>;
  const name = typeof b.name === 'string' ? b.name.trim() : '';
  if (name.length < 2) {
    res.status(400).json({ error: 'Team member name is required.' });
    return;
  }
  const slug = sanitizeSlug(typeof b.slug === 'string' && b.slug.trim() ? b.slug : `${name}-${Date.now()}`);
  const initials =
    typeof b.initials === 'string' && b.initials.trim()
      ? b.initials.trim().toUpperCase().slice(0, 4)
      : name
          .split(/\s+/)
          .map((w) => w[0])
          .join('')
          .toUpperCase()
          .slice(0, 3);

  const maxOrd = Number(
    (db.prepare('SELECT COALESCE(MAX(display_order),0) AS m FROM team_members').get() as { m: number }).m
  );

  const ins = db
    .prepare(
      `INSERT INTO team_members (slug, index_label, member_group, name, initials, designation, department, affiliation, location, photo, bio, expertise_json, focus_highlights_json, socials_json, is_featured, status, display_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      slug,
      typeof b.indexLabel === 'string' && b.indexLabel.trim()
        ? b.indexLabel.trim()
        : String(maxOrd + 1).padStart(2, '0'),
      String(b.group || 'Team Members'),
      name,
      initials,
      String(b.role || ''),
      String(b.department || ''),
      String(b.affiliation || ''),
      String(b.location || 'Pune, India'),
      String(b.photo || ''),
      String(b.bio || ''),
      JSON.stringify(Array.isArray(b.expertise) ? b.expertise : []),
      JSON.stringify(Array.isArray(b.focusHighlights) ? b.focusHighlights : []),
      JSON.stringify(typeof b.socials === 'object' && b.socials ? b.socials : {}),
      b.isFeatured ? 1 : 0,
      ['published', 'draft', 'archived'].includes(String(b.status)) ? String(b.status) : 'published',
      typeof b.displayOrder === 'number' ? b.displayOrder : maxOrd + 1
    );

  const id = Number(ins.lastInsertRowid);
  logActivity({
    admin: req.adminUser,
    module: 'team',
    action: 'create',
    entityType: 'team_member',
    entityId: id,
    entityLabel: name,
    status: String(b.status || 'published'),
  });
  res.status(201).json({ id, slug });
});

adminModulesRouter.put('/team/:id', requirePermission('team', 'edit'), (req: AdminRequest, res: Response) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM team_members WHERE id = ?').get(id) as
    | Record<string, unknown>
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Team member not found.' });
    return;
  }
  const b = (req.body ?? {}) as Record<string, unknown>;
  const name = typeof b.name === 'string' && b.name.trim() ? b.name.trim() : String(existing.name);

  db.prepare(
    `UPDATE team_members
     SET index_label = ?, member_group = ?, name = ?, initials = ?, designation = ?, department = ?,
         affiliation = ?, location = ?, photo = ?, bio = ?, expertise_json = ?, focus_highlights_json = ?,
         socials_json = ?, is_featured = ?, status = ?, display_order = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    b.indexLabel !== undefined ? String(b.indexLabel) : String(existing.index_label),
    b.group !== undefined ? String(b.group) : String(existing.member_group),
    name,
    b.initials !== undefined ? String(b.initials) : String(existing.initials),
    b.role !== undefined ? String(b.role) : String(existing.designation),
    b.department !== undefined ? String(b.department) : String(existing.department),
    b.affiliation !== undefined ? String(b.affiliation) : String(existing.affiliation),
    b.location !== undefined ? String(b.location) : String(existing.location),
    b.photo !== undefined ? String(b.photo) : String(existing.photo),
    b.bio !== undefined ? String(b.bio) : String(existing.bio),
    b.expertise !== undefined ? JSON.stringify(b.expertise) : String(existing.expertise_json),
    b.focusHighlights !== undefined
      ? JSON.stringify(b.focusHighlights)
      : String(existing.focus_highlights_json),
    b.socials !== undefined ? JSON.stringify(b.socials) : String(existing.socials_json),
    b.isFeatured !== undefined ? (b.isFeatured ? 1 : 0) : Number(existing.is_featured),
    b.status !== undefined ? String(b.status) : String(existing.status),
    typeof b.displayOrder === 'number' ? b.displayOrder : Number(existing.display_order),
    id
  );

  logActivity({
    admin: req.adminUser,
    module: 'team',
    action: 'update',
    entityType: 'team_member',
    entityId: id,
    entityLabel: name,
    status: String(b.status ?? existing.status),
  });
  res.json({ ok: true });
});

adminModulesRouter.delete('/team/:id', requirePermission('team', 'delete'), (req: AdminRequest, res: Response) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT name FROM team_members WHERE id = ?').get(id) as
    | { name: string }
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Team member not found.' });
    return;
  }
  db.prepare('DELETE FROM team_members WHERE id = ?').run(id);
  logActivity({
    admin: req.adminUser,
    module: 'team',
    action: 'delete',
    entityType: 'team_member',
    entityId: id,
    entityLabel: existing.name,
    status: 'deleted',
  });
  res.json({ ok: true });
});

// =========================
// F. EVENTS & SESSIONS
// =========================
adminModulesRouter.get('/events', requirePermission('events', 'view'), (_req, res: Response) => {
  const rows = db
    .prepare('SELECT * FROM events_sessions ORDER BY display_order ASC, event_date ASC, id ASC')
    .all() as Array<Record<string, unknown>>;
  res.json({
    events: rows.map((r) => ({
      id: Number(r.id),
      slug: String(r.slug),
      name: String(r.name),
      description: String(r.description),
      bannerImage: String(r.banner_image),
      eventDate: String(r.event_date),
      startTime: String(r.start_time),
      endTime: String(r.end_time),
      location: String(r.location),
      speakerName: String(r.speaker_name),
      registrationLink: String(r.registration_link),
      category: String(r.category),
      eventStatus: String(r.event_status),
      visibility: String(r.visibility),
      displayOrder: Number(r.display_order),
      updatedAt: String(r.updated_at),
    })),
  });
});

adminModulesRouter.post('/events', requirePermission('events', 'create'), (req: AdminRequest, res: Response) => {
  const b = (req.body ?? {}) as Record<string, unknown>;
  const name = typeof b.name === 'string' ? b.name.trim() : '';
  if (name.length < 2) {
    res.status(400).json({ error: 'Session / Event name is required.' });
    return;
  }
  const slug = sanitizeSlug(typeof b.slug === 'string' && b.slug.trim() ? b.slug : `${name}-${Date.now()}`);
  const maxOrd = Number(
    (db.prepare('SELECT COALESCE(MAX(display_order),0) AS m FROM events_sessions').get() as { m: number }).m
  );

  const ins = db
    .prepare(
      `INSERT INTO events_sessions (slug, name, description, banner_image, event_date, start_time, end_time, location, speaker_name, registration_link, category, event_status, visibility, display_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      slug,
      name,
      String(b.description || ''),
      String(b.bannerImage || ''),
      String(b.eventDate || ''),
      String(b.startTime || ''),
      String(b.endTime || ''),
      String(b.location || ''),
      String(b.speakerName || ''),
      String(b.registrationLink || '/register'),
      String(b.category || 'Workshop'),
      ['Upcoming', 'Completed', 'Cancelled'].includes(String(b.eventStatus))
        ? String(b.eventStatus)
        : 'Upcoming',
      b.visibility === 'draft' ? 'draft' : 'published',
      typeof b.displayOrder === 'number' ? b.displayOrder : maxOrd + 1
    );

  const id = Number(ins.lastInsertRowid);
  logActivity({
    admin: req.adminUser,
    module: 'events',
    action: 'create',
    entityType: 'event_session',
    entityId: id,
    entityLabel: name,
    status: String(b.visibility || 'published'),
  });
  res.status(201).json({ id, slug });
});

adminModulesRouter.put('/events/:id', requirePermission('events', 'edit'), (req: AdminRequest, res: Response) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM events_sessions WHERE id = ?').get(id) as
    | Record<string, unknown>
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Event / session not found.' });
    return;
  }
  const b = (req.body ?? {}) as Record<string, unknown>;
  const name = typeof b.name === 'string' && b.name.trim() ? b.name.trim() : String(existing.name);

  db.prepare(
    `UPDATE events_sessions
     SET name = ?, description = ?, banner_image = ?, event_date = ?, start_time = ?, end_time = ?,
         location = ?, speaker_name = ?, registration_link = ?, category = ?, event_status = ?,
         visibility = ?, display_order = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    name,
    b.description !== undefined ? String(b.description) : String(existing.description),
    b.bannerImage !== undefined ? String(b.bannerImage) : String(existing.banner_image),
    b.eventDate !== undefined ? String(b.eventDate) : String(existing.event_date),
    b.startTime !== undefined ? String(b.startTime) : String(existing.start_time),
    b.endTime !== undefined ? String(b.endTime) : String(existing.end_time),
    b.location !== undefined ? String(b.location) : String(existing.location),
    b.speakerName !== undefined ? String(b.speakerName) : String(existing.speaker_name),
    b.registrationLink !== undefined ? String(b.registrationLink) : String(existing.registration_link),
    b.category !== undefined ? String(b.category) : String(existing.category),
    b.eventStatus !== undefined ? String(b.eventStatus) : String(existing.event_status),
    b.visibility !== undefined ? String(b.visibility) : String(existing.visibility),
    typeof b.displayOrder === 'number' ? b.displayOrder : Number(existing.display_order),
    id
  );

  logActivity({
    admin: req.adminUser,
    module: 'events',
    action: 'update',
    entityType: 'event_session',
    entityId: id,
    entityLabel: name,
    status: String(b.visibility ?? existing.visibility),
  });
  res.json({ ok: true });
});

adminModulesRouter.delete('/events/:id', requirePermission('events', 'delete'), (req: AdminRequest, res: Response) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT name FROM events_sessions WHERE id = ?').get(id) as
    | { name: string }
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Event / session not found.' });
    return;
  }
  db.prepare('DELETE FROM events_sessions WHERE id = ?').run(id);
  logActivity({
    admin: req.adminUser,
    module: 'events',
    action: 'delete',
    entityType: 'event_session',
    entityId: id,
    entityLabel: existing.name,
    status: 'deleted',
  });
  res.json({ ok: true });
});

// =========================
// G. NAVIGATION MANAGEMENT
// =========================
adminModulesRouter.get('/navigation', requirePermission('navigation', 'view'), (_req, res: Response) => {
  const rows = db
    .prepare('SELECT * FROM navigation_items ORDER BY location ASC, display_order ASC, id ASC')
    .all() as Array<Record<string, unknown>>;
  res.json({
    items: rows.map((n) => ({
      id: Number(n.id),
      location: String(n.location),
      parentId: n.parent_id ? Number(n.parent_id) : null,
      label: String(n.label),
      url: String(n.url),
      isExternal: Boolean(Number(n.is_external)),
      isVisible: Boolean(Number(n.is_visible)),
      displayOrder: Number(n.display_order),
      openInNewTab: Boolean(Number(n.open_in_new_tab)),
    })),
  });
});

adminModulesRouter.post('/navigation', requirePermission('navigation', 'create'), (req: AdminRequest, res: Response) => {
  const b = (req.body ?? {}) as Record<string, unknown>;
  const label = typeof b.label === 'string' ? b.label.trim() : '';
  const url = typeof b.url === 'string' ? b.url.trim() : '';
  if (!label || !url) {
    res.status(400).json({ error: 'Menu label and URL are required.' });
    return;
  }
  const location = typeof b.location === 'string' && b.location.trim() ? b.location.trim() : 'header';
  const maxOrd = Number(
    (
      db
        .prepare('SELECT COALESCE(MAX(display_order),0) AS m FROM navigation_items WHERE location = ?')
        .get(location) as { m: number }
    ).m
  );

  const ins = db
    .prepare(
      `INSERT INTO navigation_items (location, parent_id, label, url, is_external, is_visible, display_order, open_in_new_tab)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      location,
      b.parentId ? Number(b.parentId) : null,
      label,
      url,
      b.isExternal ? 1 : 0,
      b.isVisible !== false ? 1 : 0,
      typeof b.displayOrder === 'number' ? b.displayOrder : maxOrd + 1,
      b.openInNewTab ? 1 : 0
    );

  const id = Number(ins.lastInsertRowid);
  logActivity({
    admin: req.adminUser,
    module: 'navigation',
    action: 'create',
    entityType: 'navigation_item',
    entityId: id,
    entityLabel: `${label} (${location})`,
    status: 'published',
  });
  res.status(201).json({ id });
});

adminModulesRouter.put('/navigation/reorder', requirePermission('navigation', 'edit'), (req: AdminRequest, res: Response) => {
  const orderedIds = Array.isArray(req.body?.orderedIds) ? (req.body.orderedIds as number[]) : [];
  const stmt = db.prepare(
    "UPDATE navigation_items SET display_order = ?, updated_at = datetime('now') WHERE id = ?"
  );
  orderedIds.forEach((id, idx) => stmt.run(idx + 1, Number(id)));
  logActivity({
    admin: req.adminUser,
    module: 'navigation',
    action: 'reorder',
    entityType: 'navigation',
    entityId: null,
    entityLabel: 'Navigation Menu',
    status: 'published',
  });
  res.json({ ok: true });
});

adminModulesRouter.put('/navigation/:id', requirePermission('navigation', 'edit'), (req: AdminRequest, res: Response) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM navigation_items WHERE id = ?').get(id) as
    | Record<string, unknown>
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Navigation item not found.' });
    return;
  }
  const b = (req.body ?? {}) as Record<string, unknown>;
  const label = typeof b.label === 'string' && b.label.trim() ? b.label.trim() : String(existing.label);
  const url = typeof b.url === 'string' && b.url.trim() ? b.url.trim() : String(existing.url);

  db.prepare(
    `UPDATE navigation_items
     SET location = ?, parent_id = ?, label = ?, url = ?, is_external = ?, is_visible = ?,
         display_order = ?, open_in_new_tab = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    b.location !== undefined ? String(b.location) : String(existing.location),
    b.parentId !== undefined
      ? b.parentId
        ? Number(b.parentId)
        : null
      : existing.parent_id
        ? Number(existing.parent_id)
        : null,
    label,
    url,
    b.isExternal !== undefined ? (b.isExternal ? 1 : 0) : Number(existing.is_external),
    b.isVisible !== undefined ? (b.isVisible ? 1 : 0) : Number(existing.is_visible),
    typeof b.displayOrder === 'number' ? b.displayOrder : Number(existing.display_order),
    b.openInNewTab !== undefined ? (b.openInNewTab ? 1 : 0) : Number(existing.open_in_new_tab),
    id
  );
  logActivity({
    admin: req.adminUser,
    module: 'navigation',
    action: 'update',
    entityType: 'navigation_item',
    entityId: id,
    entityLabel: label,
    status: 'published',
  });
  res.json({ ok: true });
});

adminModulesRouter.delete('/navigation/:id', requirePermission('navigation', 'delete'), (req: AdminRequest, res: Response) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT label FROM navigation_items WHERE id = ?').get(id) as
    | { label: string }
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Navigation item not found.' });
    return;
  }
  db.prepare('DELETE FROM navigation_items WHERE id = ?').run(id);
  logActivity({
    admin: req.adminUser,
    module: 'navigation',
    action: 'delete',
    entityType: 'navigation_item',
    entityId: id,
    entityLabel: existing.label,
    status: 'deleted',
  });
  res.json({ ok: true });
});

// =========================
// H. MEDIA LIBRARY
// =========================
adminModulesRouter.get('/media', requirePermission('media', 'view'), (req: AdminRequest, res: Response) => {
  const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
  const folder = typeof req.query.folder === 'string' ? req.query.folder.trim() : '';

  let sql = 'SELECT * FROM media_library WHERE 1=1';
  const params: string[] = [];
  if (folder && folder !== 'all') {
    sql += ' AND folder = ?';
    params.push(folder);
  }
  if (search) {
    sql += ' AND (LOWER(filename) LIKE ? OR LOWER(original_name) LIKE ? OR LOWER(alt_text) LIKE ?)';
    const pat = `%${search}%`;
    params.push(pat, pat, pat);
  }
  sql += ' ORDER BY id DESC';

  const rows = db.prepare(sql).all(...params) as Array<Record<string, unknown>>;
  res.json({
    media: rows.map((m) => ({
      id: Number(m.id),
      filename: String(m.filename),
      originalName: String(m.original_name),
      folder: String(m.folder),
      mimeType: String(m.mime_type),
      mediaType: String(m.media_type),
      sizeBytes: Number(m.size_bytes),
      url: String(m.url),
      altText: String(m.alt_text),
      createdAt: String(m.created_at),
      updatedAt: String(m.updated_at),
    })),
  });
});

adminModulesRouter.post('/media/upload', requirePermission('media', 'create'), (req: AdminRequest, res: Response) => {
  const b = (req.body ?? {}) as Record<string, unknown>;
  const filenameRaw = typeof b.filename === 'string' ? b.filename.trim() : '';
  const mimeType = typeof b.mimeType === 'string' ? b.mimeType.trim().toLowerCase() : '';
  const dataBase64 = typeof b.dataBase64 === 'string' ? b.dataBase64 : '';
  const folder = sanitizeSlug(typeof b.folder === 'string' && b.folder.trim() ? b.folder : 'general');
  const altText = typeof b.altText === 'string' ? b.altText.trim() : '';
  const replaceId = b.replaceId ? Number(b.replaceId) : null;

  if (!filenameRaw || !dataBase64) {
    res.status(400).json({ error: 'Filename and file content are required.' });
    return;
  }
  if (!ALLOWED_MEDIA_MIMES.has(mimeType)) {
    res.status(400).json({ error: `Unsupported file type: ${mimeType || 'unknown'}.` });
    return;
  }

  const base64Body = dataBase64.includes(',') ? dataBase64.split(',')[1] : dataBase64;
  const buf = Buffer.from(base64Body, 'base64');
  const maxBytes = 25 * 1024 * 1024;
  if (buf.length === 0 || buf.length > maxBytes) {
    res.status(400).json({ error: 'File size must be between 1 byte and 25 MB.' });
    return;
  }

  const folderDir = path.join(UPLOADS_DIR, folder);
  fs.mkdirSync(folderDir, { recursive: true });

  const safeBase = path
    .basename(filenameRaw)
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .toLowerCase();
  const uniqueName = `${Date.now()}-${safeBase}`;
  const diskPath = path.join(folderDir, uniqueName);
  fs.writeFileSync(diskPath, buf);

  const publicUrl = `/uploads/${folder}/${uniqueName}`;
  const mediaType = inferMediaType(mimeType);

  if (replaceId) {
    const prev = db.prepare('SELECT * FROM media_library WHERE id = ?').get(replaceId) as
      | Record<string, unknown>
      | undefined;
    if (!prev) {
      res.status(404).json({ error: 'Target media record to replace was not found.' });
      return;
    }
    db.prepare(
      `UPDATE media_library
       SET filename = ?, original_name = ?, folder = ?, mime_type = ?, media_type = ?, size_bytes = ?, url = ?, alt_text = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).run(uniqueName, filenameRaw, folder, mimeType, mediaType, buf.length, publicUrl, altText || String(prev.alt_text), replaceId);

    logActivity({
      admin: req.adminUser,
      module: 'media',
      action: 'replace',
      entityType: 'media',
      entityId: replaceId,
      entityLabel: filenameRaw,
      status: 'published',
    });
    res.json({ id: replaceId, url: publicUrl, mediaType, sizeBytes: buf.length });
    return;
  }

  const ins = db
    .prepare(
      `INSERT INTO media_library (filename, original_name, folder, mime_type, media_type, size_bytes, url, alt_text, uploaded_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(uniqueName, filenameRaw, folder, mimeType, mediaType, buf.length, publicUrl, altText, req.adminUser?.id ?? null);

  const id = Number(ins.lastInsertRowid);
  logActivity({
    admin: req.adminUser,
    module: 'media',
    action: 'upload',
    entityType: 'media',
    entityId: id,
    entityLabel: filenameRaw,
    status: 'published',
  });
  res.status(201).json({ id, url: publicUrl, mediaType, sizeBytes: buf.length });
});

adminModulesRouter.put('/media/:id', requirePermission('media', 'edit'), (req: AdminRequest, res: Response) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM media_library WHERE id = ?').get(id) as
    | Record<string, unknown>
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Media item not found.' });
    return;
  }
  const b = (req.body ?? {}) as Record<string, unknown>;
  db.prepare(
    "UPDATE media_library SET folder = ?, alt_text = ?, updated_at = datetime('now') WHERE id = ?"
  ).run(
    b.folder !== undefined ? sanitizeSlug(String(b.folder)) : String(existing.folder),
    b.altText !== undefined ? String(b.altText) : String(existing.alt_text),
    id
  );
  res.json({ ok: true });
});

adminModulesRouter.delete('/media/:id', requirePermission('media', 'delete'), (req: AdminRequest, res: Response) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM media_library WHERE id = ?').get(id) as
    | Record<string, unknown>
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Media item not found.' });
    return;
  }
  const url = String(existing.url);
  if (url.startsWith('/uploads/')) {
    const target = path.resolve(process.cwd(), 'public', url.replace(/^\/+/, ''));
    if (target.startsWith(UPLOADS_DIR) && fs.existsSync(target)) {
      try {
        fs.unlinkSync(target);
      } catch {
        // Ignore file delete error
      }
    }
  }
  db.prepare('DELETE FROM media_library WHERE id = ?').run(id);
  logActivity({
    admin: req.adminUser,
    module: 'media',
    action: 'delete',
    entityType: 'media',
    entityId: id,
    entityLabel: String(existing.original_name),
    status: 'deleted',
  });
  res.json({ ok: true });
});

// =========================
// I. SEO SETTINGS
// =========================
adminModulesRouter.get('/seo', requirePermission('seo', 'view'), (_req, res: Response) => {
  const rows = db
    .prepare(
      `SELECT p.id AS page_id, p.title AS page_title, p.slug, p.status,
              s.seo_title, s.meta_description, s.og_image, s.social_title, s.social_description, s.canonical_url, s.robots_index, s.updated_at
       FROM website_pages p
       LEFT JOIN seo_metadata s ON s.page_id = p.id
       WHERE p.is_deleted = 0
       ORDER BY p.id ASC`
    )
    .all() as Array<Record<string, unknown>>;

  res.json({
    seoRecords: rows.map((r) => ({
      pageId: Number(r.page_id),
      pageTitle: String(r.page_title),
      slug: String(r.slug),
      pageStatus: String(r.status),
      seoTitle: String(r.seo_title || r.page_title),
      metaDescription: String(r.meta_description || ''),
      ogImage: String(r.og_image || ''),
      socialTitle: String(r.social_title || ''),
      socialDescription: String(r.social_description || ''),
      canonicalUrl: String(r.canonical_url || ''),
      robotsIndex: String(r.robots_index || 'index'),
      updatedAt: r.updated_at ? String(r.updated_at) : null,
    })),
  });
});

adminModulesRouter.put('/seo/:pageId', requirePermission('seo', 'edit'), (req: AdminRequest, res: Response) => {
  const pageId = Number(req.params.pageId);
  const page = db.prepare('SELECT id, title FROM website_pages WHERE id = ?').get(pageId) as
    | { id: number; title: string }
    | undefined;
  if (!page) {
    res.status(404).json({ error: 'Page not found.' });
    return;
  }
  const b = (req.body ?? {}) as Record<string, unknown>;
  const robotsIndex = b.robotsIndex === 'noindex' ? 'noindex' : 'index';

  const exists = db.prepare('SELECT id FROM seo_metadata WHERE page_id = ?').get(pageId);
  if (exists) {
    db.prepare(
      `UPDATE seo_metadata
       SET seo_title = ?, meta_description = ?, og_image = ?, social_title = ?, social_description = ?, canonical_url = ?, robots_index = ?, updated_at = datetime('now')
       WHERE page_id = ?`
    ).run(
      String(b.seoTitle || ''),
      String(b.metaDescription || ''),
      String(b.ogImage || ''),
      String(b.socialTitle || ''),
      String(b.socialDescription || ''),
      String(b.canonicalUrl || ''),
      robotsIndex,
      pageId
    );
  } else {
    db.prepare(
      `INSERT INTO seo_metadata (page_id, seo_title, meta_description, og_image, social_title, social_description, canonical_url, robots_index)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      pageId,
      String(b.seoTitle || ''),
      String(b.metaDescription || ''),
      String(b.ogImage || ''),
      String(b.socialTitle || ''),
      String(b.socialDescription || ''),
      String(b.canonicalUrl || ''),
      robotsIndex
    );
  }

  logActivity({
    admin: req.adminUser,
    module: 'seo',
    action: 'update',
    entityType: 'seo_metadata',
    entityId: pageId,
    entityLabel: page.title,
    status: 'published',
  });
  res.json({ ok: true });
});

// =========================
// J. GLOBAL SETTINGS
// =========================
adminModulesRouter.get('/settings', requirePermission('settings', 'view'), (_req, res: Response) => {
  const r = db.prepare('SELECT * FROM global_settings WHERE id = 1').get() as Record<string, unknown>;
  res.json({
    settings: {
      siteName: String(r.site_name),
      siteTagline: String(r.site_tagline),
      logoUrl: String(r.logo_url),
      faviconUrl: String(r.favicon_url),
      contactEmail: String(r.contact_email),
      contactNumber: String(r.contact_number),
      companyAddress: String(r.company_address),
      branches: String(r.branches),
      socialLinks: safeJsonParse(r.social_links_json, {}),
      footerDescription: String(r.footer_description),
      footerCopyright: String(r.footer_copyright),
      headerSettings: safeJsonParse(r.header_settings_json, {}),
      seoDefaults: safeJsonParse(r.seo_defaults_json, {}),
      analyticsId: String(r.analytics_id || ''),
      privacyUrl: String(r.privacy_url || '/privacy'),
      termsUrl: String(r.terms_url || '/terms'),
      cookiesUrl: String(r.cookies_url || '/cookies'),
    },
  });
});

adminModulesRouter.put('/settings', requirePermission('settings', 'edit'), (req: AdminRequest, res: Response) => {
  const b = (req.body ?? {}) as Record<string, unknown>;
  const cur = db.prepare('SELECT * FROM global_settings WHERE id = 1').get() as Record<string, unknown>;

  db.prepare(
    `UPDATE global_settings
     SET site_name = ?, site_tagline = ?, logo_url = ?, favicon_url = ?,
         contact_email = ?, contact_number = ?, company_address = ?, branches = ?,
         social_links_json = ?, footer_description = ?, footer_copyright = ?,
         header_settings_json = ?, seo_defaults_json = ?, analytics_id = ?,
         privacy_url = ?, terms_url = ?, cookies_url = ?, updated_at = datetime('now')
     WHERE id = 1`
  ).run(
    b.siteName !== undefined ? String(b.siteName) : String(cur.site_name),
    b.siteTagline !== undefined ? String(b.siteTagline) : String(cur.site_tagline),
    b.logoUrl !== undefined ? String(b.logoUrl) : String(cur.logo_url),
    b.faviconUrl !== undefined ? String(b.faviconUrl) : String(cur.favicon_url),
    b.contactEmail !== undefined ? String(b.contactEmail) : String(cur.contact_email),
    b.contactNumber !== undefined ? String(b.contactNumber) : String(cur.contact_number),
    b.companyAddress !== undefined ? String(b.companyAddress) : String(cur.company_address),
    b.branches !== undefined ? String(b.branches) : String(cur.branches),
    b.socialLinks !== undefined ? JSON.stringify(b.socialLinks) : String(cur.social_links_json),
    b.footerDescription !== undefined ? String(b.footerDescription) : String(cur.footer_description),
    b.footerCopyright !== undefined ? String(b.footerCopyright) : String(cur.footer_copyright),
    b.headerSettings !== undefined ? JSON.stringify(b.headerSettings) : String(cur.header_settings_json),
    b.seoDefaults !== undefined ? JSON.stringify(b.seoDefaults) : String(cur.seo_defaults_json),
    b.analyticsId !== undefined ? String(b.analyticsId) : String(cur.analytics_id),
    b.privacyUrl !== undefined ? String(b.privacyUrl) : String(cur.privacy_url),
    b.termsUrl !== undefined ? String(b.termsUrl) : String(cur.terms_url),
    b.cookiesUrl !== undefined ? String(b.cookiesUrl) : String(cur.cookies_url)
  );

  logActivity({
    admin: req.adminUser,
    module: 'settings',
    action: 'update',
    entityType: 'global_settings',
    entityId: 1,
    entityLabel: 'Global Website Settings',
    status: 'published',
  });
  res.json({ ok: true });
});

// =========================
// K. ADMIN USERS & ROLES/PERMISSIONS
// =========================
adminModulesRouter.get('/users', requirePermission('users', 'view'), (_req, res: Response) => {
  const rows = db
    .prepare(
      `SELECT u.id, u.full_name, u.email, u.role_id, u.is_active, u.last_login_at, u.created_at,
              r.slug AS role_slug, r.name AS role_name
       FROM admin_users u
       JOIN admin_roles r ON r.id = u.role_id
       ORDER BY u.id ASC`
    )
    .all() as Array<Record<string, unknown>>;
  res.json({
    users: rows.map((u) => ({
      id: Number(u.id),
      fullName: String(u.full_name),
      email: String(u.email),
      roleId: Number(u.role_id),
      roleSlug: String(u.role_slug),
      roleName: String(u.role_name),
      isActive: Boolean(Number(u.is_active)),
      lastLoginAt: u.last_login_at ? String(u.last_login_at) : null,
      createdAt: String(u.created_at),
    })),
  });
});

adminModulesRouter.post('/users', requirePermission('users', 'create'), (req: AdminRequest, res: Response) => {
  const b = (req.body ?? {}) as Record<string, unknown>;
  const fullName = typeof b.fullName === 'string' ? b.fullName.trim() : '';
  const email = typeof b.email === 'string' ? b.email.trim().toLowerCase() : '';
  const password = typeof b.password === 'string' ? b.password : '';
  const roleId = Number(b.roleId);

  if (fullName.length < 2 || !email.includes('@') || password.length < 8 || !roleId) {
    res.status(400).json({ error: 'Valid name, email, role, and password (8+ chars) are required.' });
    return;
  }
  if (db.prepare('SELECT id FROM admin_users WHERE email = ?').get(email)) {
    res.status(409).json({ error: 'An admin user with that email already exists.' });
    return;
  }

  const ins = db
    .prepare(
      'INSERT INTO admin_users (full_name, email, password_hash, role_id, is_active) VALUES (?, ?, ?, ?, ?)'
    )
    .run(fullName, email, hashPassword(password), roleId, b.isActive !== false ? 1 : 0);

  const id = Number(ins.lastInsertRowid);
  logActivity({
    admin: req.adminUser,
    module: 'users',
    action: 'create',
    entityType: 'admin_user',
    entityId: id,
    entityLabel: email,
    status: 'active',
  });
  res.status(201).json({ id });
});

adminModulesRouter.put('/users/:id', requirePermission('users', 'edit'), (req: AdminRequest, res: Response) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM admin_users WHERE id = ?').get(id) as
    | Record<string, unknown>
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Admin user not found.' });
    return;
  }
  const b = (req.body ?? {}) as Record<string, unknown>;
  const fullName =
    typeof b.fullName === 'string' && b.fullName.trim() ? b.fullName.trim() : String(existing.full_name);
  const roleId = b.roleId ? Number(b.roleId) : Number(existing.role_id);
  const isActive = b.isActive !== undefined ? (b.isActive ? 1 : 0) : Number(existing.is_active);
  const passwordHash =
    typeof b.password === 'string' && b.password.length >= 8
      ? hashPassword(b.password)
      : String(existing.password_hash);

  db.prepare(
    "UPDATE admin_users SET full_name = ?, role_id = ?, is_active = ?, password_hash = ?, updated_at = datetime('now') WHERE id = ?"
  ).run(fullName, roleId, isActive, passwordHash, id);

  logActivity({
    admin: req.adminUser,
    module: 'users',
    action: 'update',
    entityType: 'admin_user',
    entityId: id,
    entityLabel: String(existing.email),
    status: isActive ? 'active' : 'inactive',
  });
  res.json({ ok: true });
});

adminModulesRouter.delete('/users/:id', requirePermission('users', 'delete'), (req: AdminRequest, res: Response) => {
  const id = Number(req.params.id);
  if (id === req.adminUser?.id) {
    res.status(400).json({ error: 'You cannot delete your own active admin account.' });
    return;
  }
  const existing = db.prepare('SELECT email FROM admin_users WHERE id = ?').get(id) as
    | { email: string }
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Admin user not found.' });
    return;
  }
  db.prepare('DELETE FROM admin_users WHERE id = ?').run(id);
  logActivity({
    admin: req.adminUser,
    module: 'users',
    action: 'delete',
    entityType: 'admin_user',
    entityId: id,
    entityLabel: existing.email,
    status: 'deleted',
  });
  res.json({ ok: true });
});

adminModulesRouter.get('/roles', requirePermission('users', 'view'), (_req, res: Response) => {
  const roleRows = db.prepare('SELECT * FROM admin_roles ORDER BY id ASC').all() as Array<
    Record<string, unknown>
  >;
  const permRows = db.prepare('SELECT * FROM admin_permissions ORDER BY role_id ASC, id ASC').all() as Array<
    Record<string, unknown>
  >;

  res.json({
    modules: CMS_MODULES,
    roles: roleRows.map((r) => ({
      id: Number(r.id),
      slug: String(r.slug),
      name: String(r.name),
      description: String(r.description),
      isSystem: Boolean(Number(r.is_system)),
      permissions: permRows
        .filter((p) => Number(p.role_id) === Number(r.id))
        .map((p) => ({
          module: String(p.module),
          canView: Boolean(Number(p.can_view)),
          canCreate: Boolean(Number(p.can_create)),
          canEdit: Boolean(Number(p.can_edit)),
          canDelete: Boolean(Number(p.can_delete)),
          canPublish: Boolean(Number(p.can_publish)),
        })),
    })),
  });
});

adminModulesRouter.put(
  '/roles/:roleId/permissions',
  requirePermission('users', 'edit'),
  (req: AdminRequest, res: Response) => {
    const roleId = Number(req.params.roleId);
    const role = db.prepare('SELECT * FROM admin_roles WHERE id = ?').get(roleId) as
      | Record<string, unknown>
      | undefined;
    if (!role) {
      res.status(404).json({ error: 'Role not found.' });
      return;
    }
    if (String(role.slug) === 'super_admin') {
      res.status(400).json({ error: 'Super Admin always retains full permissions.' });
      return;
    }
    const perms = Array.isArray(req.body?.permissions)
      ? (req.body.permissions as Array<Record<string, unknown>>)
      : [];
    const upsert = db.prepare(
      `INSERT INTO admin_permissions (role_id, module, can_view, can_create, can_edit, can_delete, can_publish)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(role_id, module) DO UPDATE SET
         can_view = excluded.can_view,
         can_create = excluded.can_create,
         can_edit = excluded.can_edit,
         can_delete = excluded.can_delete,
         can_publish = excluded.can_publish`
    );

    for (const p of perms) {
      upsert.run(
        roleId,
        String(p.module),
        p.canView ? 1 : 0,
        p.canCreate ? 1 : 0,
        p.canEdit ? 1 : 0,
        p.canDelete ? 1 : 0,
        p.canPublish ? 1 : 0
      );
    }

    logActivity({
      admin: req.adminUser,
      module: 'users',
      action: 'update_permissions',
      entityType: 'admin_role',
      entityId: roleId,
      entityLabel: String(role.name),
      status: 'active',
    });
    res.json({ ok: true });
  }
);

// =========================
// L. INQUIRIES VIEW/UPDATE
// =========================
adminModulesRouter.get('/inquiries', requirePermission('dashboard', 'view'), (_req, res: Response) => {
  const rows = db.prepare('SELECT * FROM inquiries ORDER BY id DESC LIMIT 100').all() as Array<
    Record<string, unknown>
  >;
  res.json({
    inquiries: rows.map((r) => ({
      id: Number(r.id),
      name: String(r.name),
      email: String(r.email),
      organisation: String(r.organisation || ''),
      topic: String(r.topic),
      message: String(r.message),
      status: String(r.status),
      createdAt: String(r.created_at),
    })),
  });
});

adminModulesRouter.put('/inquiries/:id', requirePermission('dashboard', 'edit'), (req: AdminRequest, res: Response) => {
  const id = Number(req.params.id);
  const status = typeof req.body?.status === 'string' ? req.body.status.trim() : 'Reviewed';
  db.prepare('UPDATE inquiries SET status = ? WHERE id = ?').run(status, id);
  res.json({ ok: true });
});

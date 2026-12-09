import { Router, type Response } from 'express';
import {
  type AdminRequest,
  logActivity,
  recordRevision,
  requireAdmin,
  requirePermission,
  safeJsonParse,
} from '../cmsHelpers';
import { db } from '../db';
import { DEFAULT_GLOBAL_DESIGN, type GlobalDesignSettings, type VisualElementPayload } from '../../src/types/visual';
import { sanitizeRichHtml, sanitizeUrl } from '../../src/utils/cmsSanitize';

export const adminVisualRouter = Router();
adminVisualRouter.use(requireAdmin);

function normalizePageSlug(raw: unknown): string {
  if (typeof raw !== 'string') return '/';
  const s = raw.trim();
  if (!s) return '/';
  if (s === '__global__') return '__global__';
  let pathOnly = s.split('?')[0].split('#')[0] || '/';
  if (!pathOnly.startsWith('/')) pathOnly = `/${pathOnly}`;
  if (pathOnly.length > 1 && pathOnly.endsWith('/')) {
    pathOnly = pathOnly.slice(0, -1);
  }
  return pathOnly.slice(0, 180);
}

function sanitizeVisualPayload(raw: unknown): VisualElementPayload {
  const input = (raw && typeof raw === 'object' ? raw : {}) as VisualElementPayload;
  const out: VisualElementPayload = {};

  if (typeof input.text === 'string') {
    out.text = input.isRichHtml ? sanitizeRichHtml(input.text) : input.text;
  }
  if (typeof input.isRichHtml === 'boolean') out.isRichHtml = input.isRichHtml;
  if (typeof input.href === 'string') out.href = sanitizeUrl(input.href);
  if (typeof input.openInNewTab === 'boolean') out.openInNewTab = input.openInNewTab;
  if (typeof input.buttonType === 'string') out.buttonType = input.buttonType.slice(0, 40);
  if (typeof input.src === 'string') out.src = sanitizeUrl(input.src);
  if (typeof input.alt === 'string') out.alt = input.alt.slice(0, 300);
  if (typeof input.objectFit === 'string') out.objectFit = input.objectFit.slice(0, 30);
  if (typeof input.objectPosition === 'string') out.objectPosition = input.objectPosition.slice(0, 40);
  if (typeof input.cloneOf === 'string') out.cloneOf = input.cloneOf.slice(0, 200);
  if (typeof input.afterElementId === 'string') out.afterElementId = input.afterElementId.slice(0, 200);
  if (typeof input.cloneTag === 'string') out.cloneTag = input.cloneTag.slice(0, 20);
  if (typeof input.cloneClassName === 'string') out.cloneClassName = input.cloneClassName.slice(0, 500);
  if (typeof input.deleted === 'boolean') out.deleted = input.deleted;

  if (input.typography && typeof input.typography === 'object') {
    const t = input.typography;
    out.typography = {
      ...(typeof t.fontFamily === 'string' ? { fontFamily: t.fontFamily.slice(0, 120) } : {}),
      ...(t.fontSize && typeof t.fontSize === 'object'
        ? {
            fontSize: {
              ...(typeof t.fontSize.desktop === 'string' ? { desktop: t.fontSize.desktop.slice(0, 30) } : {}),
              ...(typeof t.fontSize.tablet === 'string' ? { tablet: t.fontSize.tablet.slice(0, 30) } : {}),
              ...(typeof t.fontSize.mobile === 'string' ? { mobile: t.fontSize.mobile.slice(0, 30) } : {}),
            },
          }
        : {}),
      ...(typeof t.fontWeight === 'string' ? { fontWeight: t.fontWeight.slice(0, 12) } : {}),
      ...(typeof t.fontStyle === 'string' ? { fontStyle: t.fontStyle.slice(0, 20) } : {}),
      ...(typeof t.color === 'string' ? { color: t.color.slice(0, 60) } : {}),
      ...(typeof t.gradientText === 'string' ? { gradientText: t.gradientText.slice(0, 240) } : {}),
      ...(typeof t.textAlign === 'string' ? { textAlign: t.textAlign.slice(0, 20) } : {}),
      ...(typeof t.lineHeight === 'string' ? { lineHeight: t.lineHeight.slice(0, 20) } : {}),
      ...(typeof t.letterSpacing === 'string' ? { letterSpacing: t.letterSpacing.slice(0, 20) } : {}),
      ...(typeof t.wordSpacing === 'string' ? { wordSpacing: t.wordSpacing.slice(0, 20) } : {}),
      ...(typeof t.textTransform === 'string' ? { textTransform: t.textTransform.slice(0, 20) } : {}),
      ...(typeof t.textDecoration === 'string' ? { textDecoration: t.textDecoration.slice(0, 40) } : {}),
      ...(typeof t.textShadow === 'string' ? { textShadow: t.textShadow.slice(0, 120) } : {}),
      ...(typeof t.opacity === 'string' ? { opacity: t.opacity.slice(0, 12) } : {}),
    };
  }

  if (input.design && typeof input.design === 'object') {
    const d = input.design;
    out.design = {
      ...(typeof d.marginTop === 'string' ? { marginTop: d.marginTop.slice(0, 24) } : {}),
      ...(typeof d.marginRight === 'string' ? { marginRight: d.marginRight.slice(0, 24) } : {}),
      ...(typeof d.marginBottom === 'string' ? { marginBottom: d.marginBottom.slice(0, 24) } : {}),
      ...(typeof d.marginLeft === 'string' ? { marginLeft: d.marginLeft.slice(0, 24) } : {}),
      ...(typeof d.paddingTop === 'string' ? { paddingTop: d.paddingTop.slice(0, 24) } : {}),
      ...(typeof d.paddingRight === 'string' ? { paddingRight: d.paddingRight.slice(0, 24) } : {}),
      ...(typeof d.paddingBottom === 'string' ? { paddingBottom: d.paddingBottom.slice(0, 24) } : {}),
      ...(typeof d.paddingLeft === 'string' ? { paddingLeft: d.paddingLeft.slice(0, 24) } : {}),
      ...(typeof d.width === 'string' ? { width: d.width.slice(0, 24) } : {}),
      ...(typeof d.height === 'string' ? { height: d.height.slice(0, 24) } : {}),
      ...(typeof d.backgroundColor === 'string' ? { backgroundColor: d.backgroundColor.slice(0, 60) } : {}),
      ...(typeof d.backgroundGradient === 'string' ? { backgroundGradient: d.backgroundGradient.slice(0, 260) } : {}),
      ...(typeof d.backgroundImage === 'string' ? { backgroundImage: sanitizeUrl(d.backgroundImage) } : {}),
      ...(typeof d.backgroundOpacity === 'string' ? { backgroundOpacity: d.backgroundOpacity.slice(0, 12) } : {}),
      ...(typeof d.borderWidth === 'string' ? { borderWidth: d.borderWidth.slice(0, 20) } : {}),
      ...(typeof d.borderStyle === 'string' ? { borderStyle: d.borderStyle.slice(0, 20) } : {}),
      ...(typeof d.borderColor === 'string' ? { borderColor: d.borderColor.slice(0, 60) } : {}),
      ...(typeof d.borderRadius === 'string' ? { borderRadius: d.borderRadius.slice(0, 24) } : {}),
      ...(typeof d.hoverBackground === 'string' ? { hoverBackground: d.hoverBackground.slice(0, 60) } : {}),
      ...(typeof d.hoverAnimation === 'string' ? { hoverAnimation: d.hoverAnimation.slice(0, 24) } : {}),
      ...(typeof d.hidden === 'boolean' ? { hidden: d.hidden } : {}),
      ...(typeof d.desktopVisible === 'boolean' ? { desktopVisible: d.desktopVisible } : {}),
      ...(typeof d.tabletVisible === 'boolean' ? { tabletVisible: d.tabletVisible } : {}),
      ...(typeof d.mobileVisible === 'boolean' ? { mobileVisible: d.mobileVisible } : {}),
      ...(typeof d.orderIndex === 'number' && Number.isFinite(d.orderIndex) ? { orderIndex: d.orderIndex } : {}),
    };
  }

  return out;
}

function getGlobalDesignRow(): {
  draft: GlobalDesignSettings;
  published: GlobalDesignSettings;
  hasUnpublishedChanges: boolean;
  updatedAt: string;
} {
  let row = db.prepare('SELECT * FROM global_design_settings WHERE id = 1').get() as
    | Record<string, unknown>
    | undefined;
  if (!row) {
    const initialJson = JSON.stringify(DEFAULT_GLOBAL_DESIGN);
    db.prepare(
      `INSERT INTO global_design_settings (id, draft_json, published_json, has_unpublished_changes)
       VALUES (1, ?, ?, 0)`
    ).run(initialJson, initialJson);
    row = db.prepare('SELECT * FROM global_design_settings WHERE id = 1').get() as Record<string, unknown>;
  }
  return {
    draft: { ...DEFAULT_GLOBAL_DESIGN, ...safeJsonParse(row.draft_json, {}) },
    published: { ...DEFAULT_GLOBAL_DESIGN, ...safeJsonParse(row.published_json, {}) },
    hasUnpublishedChanges: Boolean(Number(row.has_unpublished_changes)),
    updatedAt: String(row.updated_at || ''),
  };
}

function formatVisualRow(row: Record<string, unknown>) {
  return {
    id: Number(row.id),
    pageSlug: String(row.page_slug),
    elementId: String(row.element_id),
    elementType: String(row.element_type),
    label: String(row.label || ''),
    data: safeJsonParse<VisualElementPayload>(row.draft_json, {}),
    publishedData: safeJsonParse<VisualElementPayload>(row.published_json, {}),
    status: String(row.status),
    hasUnpublishedChanges: Boolean(Number(row.has_unpublished_changes)),
    updatedAt: String(row.updated_at),
  };
}

function saveVisualRevision(pageSlug: string, action: 'save_draft' | 'publish' | 'restore', req: AdminRequest) {
  const rows = db
    .prepare('SELECT * FROM visual_elements WHERE page_slug IN (?, ?) ORDER BY id ASC')
    .all(pageSlug, '__global__') as Array<Record<string, unknown>>;
  recordRevision({
    entityType: 'visual_page',
    entityId: 0,
    entityLabel: pageSlug,
    snapshot: {
      pageSlug,
      elements: rows.map((r) => ({
        pageSlug: String(r.page_slug),
        elementId: String(r.element_id),
        elementType: String(r.element_type),
        label: String(r.label || ''),
        draftJson: String(r.draft_json || '{}'),
      })),
    },
    action,
    admin: req.adminUser,
  });
}

// Get visual overrides for a page (+ __global__) and global design system
adminVisualRouter.get('/visual/elements', requirePermission('pages', 'view'), (req: AdminRequest, res: Response) => {
  const pageSlug = normalizePageSlug(req.query.pageSlug || '/');
  const rows = db
    .prepare('SELECT * FROM visual_elements WHERE page_slug IN (?, ?) ORDER BY id ASC')
    .all(pageSlug, '__global__') as Array<Record<string, unknown>>;

  res.json({
    pageSlug,
    elements: rows.map(formatVisualRow),
    globalDesign: getGlobalDesignRow(),
  });
});

// Save draft batch of visual element edits (content, typography, design, visibility, clones)
adminVisualRouter.put('/visual/elements/batch', requirePermission('pages', 'edit'), (req: AdminRequest, res: Response) => {
  const body = (req.body ?? {}) as {
    pageSlug?: string;
    elements?: Array<{
      pageSlug?: string;
      elementId?: string;
      elementType?: string;
      label?: string;
      data?: VisualElementPayload;
    }>;
    saveRevision?: boolean;
  };

  const defaultSlug = normalizePageSlug(body.pageSlug || '/');
  const items = Array.isArray(body.elements) ? body.elements : [];
  if (items.length === 0) {
    res.status(400).json({ error: 'No visual elements supplied.' });
    return;
  }

  const findExisting = db.prepare(
    'SELECT id, published_json FROM visual_elements WHERE page_slug = ? AND element_id = ?'
  );
  const insertStmt = db.prepare(
    `INSERT INTO visual_elements (page_slug, element_id, element_type, label, draft_json, published_json, status, has_unpublished_changes, updated_by, updated_at)
     VALUES (?, ?, ?, ?, ?, '{}', 'draft', 1, ?, datetime('now'))`
  );
  const updateStmt = db.prepare(
    `UPDATE visual_elements
     SET element_type = ?, label = ?, draft_json = ?, has_unpublished_changes = ?, updated_by = ?, updated_at = datetime('now')
     WHERE id = ?`
  );

  let savedCount = 0;
  for (const item of items) {
    const elementId = typeof item.elementId === 'string' ? item.elementId.trim().slice(0, 220) : '';
    if (!elementId) continue;
    const itemSlug = item.pageSlug ? normalizePageSlug(item.pageSlug) : defaultSlug;
    const elementType = typeof item.elementType === 'string' ? item.elementType.slice(0, 40) : 'text';
    const label = typeof item.label === 'string' ? item.label.slice(0, 180) : elementId;
    const cleanData = sanitizeVisualPayload(item.data);
    const draftStr = JSON.stringify(cleanData);

    const existing = findExisting.get(itemSlug, elementId) as
      | { id: number; published_json: string }
      | undefined;

    if (!existing) {
      insertStmt.run(itemSlug, elementId, elementType, label, draftStr, req.adminUser?.id ?? null);
    } else {
      const dirty = existing.published_json !== draftStr ? 1 : 0;
      updateStmt.run(elementType, label, draftStr, dirty, req.adminUser?.id ?? null, existing.id);
    }
    savedCount++;
  }

  if (body.saveRevision !== false) {
    saveVisualRevision(defaultSlug, 'save_draft', req);
  }

  logActivity({
    admin: req.adminUser,
    module: 'pages',
    action: 'visual_save_draft',
    entityType: 'visual_page',
    entityLabel: defaultSlug,
    status: 'draft',
    details: `Saved ${savedCount} visual element draft(s) on ${defaultSlug}`,
  });

  const rows = db
    .prepare('SELECT * FROM visual_elements WHERE page_slug IN (?, ?) ORDER BY id ASC')
    .all(defaultSlug, '__global__') as Array<Record<string, unknown>>;

  res.json({
    ok: true,
    savedCount,
    elements: rows.map(formatVisualRow),
  });
});

// Publish visual element edits (and optionally global design) for a page
adminVisualRouter.post('/visual/publish', requirePermission('pages', 'publish'), (req: AdminRequest, res: Response) => {
  const body = (req.body ?? {}) as {
    pageSlug?: string;
    includeGlobal?: boolean;
    includeGlobalDesign?: boolean;
  };
  const pageSlug = normalizePageSlug(body.pageSlug || '/');
  const includeGlobal = body.includeGlobal !== false;

  const targetSlugs = includeGlobal ? [pageSlug, '__global__'] : [pageSlug];
  const selectStmt = db.prepare('SELECT id, draft_json FROM visual_elements WHERE page_slug = ?');
  const pubStmt = db.prepare(
    `UPDATE visual_elements
     SET published_json = draft_json, status = 'published', has_unpublished_changes = 0, updated_by = ?, updated_at = datetime('now')
     WHERE id = ?`
  );

  let publishedCount = 0;
  for (const slug of targetSlugs) {
    const rows = selectStmt.all(slug) as Array<{ id: number; draft_json: string }>;
    for (const row of rows) {
      pubStmt.run(req.adminUser?.id ?? null, row.id);
      publishedCount++;
    }
  }

  if (body.includeGlobalDesign) {
    const gd = getGlobalDesignRow();
    const pubJson = JSON.stringify(gd.draft);
    db.prepare(
      `UPDATE global_design_settings
       SET published_json = ?, has_unpublished_changes = 0, updated_by = ?, updated_at = datetime('now')
       WHERE id = 1`
    ).run(pubJson, req.adminUser?.id ?? null);
  }

  saveVisualRevision(pageSlug, 'publish', req);

  logActivity({
    admin: req.adminUser,
    module: 'pages',
    action: 'visual_publish',
    entityType: 'visual_page',
    entityLabel: pageSlug,
    status: 'published',
    details: `Published ${publishedCount} visual element override(s) for ${pageSlug}`,
  });

  const rows = db
    .prepare('SELECT * FROM visual_elements WHERE page_slug IN (?, ?) ORDER BY id ASC')
    .all(pageSlug, '__global__') as Array<Record<string, unknown>>;

  res.json({
    ok: true,
    publishedCount,
    elements: rows.map(formatVisualRow),
    globalDesign: getGlobalDesignRow(),
  });
});

// Throw away unpublished edits on a page: every element goes back to what visitors see now.
adminVisualRouter.post('/visual/discard', requirePermission('pages', 'edit'), (req: AdminRequest, res: Response) => {
  const pageSlug = normalizePageSlug((req.body ?? {}).pageSlug || '/');
  saveVisualRevision(pageSlug, 'save_draft', req);
  const slugs = [pageSlug, '__global__'];
  let discarded = 0;
  for (const slug of slugs) {
    // Edits that were never published simply disappear.
    discarded += Number(
      db
        .prepare(
          "DELETE FROM visual_elements WHERE page_slug = ? AND has_unpublished_changes = 1 AND (published_json IS NULL OR published_json = '' OR published_json = '{}')"
        )
        .run(slug).changes
    );
    discarded += Number(
      db
        .prepare(
          `UPDATE visual_elements
           SET draft_json = published_json, has_unpublished_changes = 0, updated_by = ?, updated_at = datetime('now')
           WHERE page_slug = ? AND has_unpublished_changes = 1`
        )
        .run(req.adminUser?.id ?? null, slug).changes
    );
  }
  logActivity({
    admin: req.adminUser,
    module: 'pages',
    action: 'visual_discard_draft',
    entityType: 'visual_page',
    entityLabel: pageSlug,
    status: 'published',
    details: `Discarded ${discarded} unpublished change(s) on ${pageSlug}`,
  });
  const rows = db
    .prepare('SELECT * FROM visual_elements WHERE page_slug IN (?, ?) ORDER BY id ASC')
    .all(pageSlug, '__global__') as Array<Record<string, unknown>>;
  res.json({ ok: true, discarded, elements: rows.map(formatVisualRow) });
});

// Put one element, or a whole page, back to the original website. This is saved as a
// draft, so visitors only see it after Publish, and it can be restored from earlier versions.
adminVisualRouter.post('/visual/reset', requirePermission('pages', 'edit'), (req: AdminRequest, res: Response) => {
  const body = (req.body ?? {}) as { pageSlug?: string; elementId?: string };
  const pageSlug = normalizePageSlug(body.pageSlug || '/');
  const elementId = typeof body.elementId === 'string' ? body.elementId.trim() : '';
  saveVisualRevision(pageSlug, 'save_draft', req);

  const rows = (
    elementId
      ? db.prepare('SELECT * FROM visual_elements WHERE element_id = ? AND page_slug IN (?, ?)').all(elementId, pageSlug, '__global__')
      : db.prepare('SELECT * FROM visual_elements WHERE page_slug = ?').all(pageSlug)
  ) as Array<Record<string, unknown>>;

  let reset = 0;
  for (const row of rows) {
    const published = String(row.published_json ?? '');
    const draft = safeJsonParse<VisualElementPayload>(row.draft_json, {});
    if (!published || published === '{}' || draft.cloneOf) {
      // Never published, or an added copy: removing it is the same as the original.
      db.prepare('DELETE FROM visual_elements WHERE id = ?').run(Number(row.id));
    } else {
      db.prepare(
        `UPDATE visual_elements
         SET draft_json = '{}', has_unpublished_changes = 1, updated_by = ?, updated_at = datetime('now')
         WHERE id = ?`
      ).run(req.adminUser?.id ?? null, Number(row.id));
    }
    reset++;
  }

  logActivity({
    admin: req.adminUser,
    module: 'pages',
    action: 'visual_reset',
    entityType: 'visual_page',
    entityLabel: pageSlug,
    status: 'draft',
    details: elementId
      ? `Reset one element to the original on ${pageSlug}`
      : `Reset ${reset} element(s) on ${pageSlug} to the original`,
  });

  const all = db
    .prepare('SELECT * FROM visual_elements WHERE page_slug IN (?, ?) ORDER BY id ASC')
    .all(pageSlug, '__global__') as Array<Record<string, unknown>>;
  res.json({ ok: true, reset, elements: all.map(formatVisualRow) });
});

// Delete or revert single visual element
adminVisualRouter.delete('/visual/elements', requirePermission('pages', 'edit'), (req: AdminRequest, res: Response) => {
  const pageSlug = normalizePageSlug(req.query.pageSlug || '/');
  const elementId = typeof req.query.elementId === 'string' ? req.query.elementId.trim() : '';
  if (!elementId) {
    res.status(400).json({ error: 'elementId query parameter required.' });
    return;
  }

  const row = db
    .prepare('SELECT * FROM visual_elements WHERE page_slug = ? AND element_id = ?')
    .get(pageSlug, elementId) as Record<string, unknown> | undefined;

  if (!row) {
    // Store hidden/deleted marker so static element stays deleted on page
    db.prepare(
      `INSERT INTO visual_elements (page_slug, element_id, element_type, label, draft_json, published_json, status, has_unpublished_changes, updated_by)
       VALUES (?, ?, 'text', ?, ?, '{}', 'draft', 1, ?)`
    ).run(pageSlug, elementId, elementId, JSON.stringify({ deleted: true }), req.adminUser?.id ?? null);
  } else {
    const existing = safeJsonParse<VisualElementPayload>(row.draft_json, {});
    if (existing.cloneOf) {
      db.prepare('DELETE FROM visual_elements WHERE id = ?').run(Number(row.id));
    } else {
      db.prepare(
        `UPDATE visual_elements
         SET draft_json = ?, has_unpublished_changes = 1, updated_by = ?, updated_at = datetime('now')
         WHERE id = ?`
      ).run(JSON.stringify({ ...existing, deleted: true }), req.adminUser?.id ?? null, Number(row.id));
    }
  }

  res.json({ ok: true });
});

// Global Typography & Design System endpoints
adminVisualRouter.get('/visual/global-design', requirePermission('settings', 'view'), (_req: AdminRequest, res: Response) => {
  res.json({ globalDesign: getGlobalDesignRow() });
});

adminVisualRouter.put('/visual/global-design', requirePermission('settings', 'edit'), (req: AdminRequest, res: Response) => {
  const body = (req.body ?? {}) as { design?: Partial<GlobalDesignSettings>; publishNow?: boolean };
  const current = getGlobalDesignRow();
  const rawDesign = body.design || {};

  const customFonts = Array.isArray(rawDesign.customFonts)
    ? rawDesign.customFonts
        .filter((f) => f && typeof f.name === 'string' && typeof f.url === 'string')
        .map((f) => ({ name: f.name.trim().slice(0, 80), url: sanitizeUrl(f.url) }))
        .filter((f) => f.name && f.url)
    : current.draft.customFonts;

  const merged: GlobalDesignSettings = {
    ...current.draft,
    ...rawDesign,
    customFonts,
    themeColors: {
      ...current.draft.themeColors,
      ...(rawDesign.themeColors || {}),
    },
    buttonStyles: {
      ...current.draft.buttonStyles,
      ...(rawDesign.buttonStyles || {}),
    },
  };

  const draftStr = JSON.stringify(merged);
  const publishNow = Boolean(body.publishNow);

  if (publishNow) {
    db.prepare(
      `UPDATE global_design_settings
       SET draft_json = ?, published_json = ?, has_unpublished_changes = 0, updated_by = ?, updated_at = datetime('now')
       WHERE id = 1`
    ).run(draftStr, draftStr, req.adminUser?.id ?? null);
  } else {
    const pubStr = JSON.stringify(current.published);
    const dirty = pubStr !== draftStr ? 1 : 0;
    db.prepare(
      `UPDATE global_design_settings
       SET draft_json = ?, has_unpublished_changes = ?, updated_by = ?, updated_at = datetime('now')
       WHERE id = 1`
    ).run(draftStr, dirty, req.adminUser?.id ?? null);
  }

  logActivity({
    admin: req.adminUser,
    module: 'settings',
    action: publishNow ? 'publish_global_design' : 'save_global_design_draft',
    entityType: 'global_design',
    entityLabel: 'Global Typography & Design System',
    status: publishNow ? 'published' : 'draft',
    details: publishNow ? 'Published global typography & design settings' : 'Saved global design draft',
  });

  res.json({ ok: true, globalDesign: getGlobalDesignRow() });
});

// Visual Page Revisions & Restore
adminVisualRouter.get('/visual/revisions', requirePermission('pages', 'view'), (req: AdminRequest, res: Response) => {
  const pageSlug = normalizePageSlug(req.query.pageSlug || '/');
  const rows = db
    .prepare(
      `SELECT id, entity_label, version_number, action, created_by_name, created_at
       FROM content_revisions
       WHERE entity_type = 'visual_page' AND entity_label = ?
       ORDER BY version_number DESC, id DESC
       LIMIT 30`
    )
    .all(pageSlug) as Array<Record<string, unknown>>;

  res.json({
    revisions: rows.map((r) => ({
      id: Number(r.id),
      pageSlug: String(r.entity_label),
      versionNumber: Number(r.version_number),
      action: String(r.action),
      createdByName: String(r.created_by_name),
      createdAt: String(r.created_at),
    })),
  });
});

adminVisualRouter.post('/visual/revisions/:id/restore', requirePermission('pages', 'edit'), (req: AdminRequest, res: Response) => {
  const revId = Number(req.params.id);
  const rev = db
    .prepare("SELECT * FROM content_revisions WHERE id = ? AND entity_type = 'visual_page'")
    .get(revId) as Record<string, unknown> | undefined;

  if (!rev) {
    res.status(404).json({ error: 'Visual revision not found.' });
    return;
  }

  const snap = safeJsonParse<{
    pageSlug?: string;
    elements?: Array<{
      pageSlug: string;
      elementId: string;
      elementType: string;
      label: string;
      draftJson: string;
    }>;
  }>(rev.snapshot_json, {});

  const pageSlug = normalizePageSlug(snap.pageSlug || String(rev.entity_label || '/'));
  const upsert = db.prepare(
    `INSERT INTO visual_elements (page_slug, element_id, element_type, label, draft_json, published_json, status, has_unpublished_changes, updated_by)
     VALUES (?, ?, ?, ?, ?, '{}', 'draft', 1, ?)
     ON CONFLICT(page_slug, element_id) DO UPDATE SET
       element_type = excluded.element_type,
       label = excluded.label,
       draft_json = excluded.draft_json,
       has_unpublished_changes = 1,
       updated_by = excluded.updated_by,
       updated_at = datetime('now')`
  );

  // Mark items not in snapshot back to empty draft if they were on pageSlug
  db.prepare("UPDATE visual_elements SET draft_json = '{}', has_unpublished_changes = 1 WHERE page_slug = ?").run(
    pageSlug
  );

  for (const el of snap.elements || []) {
    upsert.run(
      el.pageSlug,
      el.elementId,
      el.elementType,
      el.label,
      el.draftJson,
      req.adminUser?.id ?? null
    );
  }

  saveVisualRevision(pageSlug, 'restore', req);
  logActivity({
    admin: req.adminUser,
    module: 'pages',
    action: 'visual_restore_revision',
    entityType: 'visual_page',
    entityLabel: pageSlug,
    status: 'draft',
    details: `Restored visual revision #${rev.version_number} for ${pageSlug}`,
  });

  res.json({ ok: true, pageSlug });
});

import { Router, type Request, type Response } from 'express';
import { getAdminFromRequest, promoteScheduledPages, safeJsonParse } from '../cmsHelpers';
import { db } from '../db';
import { DEFAULT_GLOBAL_DESIGN, type GlobalDesignSettings, type VisualElementPayload } from '../../src/types/visual';

export const publicCmsRouter = Router();

function serializeSection(row: Record<string, unknown>, isPreview: boolean) {
  if (!isPreview && row.published_snapshot_json) {
    const snap = safeJsonParse<Record<string, unknown> | null>(row.published_snapshot_json, null);
    if (snap) {
      return {
        ...snap,
        status: String(row.status),
      };
    }
  }
  return {
    id: Number(row.id),
    sectionKey: String(row.section_key),
    sectionType: String(row.section_type),
    title: String(row.title),
    subheading: String(row.subheading),
    description: String(row.description),
    content: safeJsonParse(row.content_json, {}),
    displayOrder: Number(row.display_order),
    isVisible: Boolean(Number(row.is_visible)),
    desktopVisible: Boolean(Number(row.desktop_visible)),
    mobileVisible: Boolean(Number(row.mobile_visible)),
    status: String(row.status),
  };
}

function serializePageWithDetails(pageRow: Record<string, unknown>, isPreview: boolean) {
  const pageId = Number(pageRow.id);
  const seoRow = db
    .prepare('SELECT * FROM seo_metadata WHERE page_id = ?')
    .get(pageId) as Record<string, unknown> | undefined;

  const sectionQuery = isPreview
    ? 'SELECT * FROM page_sections WHERE page_id = ? ORDER BY display_order ASC, id ASC'
    : `SELECT * FROM page_sections
       WHERE page_id = ? AND is_visible = 1 AND (status = 'published' OR published_snapshot_json IS NOT NULL)
       ORDER BY display_order ASC, id ASC`;

  const sectionRows = db.prepare(sectionQuery).all(pageId) as Array<Record<string, unknown>>;

  return {
    id: pageId,
    title: String(pageRow.title),
    slug: String(pageRow.slug),
    pageType: String(pageRow.page_type),
    description: String(pageRow.description || ''),
    featuredImage: String(pageRow.featured_image || ''),
    status: String(pageRow.status),
    navVisible: Boolean(Number(pageRow.nav_visible)),
    publishedAt: pageRow.published_at ? String(pageRow.published_at) : null,
    updatedAt: String(pageRow.updated_at),
    seo: seoRow
      ? {
          seoTitle: String(seoRow.seo_title || pageRow.title),
          metaDescription: String(seoRow.meta_description || pageRow.description || ''),
          ogImage: String(seoRow.og_image || pageRow.featured_image || ''),
          socialTitle: String(seoRow.social_title || seoRow.seo_title || pageRow.title),
          socialDescription: String(seoRow.social_description || seoRow.meta_description || ''),
          canonicalUrl: String(seoRow.canonical_url || ''),
          robotsIndex: String(seoRow.robots_index || 'index'),
        }
      : null,
    sections: sectionRows.map((s) => serializeSection(s, isPreview)).filter((s) => isPreview || s.isVisible !== false),
  };
}

publicCmsRouter.get('/api/cms/bootstrap', (req: Request, res: Response) => {
  promoteScheduledPages();

  const wantsPreview = req.query.preview === '1';
  const adminAuth = wantsPreview ? getAdminFromRequest(req) : null;
  const isPreview = Boolean(wantsPreview && adminAuth);

  const settingsRow = db.prepare('SELECT * FROM global_settings WHERE id = 1').get() as
    | Record<string, unknown>
    | undefined;

  const navRows = db
    .prepare('SELECT * FROM navigation_items WHERE is_visible = 1 ORDER BY display_order ASC, id ASC')
    .all() as Array<Record<string, unknown>>;

  const pageRows = db
    .prepare(
      isPreview
        ? 'SELECT * FROM website_pages WHERE is_deleted = 0 ORDER BY id ASC'
        : "SELECT * FROM website_pages WHERE is_deleted = 0 AND status IN ('published', 'hidden') ORDER BY id ASC"
    )
    .all() as Array<Record<string, unknown>>;

  const portfolioRows = db
    .prepare(
      isPreview
        ? 'SELECT * FROM portfolio_projects ORDER BY display_order ASC, id ASC'
        : "SELECT * FROM portfolio_projects WHERE status = 'published' ORDER BY display_order ASC, id ASC"
    )
    .all() as Array<Record<string, unknown>>;

  const productRows = db
    .prepare(
      isPreview
        ? 'SELECT * FROM products ORDER BY display_order ASC, id ASC'
        : "SELECT * FROM products WHERE status = 'published' ORDER BY display_order ASC, id ASC"
    )
    .all() as Array<Record<string, unknown>>;

  const serviceRows = db
    .prepare(
      isPreview
        ? 'SELECT * FROM services ORDER BY display_order ASC, id ASC'
        : "SELECT * FROM services WHERE status = 'published' ORDER BY display_order ASC, id ASC"
    )
    .all() as Array<Record<string, unknown>>;

  const rndRows = db
    .prepare(
      isPreview
        ? 'SELECT * FROM research_projects ORDER BY display_order ASC, id ASC'
        : "SELECT * FROM research_projects WHERE status = 'published' ORDER BY display_order ASC, id ASC"
    )
    .all() as Array<Record<string, unknown>>;

  const teamRows = db
    .prepare(
      isPreview
        ? 'SELECT * FROM team_members ORDER BY display_order ASC, id ASC'
        : "SELECT * FROM team_members WHERE status = 'published' ORDER BY display_order ASC, id ASC"
    )
    .all() as Array<Record<string, unknown>>;

  const eventRows = db
    .prepare(
      isPreview
        ? 'SELECT * FROM events_sessions ORDER BY display_order ASC, event_date ASC, id ASC'
        : "SELECT * FROM events_sessions WHERE visibility = 'published' ORDER BY display_order ASC, event_date ASC, id ASC"
    )
    .all() as Array<Record<string, unknown>>;

  const visualRows = db
    .prepare(
      isPreview
        ? 'SELECT * FROM visual_elements ORDER BY id ASC'
        : "SELECT * FROM visual_elements WHERE published_json != '{}' AND published_json != '' ORDER BY id ASC"
    )
    .all() as Array<Record<string, unknown>>;

  const gdRow = db.prepare('SELECT * FROM global_design_settings WHERE id = 1').get() as
    | Record<string, unknown>
    | undefined;
  const globalDesign: GlobalDesignSettings = gdRow
    ? {
        ...DEFAULT_GLOBAL_DESIGN,
        ...safeJsonParse<Partial<GlobalDesignSettings>>(
          isPreview ? gdRow.draft_json : gdRow.published_json,
          {}
        ),
      }
    : DEFAULT_GLOBAL_DESIGN;

  res.setHeader('Cache-Control', isPreview ? 'no-store' : 'public, max-age=0, must-revalidate');
  res.json({
    previewMode: isPreview,
    globalSettings: settingsRow
      ? {
          siteName: String(settingsRow.site_name),
          siteTagline: String(settingsRow.site_tagline),
          logoUrl: String(settingsRow.logo_url),
          faviconUrl: String(settingsRow.favicon_url),
          contactEmail: String(settingsRow.contact_email),
          contactNumber: String(settingsRow.contact_number),
          companyAddress: String(settingsRow.company_address),
          branches: String(settingsRow.branches),
          socialLinks: safeJsonParse(settingsRow.social_links_json, {}),
          footerDescription: String(settingsRow.footer_description),
          footerCopyright: String(settingsRow.footer_copyright),
          headerSettings: safeJsonParse(settingsRow.header_settings_json, {}),
          seoDefaults: safeJsonParse(settingsRow.seo_defaults_json, {}),
          analyticsId: String(settingsRow.analytics_id || ''),
          privacyUrl: String(settingsRow.privacy_url || '/privacy'),
          termsUrl: String(settingsRow.terms_url || '/terms'),
          cookiesUrl: String(settingsRow.cookies_url || '/cookies'),
        }
      : null,
    navigation: navRows.map((n) => ({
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
    pages: pageRows.map((p) => serializePageWithDetails(p, isPreview)),
    portfolioProjects: portfolioRows.map((r) => ({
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
    })),
    products: productRows.map((r) => ({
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
      accentType: String(r.accent_type) as 'purple' | 'blue' | 'gradient',
      experience: safeJsonParse<Record<string, unknown>>(r.experience_json, {}),
      isFeatured: Boolean(Number(r.is_featured)),
      status: String(r.status),
      displayOrder: Number(r.display_order),
    })),
    services: serviceRows.map((r) => ({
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
    })),
    researchProjects: rndRows.map((r) => ({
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
    })),
    teamMembers: teamRows.map((r) => ({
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
    })),
    eventsSessions: eventRows.map((r) => ({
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
    })),
    visualElements: visualRows
      .map((r) => ({
        id: Number(r.id),
        pageSlug: String(r.page_slug),
        elementId: String(r.element_id),
        elementType: String(r.element_type),
        label: String(r.label || ''),
        data: safeJsonParse<VisualElementPayload>(isPreview ? r.draft_json : r.published_json, {}),
        status: String(r.status),
      }))
      .filter((v) => Object.keys(v.data || {}).length > 0),
    globalDesign,
  });
});

publicCmsRouter.get('/sitemap.xml', (req: Request, res: Response) => {
  promoteScheduledPages();
  const baseUrl = `${req.protocol}://${req.get('host') || 'www.mindlyftai.com'}`;

  const pages = db
    .prepare(
      `SELECT p.slug, p.updated_at, COALESCE(s.robots_index, 'index') AS robots_index
       FROM website_pages p
       LEFT JOIN seo_metadata s ON s.page_id = p.id
       WHERE p.is_deleted = 0 AND p.status = 'published'`
    )
    .all() as Array<{ slug: string; updated_at: string; robots_index: string }>;

  const products = db
    .prepare("SELECT slug, updated_at FROM products WHERE status = 'published'")
    .all() as Array<{ slug: string; updated_at: string }>;

  const departments = db
    .prepare(
      "SELECT slug, updated_at FROM research_projects WHERE status = 'published' AND category = 'department'"
    )
    .all() as Array<{ slug: string; updated_at: string }>;

  const cases = db
    .prepare("SELECT slug, updated_at FROM portfolio_projects WHERE status = 'published'")
    .all() as Array<{ slug: string; updated_at: string }>;

  const urls: Array<{ loc: string; lastmod: string }> = [];

  for (const p of pages) {
    if (p.robots_index === 'noindex') continue;
    urls.push({ loc: `${baseUrl}${p.slug === '/' ? '/' : p.slug}`, lastmod: p.updated_at });
  }
  for (const pr of products) {
    urls.push({ loc: `${baseUrl}/products/${pr.slug}`, lastmod: pr.updated_at });
  }
  for (const d of departments) {
    urls.push({ loc: `${baseUrl}/departments/${d.slug}`, lastmod: d.updated_at });
  }
  for (const c of cases) {
    urls.push({ loc: `${baseUrl}/case-studies/${c.slug}`, lastmod: c.updated_at });
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</loc>
    <lastmod>${u.lastmod.split(' ')[0]}</lastmod>
  </url>`
  )
  .join('\n')}
</urlset>`;

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.send(xml);
});

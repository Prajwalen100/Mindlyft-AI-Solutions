import { DEPARTMENTS, PORTFOLIO_CLIENTS, PRODUCTS } from '../data/mindlyftData';
import type { CmsBootstrapData } from '../types/cms';

export interface SiteDetailRoute {
  slug: string;
  title: string;
  category: 'R&D Lab' | 'Product Detail' | 'Case Study' | 'Legal';
  parentPath: string;
}

/**
 * Returns all detail and utility routes across the website so both
 * Website Pages and the Visual Website Editor expose every page link.
 */
export function getAllDetailRoutes(cms: CmsBootstrapData | null): SiteDetailRoute[] {
  const labs =
    cms && cms.researchProjects.length > 0
      ? cms.researchProjects.map((r) => ({ slug: r.slug, title: r.title }))
      : DEPARTMENTS.map((d) => ({ slug: d.slug, title: d.title }));

  const products =
    cms && cms.products.length > 0
      ? cms.products.map((p) => ({ slug: p.slug, title: p.name }))
      : PRODUCTS.map((p) => ({ slug: p.slug, title: p.name }));

  const portfolio =
    cms && cms.portfolioProjects.length > 0
      ? cms.portfolioProjects.map((c) => ({ slug: c.slug, title: c.title }))
      : PORTFOLIO_CLIENTS.map((c) => ({ slug: c.slug, title: c.name }));

  const routes: SiteDetailRoute[] = [
    ...labs.map((l) => ({
      slug: `/departments/${l.slug}`,
      title: `${l.title} (R&D Lab)`,
      category: 'R&D Lab' as const,
      parentPath: '/rd',
    })),
    ...products.map((p) => ({
      slug: `/products/${p.slug}`,
      title: `${p.title} (Product)`,
      category: 'Product Detail' as const,
      parentPath: '/products',
    })),
    ...portfolio.map((c) => ({
      slug: `/case-studies/${c.slug}`,
      title: `${c.title} (Case Study)`,
      category: 'Case Study' as const,
      parentPath: '/portfolio',
    })),
    { slug: '/privacy', title: 'Privacy Policy', category: 'Legal', parentPath: '/' },
    { slug: '/terms', title: 'Terms of Service', category: 'Legal', parentPath: '/' },
    { slug: '/cookies', title: 'Cookie Policy', category: 'Legal', parentPath: '/' },
  ];

  return routes.filter((item, idx, arr) => arr.findIndex((x) => x.slug === item.slug) === idx);
}

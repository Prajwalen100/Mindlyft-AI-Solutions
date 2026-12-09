import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { CmsBootstrapData, CmsPage, CmsSection } from '../types/cms';

interface CmsContextValue {
  cms: CmsBootstrapData | null;
  loading: boolean;
  previewMode: boolean;
  refreshCms: () => Promise<void>;
  getPageBySlug: (slug: string) => CmsPage | undefined;
  getSection: (page: CmsPage | undefined, key: string) => CmsSection | undefined;
  applyPageSeo: (route: string, page?: CmsPage) => void;
}

const CmsContext = createContext<CmsContextValue | null>(null);

/** Content lists the admin panel can preview live, before saving. */
const PREVIEWABLE_COLLECTIONS = [
  'services',
  'products',
  'portfolioProjects',
  'researchProjects',
  'teamMembers',
  'eventsSessions',
] as const;
type PreviewCollection = (typeof PREVIEWABLE_COLLECTIONS)[number];
type PreviewOverrides = Partial<Record<PreviewCollection, Record<string, unknown>>>;

/**
 * Scrolls the preview to the text being edited (if it is off-screen) and briefly
 * outlines it, so the admin sees exactly where their change shows up.
 */
let lastFocused: HTMLElement | null = null;
function focusPreviewText(text: string): void {
  const wanted = text.trim().toLowerCase();
  if (wanted.length < 2) return;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let target: HTMLElement | null = null;
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const value = (node.nodeValue || '').trim().toLowerCase();
    if (!value || !value.includes(wanted)) continue;
    const el = node.parentElement;
    if (!el || el.closest('[data-cms-editor-ui]')) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) continue;
    target = el;
    if (value === wanted) break;
  }
  if (!target) return;
  const rect = target.getBoundingClientRect();
  if (target !== lastFocused || rect.bottom < 0 || rect.top > window.innerHeight) {
    target.scrollIntoView({ behavior: lastFocused ? 'smooth' : 'auto', block: 'center' });
  }
  if (target !== lastFocused) {
    const el = target;
    const prevOutline = el.style.outline;
    const prevOffset = el.style.outlineOffset;
    el.style.outline = '2px dashed #8B7CC7';
    el.style.outlineOffset = '4px';
    window.setTimeout(() => {
      el.style.outline = prevOutline;
      el.style.outlineOffset = prevOffset;
    }, 1600);
  }
  lastFocused = target;
}

/** A block made with "Duplicate" gets the key `<original>-copy-<number>`. */
function baseKeyOfCopy(key: string): string | null {
  const m = key.match(/^(.*)-copy-\d+$/);
  return m ? m[1] : null;
}

/**
 * Finds a page's built-in block. If the original was deleted but a copy of it
 * exists, the copy takes its place, so edits made to the copy show up on the site.
 */
export function findBuiltinSection(page: CmsPage | undefined, key: string): CmsSection | undefined {
  if (!page) return undefined;
  return (
    page.sections.find((s) => s.sectionKey === key) ??
    page.sections.find((s) => baseKeyOfCopy(s.sectionKey) === key)
  );
}

/** True when a block is rendered by the page's own design (so it must not also render as an extra block). */
export function isBuiltinSection(page: CmsPage | undefined, sec: CmsSection, builtinKeys: Iterable<string>): boolean {
  const keys = new Set(builtinKeys);
  if (keys.has(sec.sectionKey)) return true;
  const base = baseKeyOfCopy(sec.sectionKey);
  return Boolean(base && keys.has(base) && findBuiltinSection(page, base)?.id === sec.id);
}

/** Id used for an item that is being created and has no database id yet. */
export const PREVIEW_NEW_ITEM_ID = -1;

function applyPreviewOverrides(base: CmsBootstrapData, overrides: PreviewOverrides): CmsBootstrapData {
  const keys = Object.keys(overrides) as PreviewCollection[];
  if (keys.length === 0) return base;
  const next = { ...base } as CmsBootstrapData;
  for (const key of keys) {
    const draft = overrides[key];
    const list = base[key] as unknown as Array<Record<string, unknown>>;
    if (!draft || !Array.isArray(list)) continue;
    const idx = list.findIndex((item) => item.id === draft.id);
    let merged: Array<Record<string, unknown>>;
    if (idx >= 0) {
      merged = list.map((item, i) => (i === idx ? { ...item, ...draft } : item));
    } else {
      // New item: start from an existing one so every field the page expects is present.
      merged = [...list, { ...(list[0] || {}), ...draft }];
    }
    merged.sort((a, b) => Number(a.displayOrder ?? 0) - Number(b.displayOrder ?? 0));
    (next as unknown as Record<string, unknown>)[key] = merged;
  }
  return next;
}

function upsertMeta(attr: 'name' | 'property', key: string, value: string): void {
  if (!value) return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', value);
}

export function CmsProvider({ children }: { children: React.ReactNode }) {
  const [baseCms, setCms] = useState<CmsBootstrapData | null>(null);
  const [loading, setLoading] = useState(true);
  const [previewOverrides, setPreviewOverrides] = useState<PreviewOverrides>({});

  const isPreviewQuery = () => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    return params.get('cmsPreview') === '1' || params.get('cmsEdit') === '1';
  };

  const refreshCms = useCallback(async () => {
    try {
      const preview = isPreviewQuery();
      const res = await fetch(preview ? '/api/cms/bootstrap?preview=1' : '/api/cms/bootstrap', {
        credentials: 'include',
        cache: 'no-store',
      });
      if (res.ok) {
        const data = (await res.json()) as CmsBootstrapData;
        setCms(data);
      }
    } catch {
      // Keep previous state on transient network error
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCms();
  }, [refreshCms]);

  // Live preview: when this site is shown inside the admin panel, the panel sends
  // the item being edited so the page updates as the admin types (nothing is saved).
  useEffect(() => {
    if (!isPreviewQuery() || window.parent === window) return;
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== window.parent) return;
      const msg = event.data as {
        type?: string;
        collection?: string;
        item?: Record<string, unknown>;
        focusText?: string;
      };
      if (!msg || typeof msg.type !== 'string') return;
      if (msg.type === 'CMS_PREVIEW_ITEM') {
        const collection = msg.collection as PreviewCollection;
        if (!PREVIEWABLE_COLLECTIONS.includes(collection) || !msg.item) return;
        setPreviewOverrides({ [collection]: msg.item });
        if (msg.focusText) window.setTimeout(() => focusPreviewText(String(msg.focusText)), 350);
      } else if (msg.type === 'CMS_PREVIEW_CLEAR') {
        setPreviewOverrides({});
      } else if (msg.type === 'CMS_PREVIEW_RELOAD') {
        setPreviewOverrides({});
        refreshCms();
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [refreshCms]);

  const cms = useMemo(
    () => (baseCms ? applyPreviewOverrides(baseCms, previewOverrides) : null),
    [baseCms, previewOverrides]
  );

  // Apply global favicon & Google Analytics if configured
  useEffect(() => {
    const gs = cms?.globalSettings;
    if (!gs) return;

    if (gs.faviconUrl) {
      let link = document.head.querySelector('link[rel="icon"]') as HTMLLinkElement | null;
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.href = gs.faviconUrl;
    }

    if (gs.analyticsId && /^G-[A-Z0-9]+$/i.test(gs.analyticsId.trim())) {
      const gaId = gs.analyticsId.trim();
      if (!document.getElementById('mindlyft-ga-script')) {
        const s = document.createElement('script');
        s.id = 'mindlyft-ga-script';
        s.async = true;
        s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
        document.head.appendChild(s);

        const inline = document.createElement('script');
        inline.id = 'mindlyft-ga-inline';
        inline.textContent = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');`;
        document.head.appendChild(inline);
      }
    }
  }, [cms?.globalSettings]);

  const getPageBySlug = useCallback(
    (slug: string): CmsPage | undefined => {
      if (!cms) return undefined;
      const normalized = slug.length > 1 && slug.endsWith('/') ? slug.slice(0, -1) : slug;
      return cms.pages.find((p) => p.slug === normalized);
    },
    [cms]
  );

  const getSection = useCallback(
    (page: CmsPage | undefined, key: string): CmsSection | undefined => findBuiltinSection(page, key),
    []
  );

  const applyPageSeo = useCallback(
    (route: string, explicitPage?: CmsPage) => {
      const page = explicitPage ?? getPageBySlug(route);
      const gs = cms?.globalSettings;
      if (route.startsWith('/admin')) {
        document.title = `Admin Console | ${gs?.siteName || 'MindLyft AI'}`;
        return;
      }
      if (!page) {
        if (gs?.siteName) {
          document.title = `${gs.siteName} | Intelligence That Inspires.`;
        }
        return;
      }

      const seo = page.seo;
      const title =
        seo?.seoTitle ||
        `${page.title}${gs?.seoDefaults?.defaultTitleSuffix || ' | MindLyft AI'}`;
      const desc =
        seo?.metaDescription ||
        page.description ||
        gs?.seoDefaults?.defaultDescription ||
        '';
      const ogImg = seo?.ogImage || page.featuredImage || gs?.seoDefaults?.defaultOgImage || '';

      document.title = title;
      upsertMeta('name', 'description', desc);
      upsertMeta('property', 'og:title', seo?.socialTitle || title);
      upsertMeta('property', 'og:description', seo?.socialDescription || desc);
      if (ogImg) upsertMeta('property', 'og:image', ogImg);
      upsertMeta('name', 'robots', seo?.robotsIndex === 'noindex' ? 'noindex, nofollow' : 'index, follow');

      if (seo?.canonicalUrl) {
        let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
        if (!link) {
          link = document.createElement('link');
          link.rel = 'canonical';
          document.head.appendChild(link);
        }
        link.href = seo.canonicalUrl;
      }
    },
    [cms?.globalSettings, getPageBySlug]
  );

  return (
    <CmsContext.Provider
      value={{
        cms,
        loading,
        previewMode: Boolean(cms?.previewMode),
        refreshCms,
        getPageBySlug,
        getSection,
        applyPageSeo,
      }}
    >
      {children}
    </CmsContext.Provider>
  );
}

export function useCms(): CmsContextValue {
  const ctx = useContext(CmsContext);
  if (!ctx) {
    throw new Error('useCms must be used inside CmsProvider');
  }
  return ctx;
}

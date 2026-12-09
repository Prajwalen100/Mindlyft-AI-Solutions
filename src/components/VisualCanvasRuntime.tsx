import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Check,
  Copy,
  Crop,
  Edit3,
  EyeOff,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Palette,
  Plus,
  Sliders,
  Strikethrough,
  Trash2,
  Underline,
  X,
} from 'lucide-react';
import { useCms } from '../context/CmsContext';
import type {
  GlobalDesignSettings,
  VisualElementPayload,
  VisualElementRecord,
  VisualNavigatorNode,
} from '../types/visual';
import { sanitizeRichHtml, sanitizeUrl } from '../utils/cmsSanitize';
import { injectVisualStylesheets } from '../utils/visualStyleEngine';

interface OriginalSnapshot {
  text: string;
  html: string;
  isButtonTextSpan?: HTMLElement | null;
  src?: string;
  alt?: string;
  href?: string;
}

const SKIP_TAGS = new Set(['SVG', 'CANVAS', 'SCRIPT', 'STYLE', 'NOSCRIPT', 'PATH', 'CIRCLE', 'LINE', 'RECT']);
const TEXT_BLOCK_TAGS = new Set(['H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'P', 'BLOCKQUOTE', 'LI', 'LABEL']);
const INLINE_FORMAT_TAGS = new Set(['SPAN', 'STRONG', 'B', 'EM', 'I', 'U', 'S', 'DEL', 'STRIKE', 'BR', 'CODE']);

function hasOnlyInlineChildren(el: HTMLElement): boolean {
  for (const child of Array.from(el.children)) {
    if (!INLINE_FORMAT_TAGS.has(child.tagName)) return false;
    if ((child as HTMLElement).hasAttribute('data-cms-id') && !(child as HTMLElement).dataset.cmsAuto) {
      return false;
    }
  }
  return true;
}

function hasExplicitCmsDescendant(el: HTMLElement): boolean {
  const marked = el.querySelector('[data-cms-id]');
  if (!marked) return false;
  return !(marked as HTMLElement).dataset.cmsAuto;
}

function hasDirectNonEmptyText(el: HTMLElement): boolean {
  for (const node of Array.from(el.childNodes)) {
    if (node.nodeType === Node.TEXT_NODE && (node.textContent || '').trim().length > 0) {
      return true;
    }
  }
  return false;
}

function classifyElement(el: HTMLElement): VisualNavigatorNode['elementType'] | null {
  if (SKIP_TAGS.has(el.tagName)) return null;
  if (el.closest('[data-cms-editor-ui="1"]')) return null;
  if (el.getAttribute('aria-hidden') === 'true') return null;

  const tag = el.tagName;
  if (tag === 'SECTION' || tag === 'HEADER' || tag === 'FOOTER') return 'section';
  if (tag === 'IMG') return 'image';
  if (tag === 'VIDEO') return 'video';
  if (tag === 'BUTTON' || tag === 'A') return 'button';

  if (TEXT_BLOCK_TAGS.has(tag)) {
    if (hasExplicitCmsDescendant(el)) {
      return null;
    }
    if (hasOnlyInlineChildren(el) || hasDirectNonEmptyText(el)) {
      return tag.startsWith('H') ? 'heading' : 'text';
    }
    return null;
  }

  // If explicitly tagged via data-cms-id in JSX
  if (el.getAttribute('data-cms-id') && !el.dataset.cmsAuto) {
    return tag.startsWith('H') ? 'heading' : 'text';
  }

  // Generic leaf text spans/divs without child elements
  if ((tag === 'SPAN' || tag === 'DIV') && el.children.length === 0) {
    const txt = (el.textContent || '').trim();
    if (txt.length > 0 && txt !== '·' && txt !== '•') {
      // Avoid duplicating parent button/a/heading already editable
      const parentEdit = el.parentElement?.closest('button, a, h1, h2, h3, h4, h5, h6, p, li, label');
      if (!parentEdit || parentEdit.hasAttribute('data-cms-id')) {
        if (!parentEdit) return 'text';
        // If parent is heading with explicit cms children or mixed children
        if (parentEdit.tagName.startsWith('H') && hasExplicitCmsDescendant(parentEdit as HTMLElement)) {
          return 'heading';
        }
        return null;
      }
      return 'text';
    }
  }

  return null;
}

function buildDeterministicPathId(el: HTMLElement, rootEl: HTMLElement, scopePrefix: string): string {
  const parts: string[] = [];
  let cur: HTMLElement | null = el;
  while (cur && cur !== rootEl) {
    if (cur.id) {
      parts.unshift(`#${cur.id}`);
      break;
    }
    const parent: HTMLElement | null = cur.parentElement;
    if (!parent) break;
    let idx = 0;
    for (const sib of Array.from(parent.children)) {
      if (sib === cur) break;
      if (sib.tagName === cur.tagName) idx++;
    }
    parts.unshift(`${cur.tagName.toLowerCase()}${idx}`);
    cur = parent;
  }
  return `${scopePrefix}:${parts.join('/')}`;
}

function getButtonTextTarget(el: HTMLElement): HTMLElement | null {
  const spans = Array.from(el.querySelectorAll('span')).filter(
    (s) => !s.closest('svg') && (s.textContent || '').trim().length > 0
  );
  if (spans.length === 1) return spans[0] as HTMLElement;
  return null;
}

/** Readable text of an element: words in separate inline pieces get a space between them. */
function readableText(el: Element): string {
  const parts: string[] = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const t = (node.nodeValue || '').trim();
    if (t) parts.push(t);
  }
  return parts.join(' ').replace(/\s+/g, ' ').trim();
}

function buildHumanLabel(el: HTMLElement, type: VisualNavigatorNode['elementType']): string {
  const explicit = el.getAttribute('aria-label') || el.getAttribute('data-cms-id');
  const rawTxt = readableText(el);
  if (type === 'image') {
    const alt = (el as HTMLImageElement).alt?.trim();
    return alt ? `Image: ${alt.slice(0, 32)}` : 'Image Asset';
  }
  if (type === 'video') return 'Video Block';
  if (type === 'section') {
    if (el.tagName === 'HEADER') return 'Header Navigation';
    if (el.tagName === 'FOOTER') return 'Site Footer';
    const heading = el.querySelector('h1, h2, h3');
    const hText = heading ? readableText(heading) : '';
    return hText ? `Section: ${hText.slice(0, 34)}` : explicit ? `Section (${explicit})` : 'Page Section';
  }
  if (type === 'button') {
    return rawTxt ? `Button: ${rawTxt.slice(0, 30)}` : 'Button / Link';
  }
  if (rawTxt) {
    const prefix = type === 'heading' ? 'Heading' : 'Text';
    return `${prefix}: ${rawTxt.slice(0, 32)}${rawTxt.length > 32 ? '…' : ''}`;
  }
  return explicit || 'Element';
}

// Text that carries formatting tags is always treated as formatted text, so it is
// never printed on the page as raw code, even if it was saved without the rich-text flag.
const FORMATTING_TAG_RE = /<\/?(span|em|strong|b|i|u|s|br|a|p|div|ul|ol|li)\b[^>]*>/i;
function isFormattedText(data?: { text?: string; isRichHtml?: boolean } | null): boolean {
  if (!data || typeof data.text !== 'string') return false;
  return Boolean(data.isRichHtml) || FORMATTING_TAG_RE.test(data.text);
}

export function VisualCanvasRuntime({
  route,
  isVisualEditMode,
  onNavigate,
}: {
  route: string;
  isVisualEditMode: boolean;
  onNavigate: (path: string) => void;
}) {
  const { cms, refreshCms } = useCms();
  const pendingFocusSectionRef = useRef<string | null>(null);

  // Live synced state when inside visual editor iframe (instantaneous before network roundtrip)
  const [liveElements, setLiveElements] = useState<VisualElementRecord[] | null>(null);
  const [liveGlobalDesign, setLiveGlobalDesign] = useState<GlobalDesignSettings | null>(null);
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'tablet' | 'mobile' | undefined>(
    undefined
  );

  // Interactive selection & inline editing state (only in visual edit mode)
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedMeta, setSelectedMeta] = useState<{
    elementId: string;
    pageSlug: string;
    elementType: VisualNavigatorNode['elementType'];
    label: string;
    rect: { top: number; left: number; width: number; height: number };
  } | null>(null);
  const [hoverRect, setHoverRect] = useState<{
    top: number;
    left: number;
    width: number;
    height: number;
    label: string;
  } | null>(null);
  const [inlineEditId, setInlineEditId] = useState<string | null>(null);
  const [inlineOriginalHtml, setInlineOriginalHtml] = useState<string>('');

  const originalsRef = useRef<WeakMap<HTMLElement, OriginalSnapshot>>(new WeakMap());
  // Elements whose text currently shows an admin edit, so it can be put back on undo.
  const textOverriddenRef = useRef<WeakSet<HTMLElement>>(new WeakSet());
  const isMutatingDomRef = useRef(false);
  const elementRegistryRef = useRef<
    Map<
      string,
      {
        el: HTMLElement;
        pageSlug: string;
        elementType: VisualNavigatorNode['elementType'];
        label: string;
      }
    >
  >(new Map());

  const activeElements: VisualElementRecord[] = (() => {
    const source = liveElements ?? cms?.visualElements ?? [];
    const normalizedRoute = route.length > 1 && route.endsWith('/') ? route.slice(0, -1) : route || '/';
    return source.filter((v) => v.pageSlug === normalizedRoute || v.pageSlug === '__global__');
  })();

  const activeGlobalDesign = liveGlobalDesign ?? cms?.globalDesign ?? null;

  // 1. Inject dynamic Global Design & Per-element CSS into <head>
  useEffect(() => {
    injectVisualStylesheets(activeElements, activeGlobalDesign, previewViewport);
  }, [activeElements, activeGlobalDesign, previewViewport]);

  // When the admin sets where a button goes, that link wins over the button's own
  // built-in click action (for example opening the contact form), on the live site.
  useEffect(() => {
    if (isVisualEditMode) return;
    const links = new Map<string, { href: string; newTab: boolean }>();
    for (const item of activeElements) {
      const href = typeof item.data?.href === 'string' ? sanitizeUrl(item.data.href) : '';
      if (href) links.set(item.elementId, { href, newTab: Boolean(item.data?.openInNewTab) });
    }
    if (links.size === 0) return;
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const el = (e.target as HTMLElement | null)?.closest?.('[data-cms-id]') as HTMLElement | null;
      const link = el ? links.get(el.getAttribute('data-cms-id') || '') : undefined;
      if (!link) return;
      e.preventDefault();
      e.stopPropagation();
      const isInternal = link.href.startsWith('/') && !link.href.startsWith('//');
      if (link.newTab) window.open(link.href, '_blank', 'noopener,noreferrer');
      else if (isInternal) onNavigate(link.href);
      else window.location.assign(link.href);
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [activeElements, isVisualEditMode, onNavigate]);

  // 2. Scan DOM, assign persistent data-cms-id, clone extra items, apply text/src/href overrides, emit Navigator tree
  const syncDomAndOverrides = useCallback(() => {
    if (typeof document === 'undefined') return;
    isMutatingDomRef.current = true;
    try {
      const normalizedRoute = route.length > 1 && route.endsWith('/') ? route.slice(0, -1) : route || '/';
      const overrideMap = new Map<string, VisualElementRecord>();
      for (const item of activeElements) {
        overrideMap.set(item.elementId, item);
      }

      const registry = new Map<
        string,
        {
          el: HTMLElement;
          pageSlug: string;
          elementType: VisualNavigatorNode['elementType'];
          label: string;
        }
      >();
      const navNodes: VisualNavigatorNode[] = [];
      const seenIds = new Set<string>();

      const processScope = (scopeRoot: HTMLElement | null, defaultSlug: string, prefix: string) => {
        if (!scopeRoot) return;
        const candidates = [scopeRoot, ...Array.from(scopeRoot.querySelectorAll('*'))] as HTMLElement[];

        for (const el of candidates) {
          if (el.closest('[data-cms-editor-ui="1"]')) continue;
          const elType = classifyElement(el);
          if (!elType) continue;

          let cmsId = el.getAttribute('data-cms-id');
          if (!cmsId) {
            cmsId = buildDeterministicPathId(el, scopeRoot, prefix);
            let uniqueId = cmsId;
            let n = 1;
            while (seenIds.has(uniqueId)) {
              uniqueId = `${cmsId}_${n++}`;
            }
            cmsId = uniqueId;
            el.setAttribute('data-cms-id', cmsId);
            el.dataset.cmsAuto = '1';
          } else if (seenIds.has(cmsId) && !el.dataset.cmsClone) {
            // Avoid collisions on dynamically repeated DOM if manual ID appeared twice
            let n = 1;
            while (seenIds.has(`${cmsId}_${n}`)) n++;
            cmsId = `${cmsId}_${n}`;
            el.setAttribute('data-cms-id', cmsId);
          }

          seenIds.add(cmsId);
          const itemSlug =
            prefix === 'hdr' || prefix === 'ftr' ? '__global__' : normalizedRoute;
          el.dataset.cmsSlug = itemSlug;
          el.dataset.cmsType = elType;

          // Save original snapshot once
          if (!originalsRef.current.has(el)) {
            const btnSpan = elType === 'button' ? getButtonTextTarget(el) : null;
            originalsRef.current.set(el, {
              text: btnSpan ? btnSpan.textContent || '' : el.textContent || '',
              html: btnSpan ? btnSpan.innerHTML : el.innerHTML,
              isButtonTextSpan: btnSpan,
              src: el.tagName === 'IMG' || el.tagName === 'VIDEO' ? el.getAttribute('src') || '' : undefined,
              alt: el.tagName === 'IMG' ? (el as HTMLImageElement).alt : undefined,
              href: el.tagName === 'A' ? el.getAttribute('href') || '' : undefined,
            });
          }

          const orig = originalsRef.current.get(el)!;
          const override = overrideMap.get(cmsId);
          const payload = override?.data;

          // Apply content override (skip if admin is currently inline-typing this exact element)
          if (inlineEditId !== cmsId) {
            if (payload && typeof payload.text === 'string') {
              const target = orig.isButtonTextSpan || el;
              if (isFormattedText(payload)) {
                const clean = sanitizeRichHtml(payload.text);
                if (target.innerHTML !== clean) target.innerHTML = clean;
              } else {
                if (target.textContent !== payload.text) target.textContent = payload.text;
              }
              textOverriddenRef.current.add(el);
            } else if (textOverriddenRef.current.has(el)) {
              // The edit was removed (e.g. undo): put the original text back.
              const target = orig.isButtonTextSpan || el;
              if (target.innerHTML !== orig.html) target.innerHTML = orig.html;
              textOverriddenRef.current.delete(el);
            }

      const cs = window.getComputedStyle(el);
      if (
        payload?.design &&
        typeof payload.design.orderIndex === 'number' &&
        el.parentElement &&
        window.getComputedStyle(el.parentElement).display !== 'flex' &&
        window.getComputedStyle(el.parentElement).display !== 'grid'
      ) {
        el.parentElement.style.display = 'flex';
        el.parentElement.style.flexDirection = 'column';
      }
      if (cs && cs.order !== '0' && el.parentElement && el.tagName === 'SECTION') {
        const pCs = window.getComputedStyle(el.parentElement);
        if (pCs.display === 'block') {
          el.parentElement.style.display = 'flex';
          el.parentElement.style.flexDirection = 'column';
        }
      }

      if (payload && typeof payload.src === 'string' && payload.src) {
              const cleanSrc = sanitizeUrl(payload.src);
              if (cleanSrc && el.getAttribute('src') !== cleanSrc) {
                el.setAttribute('src', cleanSrc);
              }
            }
            if (payload && typeof payload.alt === 'string' && el.tagName === 'IMG') {
              if ((el as HTMLImageElement).alt !== payload.alt) {
                (el as HTMLImageElement).alt = payload.alt;
              }
            }
            if (payload && typeof payload.href === 'string' && el.tagName === 'A') {
              const cleanHref = sanitizeUrl(payload.href);
              if (cleanHref && el.getAttribute('href') !== cleanHref) {
                el.setAttribute('href', cleanHref);
              }
              if (payload.openInNewTab) {
                el.setAttribute('target', '_blank');
                el.setAttribute('rel', 'noopener noreferrer');
              }
            }
          }

          const humanLabel = override?.label || buildHumanLabel(el, elType);
          registry.set(cmsId, {
            el,
            pageSlug: itemSlug,
            elementType: elType,
            label: humanLabel,
          });

          if (isVisualEditMode) {
            const parentSectionEl = el.parentElement?.closest('[data-cms-type="section"]') as HTMLElement | null;
            const parentCmsId = parentSectionEl ? parentSectionEl.getAttribute('data-cms-id') : null;
            const rawPreview = (el.textContent || '').replace(/\s+/g, ' ').trim();
            navNodes.push({
              elementId: cmsId,
              parentId: parentCmsId && parentCmsId !== cmsId ? parentCmsId : null,
              pageSlug: itemSlug,
              tag: el.tagName.toLowerCase(),
              elementType: elType,
              label: humanLabel,
              previewText: rawPreview.slice(0, 60),
              hidden: Boolean(payload?.design?.hidden || payload?.deleted),
              depth: parentCmsId && parentCmsId !== cmsId ? 1 : 0,
            });
          }
        }
      };

      // Insert cloned elements created via Duplicate in Editor
      for (const item of activeElements) {
        const d = item.data;
        if (!d?.cloneOf || !d.afterElementId || d.deleted) continue;
        if (document.querySelector(`[data-cms-id="${CSS.escape(item.elementId)}"]`)) continue;
        const sourceNode = document.querySelector(
          `[data-cms-id="${CSS.escape(d.afterElementId)}"]`
        ) as HTMLElement | null;
        if (sourceNode && sourceNode.parentElement) {
          const clone = sourceNode.cloneNode(true) as HTMLElement;
          clone.setAttribute('data-cms-id', item.elementId);
          clone.dataset.cmsClone = '1';
          delete clone.dataset.cmsAuto;
          // Clear cloned nested IDs so they re-resolve deterministically under clone scope
          clone.querySelectorAll('[data-cms-id]').forEach((sub) => sub.removeAttribute('data-cms-id'));
          sourceNode.insertAdjacentElement('afterend', clone);
        }
      }

      const headerEl = document.querySelector('header') as HTMLElement | null;
      const mainEl = document.querySelector('main') as HTMLElement | null;
      const footerEl = document.querySelector('footer') as HTMLElement | null;

      processScope(headerEl, '__global__', 'hdr');
      processScope(mainEl, normalizedRoute, `pg_${normalizedRoute.replace(/[^a-z0-9]/gi, '_')}`);
      processScope(footerEl, '__global__', 'ftr');

      elementRegistryRef.current = registry;

      if (isVisualEditMode && window.parent !== window) {
        window.parent.postMessage(
          { type: 'CMS_NAV_TREE', route: normalizedRoute, tree: navNodes },
          window.location.origin
        );
      }
    } finally {
      window.setTimeout(() => {
        isMutatingDomRef.current = false;
      }, 20);
    }
  }, [activeElements, route, isVisualEditMode, inlineEditId]);

  useEffect(() => {
    const timer = window.setTimeout(syncDomAndOverrides, 60);
    const timer2 = window.setTimeout(syncDomAndOverrides, 450);

    const rootEl = document.getElementById('root');
    const observer =
      rootEl && typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => {
            if (!isMutatingDomRef.current && !inlineEditId) {
              syncDomAndOverrides();
            }
          })
        : null;

    if (observer && rootEl) {
      observer.observe(rootEl, { childList: true, subtree: true });
    }

    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(timer2);
      observer?.disconnect();
    };
  }, [syncDomAndOverrides, route, inlineEditId]);

  // Helper to update selected bounding box
  const refreshSelectedRect = useCallback(
    (id: string | null) => {
      if (!id) {
        setSelectedMeta(null);
        return;
      }
      const entry = elementRegistryRef.current.get(id);
      if (!entry) return;
      const r = entry.el.getBoundingClientRect();
      setSelectedMeta({
        elementId: id,
        pageSlug: entry.pageSlug,
        elementType: entry.elementType,
        label: entry.label,
        rect: { top: r.top, left: r.left, width: r.width, height: r.height },
      });
    },
    []
  );

  // Notify parent of selected element + computed CSS snapshot
  const selectAndReportElement = useCallback(
    (id: string) => {
      const entry = elementRegistryRef.current.get(id);
      if (!entry) return;
      setSelectedId(id);
      refreshSelectedRect(id);

      const cs = window.getComputedStyle(entry.el);
      const existing = activeElements.find((a) => a.elementId === id);
      const orig = originalsRef.current.get(entry.el);
      const targetTextEl = orig?.isButtonTextSpan || entry.el;

      if (window.parent !== window) {
        window.parent.postMessage(
          {
            type: 'CMS_SELECT_ELEMENT',
            element: {
              elementId: id,
              pageSlug: entry.pageSlug,
              elementType: entry.elementType,
              label: existing?.label || entry.label,
              currentText: existing?.data?.text ?? targetTextEl.textContent ?? '',
              currentHtml: isFormattedText(existing?.data)
                ? existing!.data!.text
                : targetTextEl.innerHTML,
              isRichHtml: isFormattedText(existing?.data),
              currentSrc:
                existing?.data?.src ??
                (entry.el.tagName === 'IMG' || entry.el.tagName === 'VIDEO'
                  ? entry.el.getAttribute('src') || ''
                  : ''),
              currentAlt:
                existing?.data?.alt ??
                (entry.el.tagName === 'IMG' ? (entry.el as HTMLImageElement).alt : ''),
              currentHref:
                existing?.data?.href ??
                (entry.el.tagName === 'A' ? entry.el.getAttribute('href') || '' : ''),
              openInNewTab: Boolean(existing?.data?.openInNewTab),
              data: existing?.data || {},
              computed: {
                fontFamily: cs.fontFamily.replace(/['"]/g, '').split(',')[0].trim(),
                fontSize: cs.fontSize,
                fontWeight: cs.fontWeight,
                fontStyle: cs.fontStyle,
                color: cs.color,
                textAlign: cs.textAlign,
                lineHeight: cs.lineHeight,
                backgroundColor: cs.backgroundColor,
                borderRadius: cs.borderRadius,
              },
            },
          },
          window.location.origin
        );
      }
    },
    [activeElements, refreshSelectedRect]
  );

  // Handle commands from Parent Visual Editor (live patches, navigator select, inline focus, route switch)
  useEffect(() => {
    if (!isVisualEditMode) return;

    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const msg = event.data as Record<string, unknown>;
      if (!msg || typeof msg.type !== 'string') return;

      if (msg.type === 'CMS_SYNC_STATE') {
        if (Array.isArray(msg.elements)) {
          setLiveElements(msg.elements as VisualElementRecord[]);
        }
        if (msg.globalDesign && typeof msg.globalDesign === 'object') {
          setLiveGlobalDesign(msg.globalDesign as GlobalDesignSettings);
        }
        if (msg.viewport === 'desktop' || msg.viewport === 'tablet' || msg.viewport === 'mobile') {
          setPreviewViewport(msg.viewport);
        }
      } else if (msg.type === 'CMS_FOCUS_ELEMENT' && typeof msg.elementId === 'string') {
        const entry = elementRegistryRef.current.get(msg.elementId);
        if (entry) {
          entry.el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          window.setTimeout(() => selectAndReportElement(msg.elementId as string), 220);
        }
      } else if (msg.type === 'CMS_NAVIGATE_TO' && typeof msg.path === 'string') {
        setSelectedId(null);
        setSelectedMeta(null);
        setInlineEditId(null);
        onNavigate(msg.path);
      } else if (msg.type === 'CMS_REFRESH_DATA') {
        const focusKey = typeof msg.focusSectionKey === 'string' ? msg.focusSectionKey : '';
        if (focusKey) pendingFocusSectionRef.current = focusKey;
        refreshCms().then(() => {
          window.setTimeout(() => {
            syncDomAndOverrides();
            if (pendingFocusSectionRef.current) {
              const targetEl = document.getElementById(pendingFocusSectionRef.current);
              if (targetEl) {
                pendingFocusSectionRef.current = null;
                targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
                const cid = targetEl.getAttribute('data-cms-id');
                if (cid) {
                  window.setTimeout(() => selectAndReportElement(cid), 260);
                }
              }
            }
          }, 200);
        });
      } else if (msg.type === 'CMS_REVERT_ELEMENT' && typeof msg.elementId === 'string') {
        const entry = elementRegistryRef.current.get(msg.elementId);
        if (entry) {
          const orig = originalsRef.current.get(entry.el);
          if (orig) {
            const target = orig.isButtonTextSpan || entry.el;
            target.innerHTML = orig.html;
            if (orig.src !== undefined) entry.el.setAttribute('src', orig.src);
            if (orig.href !== undefined) entry.el.setAttribute('href', orig.href);
          }
        }
      }
    };

    window.addEventListener('message', onMessage);
    window.addEventListener('scroll', () => refreshSelectedRect(selectedId), { passive: true });
    window.addEventListener('resize', () => refreshSelectedRect(selectedId));

    return () => {
      window.removeEventListener('message', onMessage);
    };
  }, [isVisualEditMode, onNavigate, refreshCms, refreshSelectedRect, selectAndReportElement, selectedId, syncDomAndOverrides]);

  // Intercept hover & clicks on page elements when in ?cmsEdit=1 mode
  useEffect(() => {
    if (!isVisualEditMode) return;

    const findCmsElFrom = (target: EventTarget | Element | null): HTMLElement | null => {
      if (!(target instanceof HTMLElement)) return null;
      if (target.closest('[data-cms-editor-ui="1"]')) return null;
      return target.closest('[data-cms-id]') as HTMLElement | null;
    };

    // Decorative layers (big background words, glows) often sit on top of text and
    // would otherwise make a click select the whole page block. Prefer any editable
    // text, button or image under the pointer over a whole section.
    const findTargetCmsEl = (e: MouseEvent): HTMLElement | null => {
      const direct = findCmsElFrom(e.target);
      if (direct && direct.getAttribute('data-cms-type') !== 'section') return direct;
      for (const node of document.elementsFromPoint(e.clientX, e.clientY)) {
        const candidate = findCmsElFrom(node);
        if (candidate && candidate.getAttribute('data-cms-type') !== 'section') return candidate;
      }
      // Text marked "pointer-events: none" is invisible to hit-testing, so fall back to
      // the smallest editable item whose box contains the pointer.
      let best: HTMLElement | null = null;
      let bestArea = Infinity;
      elementRegistryRef.current.forEach((entry) => {
        if (entry.elementType === 'section' || !entry.el.isConnected) return;
        const r = entry.el.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
        const area = r.width * r.height;
        if (area > 0 && area < bestArea) {
          best = entry.el;
          bestArea = area;
        }
      });
      return best || direct;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (inlineEditId) {
        setHoverRect(null);
        return;
      }
      const el = findTargetCmsEl(e);
      if (!el) {
        setHoverRect(null);
        return;
      }
      const id = el.getAttribute('data-cms-id');
      if (!id || id === selectedId) {
        setHoverRect(null);
        return;
      }
      const r = el.getBoundingClientRect();
      const entry = elementRegistryRef.current.get(id);
      setHoverRect({
        top: r.top,
        left: r.left,
        width: r.width,
        height: r.height,
        label: entry?.label || el.tagName.toLowerCase(),
      });
    };

    // Where the mouse button went down. A click that starts on the editing toolbar, or
    // inside the text being edited (for example while selecting words), must never end
    // editing, even if the toolbar or text shifts before the button is released.
    let pressStartedInside = false;
    const onMouseDown = (e: MouseEvent) => {
      const t = e.target instanceof Element ? e.target : null;
      const editingEl = inlineEditId ? elementRegistryRef.current.get(inlineEditId)?.el : null;
      pressStartedInside = Boolean(
        t && (t.closest('[data-cms-editor-ui="1"]') || (editingEl && editingEl.contains(t)))
      );
    };

    const onClick = (e: MouseEvent) => {
      if (e.target instanceof Element && e.target.closest('[data-cms-editor-ui="1"]')) {
        pressStartedInside = false;
        return;
      }
      if (pressStartedInside) {
        pressStartedInside = false;
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      const el = findTargetCmsEl(e);
      if (!el) return;

      const id = el.getAttribute('data-cms-id');
      if (!id) return;

      // Always intercept default navigation/button submit inside Visual Editor canvas
      e.preventDefault();
      e.stopPropagation();

      if (inlineEditId === id) {
        return; // Let user place cursor cleanly while editing
      }

      if (inlineEditId && inlineEditId !== id) {
        finishInlineEdit(true);
      }

      selectAndReportElement(id);

      // Single-click directly enters inline editing for text/heading/button elements!
      const entry = elementRegistryRef.current.get(id);
      if (
        entry &&
        (entry.elementType === 'text' ||
          entry.elementType === 'heading' ||
          entry.elementType === 'button')
      ) {
        startInlineEdit(id);
      }
    };

    document.addEventListener('mousemove', onMouseMove, true);
    document.addEventListener('mousedown', onMouseDown, true);
    document.addEventListener('click', onClick, true);
    return () => {
      document.removeEventListener('mousemove', onMouseMove, true);
      document.removeEventListener('mousedown', onMouseDown, true);
      document.removeEventListener('click', onClick, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isVisualEditMode, selectedId, inlineEditId, selectAndReportElement]);

  const startInlineEdit = (id: string) => {
    const entry = elementRegistryRef.current.get(id);
    if (!entry) return;
    const orig = originalsRef.current.get(entry.el);
    const editableTarget = orig?.isButtonTextSpan || entry.el;

    setInlineOriginalHtml(editableTarget.innerHTML);
    setInlineEditId(id);
    editableTarget.contentEditable = 'true';
    editableTarget.spellcheck = true;
    editableTarget.focus();
  };

  const emitElementPatch = useCallback(
    (id: string, patch: Partial<VisualElementPayload>, saveNow = false) => {
      const entry = elementRegistryRef.current.get(id);
      if (!entry || window.parent === window) return;
      window.parent.postMessage(
        {
          type: 'CMS_PATCH_ELEMENT',
          elementId: id,
          pageSlug: entry.pageSlug,
          elementType: entry.elementType,
          label: entry.label,
          patch,
          saveNow,
        },
        window.location.origin
      );
    },
    []
  );

  const finishInlineEdit = (commit: boolean) => {
    if (!inlineEditId) return;
    const entry = elementRegistryRef.current.get(inlineEditId);
    if (entry) {
      const orig = originalsRef.current.get(entry.el);
      const editableTarget = orig?.isButtonTextSpan || entry.el;
      editableTarget.removeAttribute('contenteditable');

      if (!commit) {
        editableTarget.innerHTML = inlineOriginalHtml;
      } else if (editableTarget.innerHTML !== inlineOriginalHtml) {
        // Only record a change when the text was actually edited.
        const rawHtml = editableTarget.innerHTML;
        const hasTags = /<(b|strong|i|em|u|s|strike|del|a|ul|ol|li|br|p|div|span)\b/i.test(rawHtml);
        const cleanText = hasTags
          ? sanitizeRichHtml(rawHtml)
          : editableTarget.textContent || '';
        emitElementPatch(
          inlineEditId,
          { text: cleanText, isRichHtml: hasTags },
          false
        );
      }
    }
    setInlineEditId(null);
    window.setTimeout(() => refreshSelectedRect(selectedId), 20);
  };

  const execRichCmd = (cmd: string, value?: string) => {
    if (!inlineEditId) return;
    document.execCommand(cmd, false, value);
    const entry = elementRegistryRef.current.get(inlineEditId);
    if (entry) {
      const orig = originalsRef.current.get(entry.el);
      const target = orig?.isButtonTextSpan || entry.el;
      const cleanHtml = sanitizeRichHtml(target.innerHTML);
      emitElementPatch(inlineEditId, { text: cleanHtml, isRichHtml: true }, false);
    }
  };

  const adjustQuickFontSize = (deltaPx: number) => {
    if (!selectedId) return;
    const entry = elementRegistryRef.current.get(selectedId);
    if (!entry) return;
    const existing = activeElements.find((a) => a.elementId === selectedId);
    const cs = window.getComputedStyle(entry.el);
    const curStr =
      existing?.data?.typography?.fontSize?.desktop || cs.fontSize || '16px';
    const num = parseFloat(curStr) || 16;
    const unit = curStr.replace(/[0-9.-]/g, '') || 'px';
    const nextVal = `${Math.max(8, Math.round((num + deltaPx) * 10) / 10)}${unit}`;
    emitElementPatch(selectedId, {
      typography: {
        ...(existing?.data?.typography || {}),
        fontSize: {
          ...(existing?.data?.typography?.fontSize || {}),
          desktop: nextVal,
        },
      },
    });
    window.setTimeout(() => refreshSelectedRect(selectedId), 30);
  };

  if (!isVisualEditMode) return null;

  const toolbarTop = selectedMeta
    ? Math.max(8, selectedMeta.rect.top > 56 ? selectedMeta.rect.top - 48 : selectedMeta.rect.top + selectedMeta.rect.height + 8)
    : 8;
  const toolbarLeft = selectedMeta
    ? Math.min(Math.max(8, selectedMeta.rect.left), Math.max(8, window.innerWidth - 460))
    : 8;

  return (
    <div data-cms-editor-ui="1" className="pointer-events-none fixed inset-0 z-[9990]">
      {/* Subtle hover outline (uncluttered, no overlapping label) */}
      {hoverRect && (
        <div
          style={{
            top: hoverRect.top,
            left: hoverRect.left,
            width: hoverRect.width,
            height: hoverRect.height,
          }}
          className="fixed border border-dashed border-ml-accent-light/65 rounded-xs pointer-events-none transition-all duration-75"
        />
      )}

      {/* Active selected outline */}
      {selectedMeta && (
        <div
          style={{
            top: selectedMeta.rect.top - 2,
            left: selectedMeta.rect.left - 2,
            width: selectedMeta.rect.width + 4,
            height: selectedMeta.rect.height + 4,
          }}
          className={`fixed border-2 ${
            inlineEditId === selectedMeta.elementId
              ? 'border-emerald-400 shadow-[0_0_0_4px_rgba(52,211,153,0.2)]'
              : 'border-ml-accent-light shadow-[0_0_0_4px_rgba(139,124,199,0.25)]'
          } rounded-sm`}
        />
      )}

      {/* Contextual Floating Mini-Toolbar */}
      {selectedMeta && (
        <div
          style={{ top: toolbarTop, left: toolbarLeft }}
          className="pointer-events-auto fixed z-[9995] flex flex-wrap items-center gap-1 rounded-xl bg-[#171133]/98 border border-ml-accent-light/60 px-2 py-1.5 text-white shadow-2xl shadow-ml-bg/80 backdrop-blur-md"
        >
          {(selectedMeta.elementType === 'text' ||
            selectedMeta.elementType === 'heading' ||
            selectedMeta.elementType === 'button') && (
            <>
              {inlineEditId === selectedMeta.elementId ? (
                <>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      execRichCmd('bold');
                    }}
                    title="Bold"
                    className="p-1.5 rounded-lg hover:bg-ml-accent cursor-pointer"
                  >
                    <Bold className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      execRichCmd('italic');
                    }}
                    title="Italic"
                    className="p-1.5 rounded-lg hover:bg-ml-accent cursor-pointer"
                  >
                    <Italic className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      execRichCmd('underline');
                    }}
                    title="Underline"
                    className="p-1.5 rounded-lg hover:bg-ml-accent cursor-pointer"
                  >
                    <Underline className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      execRichCmd('strikeThrough');
                    }}
                    title="Strikethrough"
                    className="p-1.5 rounded-lg hover:bg-ml-accent cursor-pointer"
                  >
                    <Strikethrough className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      execRichCmd('insertUnorderedList');
                    }}
                    title="Bulleted List"
                    className="p-1.5 rounded-lg hover:bg-ml-accent cursor-pointer"
                  >
                    <List className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      execRichCmd('insertOrderedList');
                    }}
                    title="Numbered List"
                    className="p-1.5 rounded-lg hover:bg-ml-accent cursor-pointer"
                  >
                    <ListOrdered className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      const url = window.prompt('Enter link URL (e.g. /portfolio or https://...)');
                      if (url) {
                        const clean = sanitizeUrl(url);
                        if (clean) execRichCmd('createLink', clean);
                      }
                    }}
                    title="Insert Link"
                    className="p-1.5 rounded-lg hover:bg-ml-accent cursor-pointer"
                  >
                    <Link2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustQuickFontSize(-2)}
                    title="Decrease Font Size"
                    className="p-1.5 rounded-lg hover:bg-ml-surface cursor-pointer"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustQuickFontSize(2)}
                    title="Increase Font Size"
                    className="p-1.5 rounded-lg hover:bg-ml-surface cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const existing = activeElements.find((a) => a.elementId === selectedMeta.elementId);
                      const order = ['left', 'center', 'right', 'justify'] as const;
                      const cur = existing?.data?.typography?.textAlign;
                      const next = order[(order.indexOf(cur as (typeof order)[number]) + 1) % order.length];
                      emitElementPatch(selectedMeta.elementId, {
                        typography: { ...(existing?.data?.typography || {}), textAlign: next },
                      });
                    }}
                    title="Cycle Alignment"
                    className="p-1.5 rounded-lg hover:bg-ml-surface cursor-pointer"
                  >
                    <AlignCenter className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-px h-4 bg-ml-line mx-0.5" />
                  <button
                    type="button"
                    onClick={() => finishInlineEdit(true)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-[11px] font-semibold cursor-pointer"
                  >
                    <Check className="w-3 h-3" /> Save
                  </button>
                  <button
                    type="button"
                    onClick={() => finishInlineEdit(false)}
                    className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-semibold cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => startInlineEdit(selectedMeta.elementId)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-ml-accent hover:bg-ml-accent-light text-[11px] font-semibold cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" /> Edit Text
                  </button>
                  <select
                    aria-label="Quick Font Family"
                    value={
                      activeElements.find((a) => a.elementId === selectedMeta.elementId)?.data?.typography
                        ?.fontFamily || ''
                    }
                    onChange={(e) => {
                      const existing = activeElements.find((a) => a.elementId === selectedMeta.elementId);
                      emitElementPatch(selectedMeta.elementId, {
                        typography: {
                          ...(existing?.data?.typography || {}),
                          fontFamily: e.target.value || undefined,
                        },
                      });
                    }}
                    className="px-1.5 py-1 rounded-lg bg-ml-bg border border-ml-line text-[11px] text-ml-highlight max-w-[104px] cursor-pointer"
                  >
                    <option value="">Font</option>
                    {['Inter', 'Poppins', 'Roboto', 'Montserrat', 'Open Sans', 'Lato', 'Nunito', 'Playfair Display', 'Space Grotesk', 'DM Sans'].map((fn) => (
                      <option key={fn} value={fn}>{fn}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => adjustQuickFontSize(-2)}
                    title="Decrease Font Size"
                    className="p-1.5 rounded-lg hover:bg-ml-surface cursor-pointer"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustQuickFontSize(2)}
                    title="Increase Font Size"
                    className="p-1.5 rounded-lg hover:bg-ml-surface cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                  <input
                    type="color"
                    aria-label="Quick Text Color"
                    title="Text Color"
                    value={
                      (() => {
                        const c = activeElements.find((a) => a.elementId === selectedMeta.elementId)?.data?.typography?.color;
                        return c && c.startsWith('#') && c.length === 7 ? c : '#FFFFFF';
                      })()
                    }
                    onChange={(e) => {
                      const existing = activeElements.find((a) => a.elementId === selectedMeta.elementId);
                      emitElementPatch(selectedMeta.elementId, {
                        typography: {
                          ...(existing?.data?.typography || {}),
                          color: e.target.value.toUpperCase(),
                          gradientText: undefined,
                        },
                      });
                    }}
                    className="w-6 h-6 rounded bg-transparent border border-ml-line cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const existing = activeElements.find((a) => a.elementId === selectedMeta.elementId);
                      const cur = existing?.data?.typography?.textAlign || 'left';
                      const next = cur === 'left' ? 'center' : cur === 'center' ? 'right' : 'left';
                      emitElementPatch(selectedMeta.elementId, {
                        typography: { ...(existing?.data?.typography || {}), textAlign: next },
                      });
                    }}
                    title="Text Alignment"
                    className="p-1.5 rounded-lg hover:bg-ml-surface text-ml-highlight cursor-pointer"
                  >
                    {activeElements.find((a) => a.elementId === selectedMeta.elementId)?.data?.typography?.textAlign === 'center' ? (
                      <AlignCenter className="w-3.5 h-3.5" />
                    ) : activeElements.find((a) => a.elementId === selectedMeta.elementId)?.data?.typography?.textAlign === 'right' ? (
                      <AlignRight className="w-3.5 h-3.5" />
                    ) : (
                      <AlignLeft className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      window.parent.postMessage(
                        { type: 'CMS_OPEN_TAB', tab: 'typography' },
                        window.location.origin
                      )
                    }
                    title="More Typography Settings"
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-ml-surface text-[11px] font-semibold text-ml-highlight cursor-pointer"
                  >
                    <Palette className="w-3.5 h-3.5" /> More
                  </button>
                </>
              )}
            </>
          )}

          {(selectedMeta.elementType === 'image' || selectedMeta.elementType === 'video') && (
            <>
              <button
                type="button"
                onClick={() =>
                  window.parent.postMessage(
                    { type: 'CMS_OPEN_TAB', tab: 'media' },
                    window.location.origin
                  )
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-ml-accent hover:bg-ml-accent-light text-[11px] font-semibold cursor-pointer"
              >
                <ImageIcon className="w-3.5 h-3.5" /> Replace Media
              </button>
              <button
                type="button"
                onClick={() =>
                  window.parent.postMessage(
                    { type: 'CMS_OPEN_TAB', tab: 'media' },
                    window.location.origin
                  )
                }
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-ml-surface text-[11px] font-semibold text-ml-highlight cursor-pointer"
              >
                <Crop className="w-3.5 h-3.5" /> Crop / Size
              </button>
            </>
          )}

          {selectedMeta.elementType === 'section' && (
            <button
              type="button"
              onClick={() =>
                window.parent.postMessage(
                  { type: 'CMS_OPEN_TAB', tab: 'design' },
                  window.location.origin
                )
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-ml-accent hover:bg-ml-accent-light text-[11px] font-semibold cursor-pointer"
            >
              <Sliders className="w-3.5 h-3.5" /> Background &amp; Spacing
            </button>
          )}

          <span className="w-px h-4 bg-ml-line mx-0.5" />
          <button
            type="button"
            onClick={() =>
              window.parent.postMessage(
                { type: 'CMS_ACTION_DUPLICATE', elementId: selectedMeta.elementId },
                window.location.origin
              )
            }
            title="Duplicate"
            className="p-1.5 rounded-lg hover:bg-ml-surface text-ml-highlight cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() =>
              window.parent.postMessage(
                { type: 'CMS_ACTION_HIDE', elementId: selectedMeta.elementId },
                window.location.origin
              )
            }
            title="Hide"
            className="p-1.5 rounded-lg hover:bg-ml-surface text-ml-highlight cursor-pointer"
          >
            <EyeOff className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() =>
              window.parent.postMessage(
                { type: 'CMS_ACTION_DELETE', elementId: selectedMeta.elementId },
                window.location.origin
              )
            }
            title="Delete"
            className="p-1.5 rounded-lg hover:bg-rose-500/25 text-rose-300 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

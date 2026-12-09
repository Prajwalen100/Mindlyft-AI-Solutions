import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ExternalLink, Eye, Monitor, RefreshCw, Smartphone, X } from 'lucide-react';

/** Which list of website content an edited item belongs to (matches the site's data names). */
export type PreviewCollection =
  | 'services'
  | 'products'
  | 'portfolioProjects'
  | 'researchProjects'
  | 'teamMembers'
  | 'eventsSessions';

const DESKTOP_WIDTH = 1280;
const MOBILE_WIDTH = 390;

/**
 * Shows a website page in a scaled-down frame and pushes the item being edited
 * into it, so the page updates while the admin types. Nothing is saved by this.
 */
export function LivePreviewPane({
  path,
  collection,
  item,
  note,
}: {
  path: string;
  collection: PreviewCollection;
  item: Record<string, unknown> | null;
  note?: string;
}) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [box, setBox] = useState({ width: 800, height: 600 });
  const [loaded, setLoaded] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const measure = () => setBox({ width: el.clientWidth, height: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const send = useCallback(() => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    // The title/name lets the preview scroll to where this item appears on the page.
    const focusText = item ? String(item.title || item.name || '').trim() : '';
    win.postMessage(
      item ? { type: 'CMS_PREVIEW_ITEM', collection, item, focusText } : { type: 'CMS_PREVIEW_CLEAR' },
      window.location.origin
    );
  }, [collection, item]);

  // Send the latest edits shortly after typing pauses, so the page doesn't re-render on every key.
  const itemKey = JSON.stringify(item);
  useEffect(() => {
    if (!loaded) return;
    const t = window.setTimeout(send, 180);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemKey, loaded]);

  const frameWidth = device === 'desktop' ? DESKTOP_WIDTH : MOBILE_WIDTH;
  const available = Math.max(box.width - 32, 200);
  const scale = Math.min(1, available / frameWidth);
  const frameHeight = Math.max((box.height - 32) / scale, 400);
  const src = `${path}${path.includes('?') ? '&' : '?'}cmsPreview=1`;

  return (
    <div className="h-full flex flex-col bg-[#EDE9F7]">
      <div className="h-12 px-4 bg-white border-b border-[#E2DCF3] flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className="relative flex w-2.5 h-2.5 shrink-0">
            <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60 animate-ping" />
            <span className="relative inline-flex w-2.5 h-2.5 rounded-full bg-emerald-500" />
          </span>
          <span className="text-sm font-bold text-[#171133]">Live preview</span>
          <span className="hidden xl:inline text-xs text-[#625985] truncate">
            {note || 'Updates as you type. Visitors see it only after you save.'}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="inline-flex items-center rounded-lg bg-[#F5F3FB] border border-[#DCD5F0] p-0.5">
            {(
              [
                { id: 'desktop', icon: Monitor, label: 'Computer' },
                { id: 'mobile', icon: Smartphone, label: 'Phone' },
              ] as const
            ).map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDevice(d.id)}
                title={`See it on a ${d.label.toLowerCase()}`}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                  device === d.id ? 'bg-[#5A3B8C] text-white' : 'text-[#625985] hover:text-[#171133]'
                }`}
              >
                <d.icon className="w-3.5 h-3.5" />
                <span className="hidden 2xl:inline">{d.label}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              setLoaded(false);
              setReloadKey((k) => k + 1);
            }}
            title="Reload preview"
            className="p-1.5 rounded-lg text-[#625985] hover:text-[#171133] hover:bg-[#F2EEF9] cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => window.open(src, '_blank', 'noopener,noreferrer')}
            title="Open this page in a new tab (shows saved changes only)"
            className="p-1.5 rounded-lg text-[#625985] hover:text-[#171133] hover:bg-[#F2EEF9] cursor-pointer"
          >
            <ExternalLink className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div ref={boxRef} className="flex-1 min-h-0 overflow-hidden p-4 flex justify-center">
        <div
          className="relative rounded-xl overflow-hidden shadow-xl shadow-[#5A3B8C]/10 border border-[#DCD5F0] bg-white shrink-0"
          style={{ width: frameWidth * scale, height: frameHeight * scale }}
        >
          <iframe
            key={`${src}-${reloadKey}`}
            ref={iframeRef}
            title="Live preview of your website"
            src={src}
            onLoad={() => setLoaded(true)}
            style={{
              width: frameWidth,
              height: frameHeight,
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
            }}
            className="border-0 bg-white"
          />
          {!loaded && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/80 text-sm text-[#625985]">
              Loading preview...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Full-screen editor: the form on the left, the live website preview on the right.
 * Replaces small pop-up forms so admins can see the result of every change.
 */
export function EditWithPreview({
  open,
  title,
  subtitle,
  onClose,
  previewPath,
  previewNote,
  collection,
  previewItem,
  children,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  previewPath: string;
  previewNote?: string;
  collection: PreviewCollection;
  previewItem: Record<string, unknown> | null;
  children: React.ReactNode;
}) {
  const [mobilePreview, setMobilePreview] = useState(false);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  // Rendered on <body> so the admin sidebar can never cover it.
  return createPortal(
    <div className="fixed inset-0 z-[80] bg-[#F5F3FB] flex flex-col" role="dialog" aria-modal="true" aria-label={title}>
      <div className="h-14 px-4 sm:px-5 bg-white border-b border-[#E2DCF3] flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm font-medium text-[#625985] hover:text-[#171133] hover:bg-[#F2EEF9] cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Back to list</span>
          </button>
          <span className="w-px h-5 bg-[#E2DCF3]" />
          <div className="min-w-0">
            <div className="text-sm sm:text-base font-display font-bold text-[#171133] truncate">{title}</div>
            {subtitle && <div className="text-xs text-[#625985] truncate">{subtitle}</div>}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobilePreview(true)}
          className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold text-[#5A3B8C] bg-[#F2EEF9] border border-[#C7B8EA] cursor-pointer"
        >
          <Eye className="w-4 h-4" /> Preview
        </button>
      </div>

      <div className="flex-1 min-h-0 flex">
        <div className="w-full lg:w-[460px] xl:w-[520px] shrink-0 bg-white lg:border-r border-[#E2DCF3] overflow-y-auto">
          <div className="p-5 sm:p-6">{children}</div>
        </div>
        <div className="hidden lg:block flex-1 min-w-0">
          <LivePreviewPane path={previewPath} collection={collection} item={previewItem} note={previewNote} />
        </div>
      </div>

      {mobilePreview && (
        <div className="lg:hidden fixed inset-0 z-[90] bg-white flex flex-col">
          <div className="h-12 px-3 border-b border-[#E2DCF3] flex items-center justify-between">
            <span className="text-sm font-bold text-[#171133]">Preview</span>
            <button
              type="button"
              onClick={() => setMobilePreview(false)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-sm font-semibold text-[#5A3B8C] bg-[#F2EEF9] cursor-pointer"
            >
              <X className="w-4 h-4" /> Back to editing
            </button>
          </div>
          <div className="flex-1 min-h-0">
            <LivePreviewPane path={previewPath} collection={collection} item={previewItem} note={previewNote} />
          </div>
        </div>
      )}
    </div>,
    document.body
  );
}

import { useCallback, useEffect, useState } from 'react';
import { ChevronDown, ChevronRight, Eye, Layers, Save, Send } from 'lucide-react';
import { adminFetch } from '../adminApi';
import { StatusBadge, inputCls, labelCls } from '../components/AdminUi';
import type { CmsPage, CmsSection } from '../../types/cms';

export function HomepageEditorModule({
  onOpenSectionBuilder,
  onCmsMutated,
  notify,
}: {
  onOpenSectionBuilder: (pageId: number) => void;
  onCmsMutated: () => Promise<void>;
  notify: (type: 'success' | 'error' | 'info', text: string) => void;
}) {
  const [homePage, setHomePage] = useState<CmsPage | null>(null);
  const [sections, setSections] = useState<CmsSection[]>([]);
  const [expandedIds, setExpandedIds] = useState<Record<number, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const pRes = await adminFetch<{ pages: CmsPage[] }>('/api/admin/pages');
      const home = pRes.pages.find((p) => p.slug === '/') || pRes.pages[0] || null;
      setHomePage(home);
      if (home) {
        const sRes = await adminFetch<{ sections: CmsSection[] }>(
          `/api/admin/pages/${home.id}/sections`
        );
        setSections(sRes.sections);
        setExpandedIds((prev) => {
          if (Object.keys(prev).length > 0) return prev;
          return sRes.sections[0] ? { [sRes.sections[0].id]: true } : {};
        });
      }
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to load homepage data.');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  const toggleExpand = (id: number) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const setAllExpanded = (open: boolean) => {
    const next: Record<number, boolean> = {};
    sections.forEach((s) => {
      next[s.id] = open;
    });
    setExpandedIds(next);
  };

  useEffect(() => {
    load();
  }, [load]);

  const updateLocal = (id: number, patch: Partial<CmsSection>) => {
    setSections((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const updateLocalContent = (id: number, key: string, val: unknown) => {
    setSections((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, content: { ...(s.content || {}), [key]: val } } : s
      )
    );
  };

  const saveSection = async (sec: CmsSection, publishNow: boolean) => {
    setSavingId(sec.id);
    try {
      await adminFetch(`/api/admin/sections/${sec.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: sec.title,
          subheading: sec.subheading,
          description: sec.description,
          content: sec.content,
          isVisible: sec.isVisible,
          publishNow,
        }),
      });
      notify(
        'success',
        publishNow ? `"${sec.title}" published live!` : `"${sec.title}" saved as Draft.`
      );
      await load();
      await onCmsMutated();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSavingId(null);
    }
  };

  const publishAllHome = async () => {
    if (!homePage) return;
    try {
      await adminFetch(`/api/admin/pages/${homePage.id}/publish`, { method: 'POST' });
      notify('success', 'All Homepage changes published live!');
      await load();
      await onCmsMutated();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Publish failed.');
    }
  };

  if (loading) {
    return <div className="py-12 text-center text-xs text-[#625985]">Loading Homepage Editor...</div>;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-extrabold text-2xl text-[#171133]">Homepage Quick Edit</h2>
          <p className="text-xs sm:text-sm text-[#625985]">
            Click a block below to open it, then change its headline, text or buttons.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAllExpanded(true)}
            className="px-3 py-2 rounded-xl text-xs font-semibold text-[#433A63] bg-white border border-[#DCD5F0] hover:border-[#7C63BA] cursor-pointer"
          >
            Expand All
          </button>
          <button
            type="button"
            onClick={() => setAllExpanded(false)}
            className="px-3 py-2 rounded-xl text-xs font-semibold text-[#433A63] bg-white border border-[#DCD5F0] hover:border-[#7C63BA] cursor-pointer"
          >
            Collapse All
          </button>
          {homePage && (
            <>
              <button
                type="button"
                onClick={() => window.open('/?cmsPreview=1', '_blank', 'noopener,noreferrer')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#433A63] bg-[#F2EEF9] border border-[#C7B8EA] hover:bg-[#5A3B8C] hover:text-white hover:text-white cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Preview Homepage</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenSectionBuilder(homePage.id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#171133] bg-[#F2EEF9] border border-[#DCD5F0] hover:border-[#7C63BA] cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5 text-[#5A3B8C]" />
                <span>Add / Reorder</span>
              </button>
              <button
                type="button"
                onClick={publishAllHome}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] hover:brightness-110 shadow-md shadow-[#5A3B8C]/15 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Publish Homepage</span>
              </button>
            </>
          )}
        </div>
      </div>

      <div className="space-y-3">
        {sections.map((sec, idx) => {
          const c = sec.content || {};
          const isOpen = Boolean(expandedIds[sec.id]);
          return (
            <div
              key={sec.id}
              className={`rounded-2xl bg-white border transition-colors ${
                isOpen ? 'border-[#C7B8EA]' : 'border-[#DCD5F0] hover:border-[#C7B8EA]'
              }`}
            >
              <div
                role="button"
                tabIndex={0}
                onClick={() => toggleExpand(sec.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleExpand(sec.id);
                  }
                }}
                className="w-full p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 cursor-pointer text-left"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {isOpen ? (
                    <ChevronDown className="w-4 h-4 text-[#433A63] shrink-0" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-[#5A3B8C] shrink-0" />
                  )}
                  <span className="font-mono text-xs font-bold text-[#5A3B8C] shrink-0">
                    #{idx + 1}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display font-bold text-sm sm:text-base text-[#171133] truncate">
                      {sec.title || sec.sectionKey}
                    </h3>
                    {sec.subheading && (
                      <div className="text-[11px] text-[#625985] truncate">{sec.subheading}</div>
                    )}
                  </div>
                  <StatusBadge status={sec.hasUnpublishedChanges ? 'draft' : sec.status} />
                </div>

                <div
                  className="flex items-center gap-2.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <label className="inline-flex items-center gap-1.5 text-xs text-[#433A63] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sec.isVisible}
                      onChange={(e) => updateLocal(sec.id, { isVisible: e.target.checked })}
                    />
                    <span>Visible</span>
                  </label>
                  <button
                    type="button"
                    disabled={savingId === sec.id}
                    onClick={() => saveSection(sec, false)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#433A63] bg-[#F2EEF9] hover:bg-[#5A3B8C] hover:text-white hover:text-white border border-[#DCD5F0] cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Draft</span>
                  </button>
                  <button
                    type="button"
                    disabled={savingId === sec.id}
                    onClick={() => saveSection(sec, true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Publish</span>
                  </button>
                </div>
              </div>

              {isOpen && (
                <div className="px-4 sm:px-5 pb-5 pt-4 border-t border-[#E2DCF3] space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className={labelCls}>Heading</label>
                      <input
                        type="text"
                        value={sec.title}
                        onChange={(e) => updateLocal(sec.id, { title: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Small text above the headline</label>
                      <input
                        type="text"
                        value={sec.subheading}
                        onChange={(e) => updateLocal(sec.id, { subheading: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Highlight Phrase</label>
                      <input
                        type="text"
                        value={typeof c.highlightText === 'string' ? c.highlightText : ''}
                        onChange={(e) => updateLocalContent(sec.id, 'highlightText', e.target.value)}
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelCls}>Description</label>
                    <textarea
                      rows={2}
                      value={sec.description}
                      onChange={(e) => updateLocal(sec.id, { description: e.target.value })}
                      className={inputCls}
                    />
                  </div>

                  {(typeof c.primaryButtonText === 'string' ||
                    sec.sectionType === 'hero' ||
                    sec.sectionType === 'cta' ||
                    sec.sectionType === 'text_content') && (
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 p-3.5 rounded-xl bg-[#F8F6FC]/70 border border-[#E2DCF3]">
                      <div>
                        <label className={labelCls}>Primary Button</label>
                        <input
                          type="text"
                          value={typeof c.primaryButtonText === 'string' ? c.primaryButtonText : ''}
                          onChange={(e) => updateLocalContent(sec.id, 'primaryButtonText', e.target.value)}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Primary Link</label>
                        <input
                          type="text"
                          value={typeof c.primaryButtonLink === 'string' ? c.primaryButtonLink : ''}
                          onChange={(e) => updateLocalContent(sec.id, 'primaryButtonLink', e.target.value)}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Secondary Button</label>
                        <input
                          type="text"
                          value={typeof c.secondaryButtonText === 'string' ? c.secondaryButtonText : ''}
                          onChange={(e) => updateLocalContent(sec.id, 'secondaryButtonText', e.target.value)}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Secondary Link</label>
                        <input
                          type="text"
                          value={typeof c.secondaryButtonLink === 'string' ? c.secondaryButtonLink : ''}
                          onChange={(e) => updateLocalContent(sec.id, 'secondaryButtonLink', e.target.value)}
                          className={inputCls}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

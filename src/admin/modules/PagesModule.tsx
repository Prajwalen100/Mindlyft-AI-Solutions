import React, { useCallback, useEffect, useState } from 'react';
import {
  CalendarClock,
  Copy,
  Edit3,
  ExternalLink,
  Eye,
  Globe,
  History,
  Layers,
  MoreHorizontal,
  Plus,
  RotateCcw,
  Search,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { adminFetch } from '../adminApi';
import {
  AdminModal,
  ConfirmDialog,
  MediaUrlField,
  StatusBadge,
  inputCls,
  labelCls,
} from '../components/AdminUi';
import { useCms } from '../../context/CmsContext';
import type { CmsPage } from '../../types/cms';
import { getAllDetailRoutes } from '../../utils/siteRoutes';
import { SectionBuilderModule } from './SectionBuilderModule';

interface RevisionRecord {
  id: number;
  entityType: string;
  entityId: number;
  entityLabel: string;
  versionNumber: number;
  action: string;
  createdByName: string;
  createdAt: string;
}

export function PagesModule({
  initialSelectedPageId = null,
  openAddSectionTrigger = 0,
  isSuperAdmin = false,
  onOpenSectionsForPage,
  onOpenVisualEditor,
  onCmsMutated,
  notify,
}: {
  initialSelectedPageId?: number | null;
  openAddSectionTrigger?: number;
  isSuperAdmin?: boolean;
  onOpenSectionsForPage: (pageId: number) => void;
  onAddSectionForPage?: (pageId?: number) => void;
  onOpenVisualEditor?: (slug: string) => void;
  onCmsMutated: () => Promise<void>;
  notify: (type: 'success' | 'error' | 'info', text: string) => void;
}) {
  const { cms } = useCms();
  const [pages, setPages] = useState<CmsPage[]>([]);
  const [selectedPageId, setSelectedPageId] = useState<number | null>(initialSelectedPageId);
  const [viewMode, setViewMode] = useState<'cms' | 'detail'>('cms');
  const [detailFilter, setDetailFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showTrash, setShowTrash] = useState(false);

  // Add/Edit modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPage, setEditingPage] = useState<CmsPage | null>(null);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [featuredImage, setFeaturedImage] = useState('');
  const [status, setStatus] = useState<'published' | 'draft' | 'hidden'>('draft');
  const [navVisible, setNavVisible] = useState(true);
  const [saving, setSaving] = useState(false);

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState<CmsPage | null>(null);

  // Schedule modal
  const [scheduleTarget, setScheduleTarget] = useState<CmsPage | null>(null);
  const [scheduleAt, setScheduleAt] = useState('');

  // Revision modal
  const [revTarget, setRevTarget] = useState<CmsPage | null>(null);
  const [revisions, setRevisions] = useState<RevisionRecord[]>([]);
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminFetch<{ pages: CmsPage[] }>(
        `/api/admin/pages?includeDeleted=${showTrash ? '1' : '0'}`
      );
      setPages(data.pages);
      setSelectedPageId((prev) => {
        if (initialSelectedPageId && data.pages.some((p) => p.id === initialSelectedPageId)) {
          return initialSelectedPageId;
        }
        if (prev && data.pages.some((p) => p.id === prev)) return prev;
        return data.pages[0]?.id ?? null;
      });
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to load pages.');
    } finally {
      setLoading(false);
    }
  }, [showTrash, initialSelectedPageId, notify]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (initialSelectedPageId) {
      setSelectedPageId(initialSelectedPageId);
      setViewMode('cms');
    }
  }, [initialSelectedPageId]);

  const openCreate = () => {
    setEditingPage(null);
    setTitle('');
    setSlug('');
    setDescription('');
    setSeoTitle('');
    setSeoDescription('');
    setFeaturedImage('');
    setStatus('draft');
    setNavVisible(true);
    setModalOpen(true);
  };

  const openEdit = (p: CmsPage) => {
    setEditingPage(p);
    setTitle(p.title);
    setSlug(p.slug);
    setDescription(p.description);
    setSeoTitle(p.seo?.seoTitle || p.title);
    setSeoDescription(p.seo?.metaDescription || p.description);
    setFeaturedImage(p.featuredImage || '');
    setStatus((p.status as 'published' | 'draft' | 'hidden') || 'draft');
    setNavVisible(p.navVisible);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingPage) {
        await adminFetch(`/api/admin/pages/${editingPage.id}`, {
          method: 'PUT',
          body: JSON.stringify({
            title,
            slug,
            description,
            seoTitle,
            seoDescription,
            featuredImage,
            status,
            navVisible,
          }),
        });
        notify('success', `Updated page "${title}".`);
      } else {
        await adminFetch('/api/admin/pages', {
          method: 'POST',
          body: JSON.stringify({
            title,
            slug: slug || `/${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
            description,
            seoTitle,
            seoDescription,
            featuredImage,
            status,
            navVisible,
          }),
        });
        notify('success', `Created new page "${title}".`);
      }
      setModalOpen(false);
      await load();
      await onCmsMutated();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handlePublishToggle = async (p: CmsPage) => {
    try {
      const endpoint =
        p.status === 'published'
          ? `/api/admin/pages/${p.id}/unpublish`
          : `/api/admin/pages/${p.id}/publish`;
      await adminFetch(endpoint, { method: 'POST' });
      notify(
        'success',
        p.status === 'published'
          ? `"${p.title}" unpublished to Draft.`
          : `"${p.title}" published live!`
      );
      await load();
      await onCmsMutated();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Publish action failed.');
    }
  };

  const handleDuplicate = async (p: CmsPage) => {
    try {
      await adminFetch(`/api/admin/pages/${p.id}/duplicate`, { method: 'POST' });
      notify('success', `Duplicated "${p.title}" as Draft.`);
      await load();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Duplicate failed.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminFetch(`/api/admin/pages/${deleteTarget.id}`, { method: 'DELETE' });
      notify('success', `Moved "${deleteTarget.title}" to Trash.`);
      setDeleteTarget(null);
      await load();
      await onCmsMutated();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleRestorePage = async (p: CmsPage) => {
    try {
      await adminFetch(`/api/admin/pages/${p.id}/restore`, { method: 'POST' });
      notify('success', `Restored "${p.title}" as Draft.`);
      await load();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Restore failed.');
    }
  };

  const handleScheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scheduleTarget || !scheduleAt) return;
    try {
      await adminFetch(`/api/admin/pages/${scheduleTarget.id}/schedule`, {
        method: 'POST',
        body: JSON.stringify({ scheduledPublishAt: scheduleAt }),
      });
      notify('success', `Scheduled "${scheduleTarget.title}" for ${scheduleAt}.`);
      setScheduleTarget(null);
      await load();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to schedule.');
    }
  };

  const openRevisions = async (p: CmsPage) => {
    setRevTarget(p);
    try {
      const data = await adminFetch<{ revisions: RevisionRecord[] }>(
        `/api/admin/revisions?entityType=page&entityId=${p.id}`
      );
      setRevisions(data.revisions);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to load revisions.');
    }
  };

  const handleRestoreRevision = async (revId: number) => {
    try {
      await adminFetch(`/api/admin/revisions/${revId}/restore`, { method: 'POST' });
      notify('success', 'Restored page & sections to selected version (saved as Draft).');
      setRevTarget(null);
      await load();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Restore failed.');
    }
  };

  const openPreview = (p: CmsPage) => {
    const target = `${p.slug}${p.slug.includes('?') ? '&' : '?'}cmsPreview=1`;
    window.open(target, '_blank', 'noopener,noreferrer');
  };

  const filtered = pages.filter((p) => {
    if (!showTrash && p.isDeleted) return false;
    if (showTrash && !p.isDeleted) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        p.title.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.pageType.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const activePages = pages.filter((p) => !p.isDeleted);
  const selectedPage =
    activePages.find((p) => p.id === selectedPageId) || activePages[0] || null;

  return (
    <div className="space-y-5">
      {/* Single Clean Studio Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-extrabold text-2xl text-[#171133]">
            Pages &amp; Sections
          </h2>
          <p className="text-xs sm:text-sm text-[#625985]">
            Click any page on the left to edit its text, manage its sections, or publish updates.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowTrash((v) => !v)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
              showTrash
                ? 'bg-rose-50 border-rose-200 text-rose-700'
                : 'bg-white border-[#DCD5F0] text-[#433A63] hover:border-[#7C63BA]'
            }`}
          >
            {showTrash ? 'Back to Pages' : 'Trash'}
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] hover:brightness-110 shadow-md shadow-[#5A3B8C]/15 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Page</span>
          </button>
        </div>
      </div>

      {showTrash ? (
        <div className="rounded-2xl bg-white border border-[#DCD5F0] p-5 space-y-3">
          <h3 className="font-display font-bold text-base text-[#171133]">Deleted Pages (Trash)</h3>
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#625985]">Trash is empty.</div>
          ) : (
            <div className="space-y-2.5">
              {filtered.map((p) => (
                <div
                  key={p.id}
                  className="rounded-xl bg-[#F8F6FC] border border-[#DCD5F0] p-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-semibold text-sm text-[#171133]">{p.title}</div>
                    <div className="font-mono text-xs text-[#625985]">{p.slug}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRestorePage(p)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restore Page</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Clean Two-Column Page + Section Workspace */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT: Page Switcher List */}
          <aside className="lg:col-span-4 xl:col-span-3 rounded-2xl bg-white border border-[#DCD5F0] p-3.5 space-y-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#5A3B8C] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Find a page..."
                className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#F8F6FC] border border-[#DCD5F0] text-xs text-[#171133] focus:outline-none focus:border-[#7C63BA]"
              />
            </div>

            <div className="space-y-1 max-h-[520px] overflow-y-auto pr-0.5">
              <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#625985]">
                Main Website Pages
              </div>
              {filtered.map((p) => {
                const active = viewMode === 'cms' && selectedPage?.id === p.id;
                const dotColor =
                  p.status === 'published'
                    ? 'bg-emerald-500'
                    : p.status === 'draft'
                      ? 'bg-amber-500'
                      : 'bg-slate-400';
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setViewMode('cms');
                      setSelectedPageId(p.id);
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-[#EAE3F9] border border-[#7C63BA]/60 text-[#171133] shadow-xs'
                        : 'hover:bg-[#F6F4FC] border border-transparent text-[#433A63]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className={`w-2 h-2 rounded-full shrink-0 ${dotColor}`} />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#171133] truncate">{p.title}</div>
                        <div className="text-[10px] font-mono text-[#625985] truncate">{p.slug}</div>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white border border-[#DCD5F0] text-[#5A3B8C] shrink-0">
                      {p.sectionCount ?? p.sections?.length ?? 0}
                    </span>
                  </button>
                );
              })}

              <div className="pt-2 mt-2 border-t border-[#E2DCF3]">
                <button
                  type="button"
                  onClick={() => setViewMode('detail')}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-left transition-all cursor-pointer ${
                    viewMode === 'detail'
                      ? 'bg-[#EAE3F9] border border-[#7C63BA]/60 text-[#171133]'
                      : 'hover:bg-[#F6F4FC] border border-transparent text-[#433A63]'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <ExternalLink className="w-3.5 h-3.5 text-[#5A3B8C] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#171133]">All Sub-Page Links</div>
                      <div className="text-[10px] text-[#625985]">Labs, Products, Cases, Legal</div>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white border border-[#DCD5F0] text-[#5A3B8C]">
                    {getAllDetailRoutes(cms).length}
                  </span>
                </button>
              </div>
            </div>
          </aside>

          {/* RIGHT: Selected Page Workspace OR Sub-Page Links */}
          <div className="lg:col-span-8 xl:col-span-9 space-y-5">
            {viewMode === 'detail' ? (
              <div className="rounded-2xl bg-white border border-[#DCD5F0] overflow-hidden">
                <div className="p-4 border-b border-[#E2DCF3] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display font-bold text-base text-[#171133]">
                      All Sub-Page Links ({getAllDetailRoutes(cms).length})
                    </h3>
                    <p className="text-xs text-[#625985]">
                      Open, copy, or visually edit any R&amp;D Lab, Product, Case Study, or Legal sub-page.
                    </p>
                  </div>
                  <select
                    value={detailFilter}
                    onChange={(e) => setDetailFilter(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-[#F8F6FC] border border-[#DCD5F0] text-xs text-[#171133]"
                  >
                    <option value="all">All Sub-Page Types</option>
                    <option value="R&D Lab">R&amp;D Labs (/departments/*)</option>
                    <option value="Product Detail">Products (/products/*)</option>
                    <option value="Case Study">Case Studies (/case-studies/*)</option>
                    <option value="Legal">Legal Pages</option>
                  </select>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#E2DCF3] text-[11px] font-semibold uppercase tracking-wider text-[#625985] bg-[#F2EEF9]">
                        <th className="py-3 px-4">Sub-Page Name</th>
                        <th className="py-3 px-4">Web address</th>
                        <th className="py-3 px-4">Category</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8E2F6] text-xs sm:text-sm">
                      {getAllDetailRoutes(cms)
                        .filter((item) => {
                          if (detailFilter !== 'all' && item.category !== detailFilter) return false;
                          if (!search.trim()) return true;
                          const q = search.toLowerCase();
                          return item.title.toLowerCase().includes(q) || item.slug.toLowerCase().includes(q);
                        })
                        .map((item) => (
                          <tr key={item.slug} className="hover:bg-[#F6F4FC] transition-colors">
                            <td className="py-3 px-4 font-semibold text-[#171133]">{item.title}</td>
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-1.5">
                                <a
                                  href={item.slug}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 font-mono text-xs text-[#433A63] hover:text-[#171133] underline underline-offset-2 decoration-[#8B7CC7]/50"
                                >
                                  <span>{item.slug}</span>
                                  <ExternalLink className="w-3 h-3 text-[#5A3B8C]" />
                                </a>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const fullUrl = `${window.location.origin}${item.slug}`;
                                    navigator.clipboard?.writeText(fullUrl).then(
                                      () => notify('success', `Copied page link: ${fullUrl}`),
                                      () => notify('info', `Page URL: ${fullUrl}`)
                                    );
                                  }}
                                  title="Copy Page URL"
                                  className="p-1 rounded hover:bg-[#F2EEF9] text-[#5A3B8C] cursor-pointer"
                                >
                                  <Copy className="w-3 h-3" />
                                </button>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F2EEF9] text-[#433A63] border border-[#DCD5F0]">
                                {item.category}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center justify-end gap-1.5">
                                {onOpenVisualEditor && (
                                  <button
                                    type="button"
                                    onClick={() => onOpenVisualEditor(item.slug)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] hover:brightness-110 cursor-pointer"
                                  >
                                    <Sparkles className="w-3.5 h-3.5" />
                                    <span>Edit on Live Site</span>
                                  </button>
                                )}
                                <a
                                  href={item.slug}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-[#433A63] bg-[#F2EEF9] hover:bg-[#5A3B8C] hover:text-white"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                  <span>Open</span>
                                </a>
                              </div>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : selectedPage ? (
              <>
                {/* Selected Page Overview Card */}
                <div className="rounded-2xl bg-white border border-[#DCD5F0] p-5 flex flex-wrap items-center justify-between gap-4">
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h3 className="font-display font-extrabold text-xl text-[#171133]">
                        {selectedPage.title}
                      </h3>
                      <StatusBadge status={selectedPage.status === 'published' ? 'Live' : selectedPage.status} />
                    </div>
                    <div className="flex items-center gap-2 flex-wrap text-xs text-[#625985]">
                      <a
                        href={selectedPage.status === 'published' ? selectedPage.slug : `${selectedPage.slug}?cmsPreview=1`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[#5A3B8C] hover:underline"
                      >
                        <span>{selectedPage.slug}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          const fullUrl = `${window.location.origin}${selectedPage.slug}`;
                          navigator.clipboard?.writeText(fullUrl).then(
                            () => notify('success', `Copied page link: ${fullUrl}`),
                            () => notify('info', `Page URL: ${fullUrl}`)
                          );
                        }}
                        title="Copy Link"
                        className="p-1 rounded hover:bg-[#F2EEF9] text-[#5A3B8C] cursor-pointer"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                      <span>·</span>
                      <span>
                        {selectedPage.status === 'published' && selectedPage.navVisible
                          ? 'Shown in Website Menu'
                          : selectedPage.navVisible
                            ? 'Publish to show in Website Menu'
                            : 'Hidden from Website Menu'}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {onOpenVisualEditor && (
                      <button
                        type="button"
                        onClick={() => onOpenVisualEditor(selectedPage.slug)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] hover:brightness-110 shadow-sm cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Edit on Live Site</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handlePublishToggle(selectedPage)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                        selectedPage.status === 'published'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100'
                          : 'bg-emerald-600 text-white hover:bg-emerald-500'
                      }`}
                    >
                      <Globe className="w-3.5 h-3.5" />
                      <span>{selectedPage.status === 'published' ? 'Unpublish' : 'Publish Page'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(selectedPage)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#433A63] bg-[#F8F6FC] border border-[#DCD5F0] hover:border-[#7C63BA] cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Page Settings</span>
                    </button>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenMenuId((cur) => (cur === selectedPage.id ? null : selectedPage.id))
                        }
                        title="More Page Actions"
                        className="p-2 rounded-xl text-[#433A63] bg-[#F8F6FC] border border-[#DCD5F0] hover:border-[#7C63BA] cursor-pointer"
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                      {openMenuId === selectedPage.id && (
                        <div className="absolute right-0 top-full mt-1.5 z-40 w-48 rounded-xl bg-white border border-[#DCD5F0] shadow-xl p-1.5 text-left">
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              openPreview(selectedPage);
                            }}
                            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-[#433A63] hover:bg-[#F2EEF9] cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5 text-[#5A3B8C]" />
                            <span>Preview Draft</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              setScheduleTarget(selectedPage);
                              setScheduleAt('');
                            }}
                            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-[#433A63] hover:bg-[#F2EEF9] cursor-pointer"
                          >
                            <CalendarClock className="w-3.5 h-3.5 text-[#5A3B8C]" />
                            <span>Schedule Publish</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              openRevisions(selectedPage);
                            }}
                            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-[#433A63] hover:bg-[#F2EEF9] cursor-pointer"
                          >
                            <History className="w-3.5 h-3.5 text-[#5A3B8C]" />
                            <span>Revision History</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              handleDuplicate(selectedPage);
                            }}
                            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-[#433A63] hover:bg-[#F2EEF9] cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5 text-[#5A3B8C]" />
                            <span>Duplicate Page</span>
                          </button>
                          {selectedPage.slug !== '/' && (
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                setDeleteTarget(selectedPage);
                              }}
                              className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-rose-600 hover:bg-rose-50 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Move to Trash</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Sections Directly Underneath Selected Page */}
                <SectionBuilderModule
                  embeddedPageId={selectedPage.id}
                  openAddTrigger={openAddSectionTrigger}
                  isSuperAdmin={isSuperAdmin}
                  onOpenVisualEditor={onOpenVisualEditor}
                  onSectionsChanged={load}
                  onCmsMutated={onCmsMutated}
                  notify={notify}
                />

                {/* Internal Sub-Pages Linked Inside This Page */}
                {(() => {
                  const childRoutes = getAllDetailRoutes(cms).filter(
                    (r) => r.parentPath === selectedPage.slug
                  );
                  if (childRoutes.length === 0) return null;
                  return (
                    <div className="rounded-2xl bg-white border border-[#DCD5F0] overflow-hidden">
                      <div className="px-5 py-3.5 border-b border-[#E2DCF3] bg-[#F8F6FC] flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h4 className="font-display font-bold text-sm text-[#171133]">
                            Internal Pages Linked in &ldquo;{selectedPage.title}&rdquo; ({childRoutes.length})
                          </h4>
                          <p className="text-[11px] text-[#625985]">
                            Sub-pages reachable from cards and links inside this page. Click Edit on Live Site to customize any of them.
                          </p>
                        </div>
                      </div>
                      <div className="divide-y divide-[#E8E2F6]">
                        {childRoutes.map((sub) => (
                          <div
                            key={sub.slug}
                            className="px-5 py-3 flex flex-wrap items-center justify-between gap-3 hover:bg-[#F6F4FC] transition-colors"
                          >
                            <div className="min-w-0">
                              <div className="text-xs sm:text-sm font-bold text-[#171133] truncate">
                                {sub.title}
                              </div>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <a
                                  href={sub.slug}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 font-mono text-[11px] text-[#5A3B8C] hover:underline"
                                >
                                  <span>{sub.slug}</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const fullUrl = `${window.location.origin}${sub.slug}`;
                                    navigator.clipboard?.writeText(fullUrl).then(
                                      () => notify('success', `Copied link: ${fullUrl}`),
                                      () => notify('info', `Page URL: ${fullUrl}`)
                                    );
                                  }}
                                  title="Copy Link"
                                  className="p-0.5 rounded hover:bg-[#EAE3F9] text-[#5A3B8C] cursor-pointer"
                                >
                                  <Copy className="w-3 h-3" />
                                </button>
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              {onOpenVisualEditor && (
                                <button
                                  type="button"
                                  onClick={() => onOpenVisualEditor(sub.slug)}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] hover:brightness-110 cursor-pointer"
                                >
                                  <Sparkles className="w-3 h-3" />
                                  <span>Edit on Live Site</span>
                                </button>
                              )}
                              <a
                                href={sub.slug}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-semibold text-[#433A63] bg-[#F2EEF9] hover:bg-[#5A3B8C] hover:text-white"
                              >
                                <ExternalLink className="w-3 h-3" />
                                <span>Open</span>
                              </a>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}
              </>
            ) : (
              <div className="rounded-2xl bg-white border border-[#DCD5F0] py-16 text-center text-xs text-[#625985]">
                {loading ? 'Loading pages...' : 'Select a page from the left or click New Page.'}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add / Edit Page Settings & SEO Modal */}
      <AdminModal
        open={modalOpen}
        title={editingPage ? `Page Settings & SEO: ${editingPage.title}` : 'Create New Website Page'}
        subtitle={
          editingPage
            ? 'Configure this page’s URL, visibility, and SEO — or jump directly to editing its visual content & sections.'
            : 'Configure page title, URL slug, navigation visibility, and SEO.'
        }
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          {editingPage && (
            <div className="rounded-xl bg-[#F8F6FC] border border-[#C7B8EA] p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-[#171133]">
                  Looking to edit text, images, or sections on &ldquo;{editingPage.title}&rdquo;?
                </div>
                <div className="text-[11px] text-[#625985]">
                  Use Visual Editor to click &amp; edit directly on the page, or Section Builder to add/reorder sections.
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {onOpenVisualEditor && (
                  <button
                    type="button"
                    onClick={() => {
                      const slugTarget = editingPage.slug;
                      setModalOpen(false);
                      onOpenVisualEditor(slugTarget);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] hover:brightness-110 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Edit Visually</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    const idTarget = editingPage.id;
                    setModalOpen(false);
                    onOpenSectionsForPage(idTarget);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#171133] bg-[#F2EEF9] hover:bg-[#5A3B8C] hover:text-white border border-[#C7B8EA] cursor-pointer"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Manage Sections ({editingPage.sectionCount ?? editingPage.sections?.length ?? 0})</span>
                </button>
              </div>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Page Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (!editingPage && !slug) {
                    setSlug(`/${e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`);
                  }
                }}
                placeholder="e.g. AI Innovation Summit"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Web address *</label>
              <input
                type="text"
                required
                disabled={Boolean(editingPage && editingPage.pageType.startsWith('system_'))}
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="/ai-summit"
                className={`${inputCls} disabled:opacity-50`}
              />
            </div>
          </div>

          <div>
            <label className={labelCls}>Page Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief overview of this page..."
              className={inputCls}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>SEO Title</label>
              <input
                type="text"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                placeholder="Page Title | MindLyft AI"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Who can see this page?</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as 'published' | 'draft' | 'hidden')}
                className={inputCls}
              >
                <option value="published">Live – visitors can see it</option>
                <option value="draft">Draft – hidden from visitors</option>
                <option value="hidden">Hidden – not in menus, but the link still works</option>
              </select>
            </div>
          </div>

          <div>
            <label className={labelCls}>SEO Description</label>
            <textarea
              rows={2}
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
              className={inputCls}
            />
          </div>

          <MediaUrlField label="Featured Image" value={featuredImage} onChange={setFeaturedImage} />

          <label className="inline-flex items-center gap-2 text-xs text-[#433A63] cursor-pointer">
            <input
              type="checkbox"
              checked={navVisible}
              onChange={(e) => setNavVisible(e.target.checked)}
              className="rounded border-[#E2DCF3]"
            />
            <span>Show page link automatically in Top Navigation Menu (when published)</span>
          </label>

          <div className="pt-3 flex justify-end gap-3 border-t border-[#E2DCF3]">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-[#433A63] border border-[#DCD5F0] hover:bg-[#F2EEF9] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] hover:brightness-110 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : editingPage ? 'Save Changes' : 'Create Page'}</span>
            </button>
          </div>
        </form>
      </AdminModal>

      {/* Soft Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Website Page?"
        message={`Are you sure you want to delete "${deleteTarget?.title}" (${deleteTarget?.slug})? It will be soft-deleted and can be restored from Trash.`}
        confirmLabel="Move to Trash"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Schedule Publish Modal */}
      <AdminModal
        open={Boolean(scheduleTarget)}
        title={`Schedule Publish: ${scheduleTarget?.title || ''}`}
        onClose={() => setScheduleTarget(null)}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleScheduleSubmit} className="space-y-4">
          <div>
            <label className={labelCls}>Publish automatically on (date &amp; time)</label>
            <input
              type="datetime-local"
              required
              value={scheduleAt}
              onChange={(e) => setScheduleAt(e.target.value)}
              className={inputCls}
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setScheduleTarget(null)}
              className="px-4 py-2 rounded-xl text-xs text-[#433A63] border border-[#DCD5F0] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] hover:brightness-110 cursor-pointer"
            >
              Schedule
            </button>
          </div>
        </form>
      </AdminModal>

      {/* Revision History Modal */}
      <AdminModal
        open={Boolean(revTarget)}
        title={`Revision History: ${revTarget?.title || ''}`}
        subtitle="Restore any previous snapshot without losing earlier published work."
        onClose={() => setRevTarget(null)}
        maxWidth="max-w-2xl"
      >
        <div className="space-y-3">
          {revisions.map((r) => (
            <div
              key={r.id}
              className="rounded-xl bg-[#F8F6FC] border border-[#E2DCF3] p-3.5 flex items-center justify-between gap-4"
            >
              <div>
                <div className="text-xs font-semibold text-[#171133]">
                  Version #{r.versionNumber} · <span className="text-[#433A63] capitalize">{r.action}</span>
                </div>
                <div className="text-[11px] text-[#625985] mt-0.5">
                  By {r.createdByName} on {r.createdAt}
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleRestoreRevision(r.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#171133] bg-[#F2EEF9] hover:bg-[#5A3B8C] hover:text-white transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restore</span>
              </button>
            </div>
          ))}
          {revisions.length === 0 && (
            <div className="py-8 text-center text-xs text-[#625985]">No revisions saved yet for this page.</div>
          )}
        </div>
      </AdminModal>
    </div>
  );
}

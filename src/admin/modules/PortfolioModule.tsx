import React, { useCallback, useEffect, useState } from 'react';
import { Edit3, Plus, Search, Star, Trash2 } from 'lucide-react';
import { adminFetch } from '../adminApi';
import {
  ConfirmDialog,
  MediaUrlField,
  StatusBadge,
  inputCls,
  labelCls,
} from '../components/AdminUi';
import { EditWithPreview } from '../components/EditWithPreview';
import { PREVIEW_NEW_ITEM_ID } from '../../context/CmsContext';
import type { CmsPortfolioProject } from '../../types/cms';

export function PortfolioModule({
  onCmsMutated,
  notify,
}: {
  onCmsMutated: () => Promise<void>;
  notify: (type: 'success' | 'error' | 'info', text: string) => void;
}) {
  const [projects, setProjects] = useState<CmsPortfolioProject[]>([]);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CmsPortfolioProject | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CmsPortfolioProject | null>(null);

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState('AI & Automation');
  const [summary, setSummary] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [logo, setLogo] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [projectLink, setProjectLink] = useState('');
  const [isFeatured, setIsFeatured] = useState(true);
  const [status, setStatus] = useState('published');
  const [displayOrder, setDisplayOrder] = useState(1);

  const load = useCallback(async () => {
    try {
      const data = await adminFetch<{ projects: CmsPortfolioProject[] }>('/api/admin/portfolio');
      setProjects(data.projects);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to load portfolio.');
    }
  }, [notify]);

  useEffect(() => {
    load();
  }, [load]);

  const openNew = () => {
    setEditing(null);
    setTitle('');
    setSlug('');
    setCategory('AI & Automation');
    setSummary('');
    setDescription('');
    setImage('');
    setLogo('');
    setTagsText('');
    setProjectLink('');
    setIsFeatured(true);
    setStatus('published');
    setDisplayOrder(projects.length + 1);
    setModalOpen(true);
  };

  const openEdit = (p: CmsPortfolioProject) => {
    setEditing(p);
    setTitle(p.title);
    setSlug(p.slug);
    setCategory(p.category);
    setSummary(p.summary);
    setDescription(p.description);
    setImage(p.image);
    setLogo(p.logo);
    setTagsText(p.techTags.join(', '));
    setProjectLink(p.projectLink);
    setIsFeatured(p.isFeatured);
    setStatus(p.status);
    setDisplayOrder(p.displayOrder);
    setModalOpen(true);
  };

  const buildPayload = () => ({
    title,
    slug,
    category,
    summary,
    description,
    image,
    logo,
    techTags: tagsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    projectLink: projectLink || `/case-studies/${slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    isFeatured,
    status,
    displayOrder,
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = buildPayload();
      if (editing) {
        await adminFetch(`/api/admin/portfolio/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        notify('success', `Updated project "${title}".`);
      } else {
        await adminFetch('/api/admin/portfolio', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        notify('success', `Added project "${title}".`);
      }
      setModalOpen(false);
      await load();
      await onCmsMutated();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Save failed.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminFetch(`/api/admin/portfolio/${deleteTarget.id}`, { method: 'DELETE' });
      setDeleteTarget(null);
      notify('success', 'Project deleted.');
      await load();
      await onCmsMutated();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const filtered = projects.filter(
    (p) =>
      !search.trim() ||
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-extrabold text-2xl text-[#171133]">Our Work</h2>
          <p className="text-xs sm:text-sm text-[#625985]">
            Projects you have completed for clients.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Project</span>
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-[#625985] absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search projects..."
          className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-[#DCD5F0] text-xs text-[#171133]"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((p) => (
          <div
            key={p.id}
            className="rounded-2xl bg-white border border-[#E2DCF3] overflow-hidden flex flex-col justify-between"
          >
            <div>
              <div className="h-36 bg-[#F8F6FC] relative">
                {p.image && <img src={p.image} alt={p.title} className="w-full h-full object-cover" />}
                <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                  {p.isFeatured && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200 inline-flex items-center gap-1">
                      <Star className="w-3 h-3" /> Featured
                    </span>
                  )}
                  <StatusBadge status={p.status} />
                </div>
              </div>
              <div className="p-4">
                <div className="text-[11px] font-semibold text-[#433A63] mb-1">{p.category}</div>
                <h3 className="font-display font-bold text-base text-[#171133] mb-1.5">{p.title}</h3>
                <p className="text-xs text-[#625985] line-clamp-2 mb-3">{p.summary}</p>
                <div className="flex flex-wrap gap-1">
                  {p.techTags.slice(0, 3).map((t) => (
                    <span
                      key={t}
                      className="px-2 py-0.5 rounded bg-white/5 border border-[#E2DCF3] text-[10px] text-[#433A63]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="px-4 py-3 border-t border-[#E2DCF3] flex items-center justify-between">
              <span className="text-[11px] font-mono text-slate-500">Order #{p.displayOrder}</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openEdit(p)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-[#171133] bg-[#F2EEF9] hover:bg-[#5A3B8C] hover:text-white hover:text-white cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(p)}
                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <EditWithPreview
        open={modalOpen}
        title={editing ? `Edit project: ${editing.title}` : 'Add a new project'}
        subtitle="Fill in the details. The preview on the right updates as you type."
        onClose={() => setModalOpen(false)}
        previewPath={editing?.slug ? `/case-studies/${editing.slug}` : '/portfolio'}
        collection="portfolioProjects"
        previewItem={modalOpen ? { ...buildPayload(), id: editing?.id ?? PREVIEW_NEW_ITEM_ID } : null}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Project / Client Title *</label>
              <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Web address ending</label>
              <input type="text" value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="auto-generated" className={inputCls} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Category / Sector</label>
              <input type="text" value={category} onChange={(e) => setCategory(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Who can see it?</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)} className={inputCls}>
                <option value="published">Live – visitors can see it</option>
                <option value="draft">Draft – hidden from visitors</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>
          <div>
            <label className={labelCls}>Headline</label>
            <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Summary</label>
            <textarea rows={3} value={summary} onChange={(e) => setSummary(e.target.value)} className={inputCls} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <MediaUrlField label="Project Image" value={image} onChange={setImage} />
            <MediaUrlField label="Client Logo" value={logo} onChange={setLogo} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Technologies used (separate with commas)</label>
              <input type="text" value={tagsText} onChange={(e) => setTagsText(e.target.value)} placeholder="RAG, Multi-Agent, API" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Project Link</label>
              <input type="text" value={projectLink} onChange={(e) => setProjectLink(e.target.value)} className={inputCls} />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <label className="inline-flex items-center gap-2 text-xs text-[#433A63] cursor-pointer">
              <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />
              <span>Featured Project</span>
            </label>
            <div className="flex items-center gap-2">
              <label className="text-xs text-[#625985]">Order:</label>
              <input type="number" value={displayOrder} onChange={(e) => setDisplayOrder(Number(e.target.value))} className="w-20 px-2 py-1 rounded bg-[#F8F6FC] border border-[#DCD5F0] text-xs text-[#171133]" />
            </div>
          </div>
          <div className="sticky bottom-0 -mx-5 sm:-mx-6 px-5 sm:px-6 py-3 bg-white border-t border-[#E2DCF3] flex justify-end gap-3">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl text-xs text-[#433A63] border border-[#DCD5F0] cursor-pointer">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] cursor-pointer">Save Project</button>
          </div>
        </form>
      </EditWithPreview>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Project?"
        message={`Delete "${deleteTarget?.title}" permanently?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

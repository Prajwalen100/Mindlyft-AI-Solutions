import React, { useCallback, useEffect, useState } from 'react';
import { Edit3, Plus, Trash2 } from 'lucide-react';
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
import type { CmsResearchProject } from '../../types/cms';

export function RndModule({
  onCmsMutated,
  notify,
}: {
  onCmsMutated: () => Promise<void>;
  notify: (type: 'success' | 'error' | 'info', text: string) => void;
}) {
  const [items, setItems] = useState<CmsResearchProject[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CmsResearchProject | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CmsResearchProject | null>(null);

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [tagline, setTagline] = useState('');
  const [category, setCategory] = useState('department');
  const [description, setDescription] = useState('');
  const [longDescription, setLongDescription] = useState('');
  const [image, setImage] = useState('');
  const [documentUrl, setDocumentUrl] = useState('');
  const [focusAreasText, setFocusAreasText] = useState('');
  const [deliverablesText, setDeliverablesText] = useState('');
  const [researchStatus, setResearchStatus] = useState('Active');
  const [status, setStatus] = useState('published');
  const [displayOrder, setDisplayOrder] = useState(1);

  const load = useCallback(async () => {
    try {
      const data = await adminFetch<{ researchProjects: CmsResearchProject[] }>('/api/admin/rnd');
      setItems(data.researchProjects);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to load R&D projects.');
    }
  }, [notify]);

  useEffect(() => {
    load();
  }, [load]);

  const openNew = () => {
    setEditing(null);
    setTitle('');
    setSlug('');
    setTagline('');
    setCategory('research_project');
    setDescription('');
    setLongDescription('');
    setImage('');
    setDocumentUrl('');
    setFocusAreasText('');
    setDeliverablesText('');
    setResearchStatus('Active');
    setStatus('published');
    setDisplayOrder(items.length + 1);
    setModalOpen(true);
  };

  const openEdit = (r: CmsResearchProject) => {
    setEditing(r);
    setTitle(r.title);
    setSlug(r.slug);
    setTagline(r.tagline);
    setCategory(r.category);
    setDescription(r.description);
    setLongDescription(r.longDescription);
    setImage(r.image);
    setDocumentUrl(r.documentUrl);
    setFocusAreasText(r.focusAreas.join('\n'));
    setDeliverablesText(r.deliverables.join('\n'));
    setResearchStatus(r.researchStatus);
    setStatus(r.status);
    setDisplayOrder(r.displayOrder);
    setModalOpen(true);
  };

  const buildPayload = () => ({
      title,
      slug,
      tagline,
      category,
      description,
      longDescription,
      image,
      documentUrl,
      focusAreas: focusAreasText.split('\n').map((s) => s.trim()).filter(Boolean),
      deliverables: deliverablesText.split('\n').map((s) => s.trim()).filter(Boolean),
      researchStatus,
      status,
      displayOrder,
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = buildPayload();
    try {
      if (editing) {
        await adminFetch(`/api/admin/rnd/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        notify('success', `Updated R&D item "${title}".`);
      } else {
        await adminFetch('/api/admin/rnd', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        notify('success', `Added R&D item "${title}".`);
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
      await adminFetch(`/api/admin/rnd/${deleteTarget.id}`, { method: 'DELETE' });
      setDeleteTarget(null);
      notify('success', 'R&D item deleted.');
      await load();
      await onCmsMutated();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-extrabold text-2xl text-[#171133]">Research</h2>
          <p className="text-xs sm:text-sm text-[#625985]">
            Your research labs and the projects they are working on.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Research Project</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((r) => (
          <div key={r.id} className="rounded-2xl bg-white border border-[#E2DCF3] overflow-hidden flex flex-col justify-between">
            <div>
              {r.image && (
                <div className="h-32 bg-[#F8F6FC]">
                  <img src={r.image} alt={r.title} className="w-full h-full object-cover" />
                </div>
              )}
              <div className="p-4">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[11px] font-semibold uppercase text-[#433A63]">{r.category}</span>
                  <div className="flex items-center gap-1.5">
                    <StatusBadge status={r.researchStatus} />
                    <StatusBadge status={r.status} />
                  </div>
                </div>
                <h3 className="font-display font-bold text-base text-[#171133] mb-1">{r.title}</h3>
                <p className="text-xs text-[#625985] line-clamp-2">{r.description}</p>
              </div>
            </div>
            <div className="px-4 py-3 border-t border-[#E2DCF3] flex items-center justify-between">
              <span className="text-[11px] font-mono text-slate-500">#{r.indexLabel}</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openEdit(r)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-[#171133] bg-[#F2EEF9] hover:bg-[#5A3B8C] hover:text-white hover:text-white cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(r)}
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
        title={editing ? `Edit research: ${editing.title}` : 'Add a research project'}
        subtitle="Fill in the details. The preview on the right updates as you type."
        onClose={() => setModalOpen(false)}
        previewPath={editing?.slug ? `/departments/${editing.slug}` : '/rd'}
        collection="researchProjects"
        previewItem={modalOpen ? { ...buildPayload(), id: editing?.id ?? PREVIEW_NEW_ITEM_ID } : null}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Title *</label>
              <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputCls}>
                <option value="department">R&amp;D Department</option>
                <option value="research_project">Research Project</option>
                <option value="lab_track">Lab Track</option>
              </select>
            </div>
          </div>
          <div>
            <label className={labelCls}>Tagline</label>
            <input type="text" value={tagline} onChange={(e) => setTagline(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Short Description</label>
            <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Full Research Description</label>
            <textarea rows={3} value={longDescription} onChange={(e) => setLongDescription(e.target.value)} className={inputCls} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <MediaUrlField label="Research Image" value={image} onChange={setImage} filterType="image" />
            <MediaUrlField label="Research Document (PDF)" value={documentUrl} onChange={setDocumentUrl} filterType="document" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Focus Areas (one per line – press Enter between each)</label>
              <textarea rows={3} value={focusAreasText} onChange={(e) => setFocusAreasText(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Deliverables (one per line – press Enter between each)</label>
              <textarea rows={3} value={deliverablesText} onChange={(e) => setDeliverablesText(e.target.value)} className={inputCls} />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={labelCls}>Research Status</label>
              <select value={researchStatus} onChange={(e) => setResearchStatus(e.target.value)} className={inputCls}>
                <option value="Active">Active</option>
                <option value="In Lab">In Lab</option>
                <option value="Completed">Completed</option>
                <option value="Published">Published</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Who can see it?</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)} className={inputCls}>
                <option value="published">Live – visitors can see it</option>
                <option value="draft">Draft – hidden from visitors</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Position (1 = first)</label>
              <input type="number" value={displayOrder} onChange={(e) => setDisplayOrder(Number(e.target.value))} className={inputCls} />
            </div>
          </div>
          <div className="sticky bottom-0 -mx-5 sm:-mx-6 px-5 sm:px-6 py-3 bg-white border-t border-[#E2DCF3] flex justify-end gap-3">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl text-xs text-[#433A63] border border-[#DCD5F0] cursor-pointer">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] cursor-pointer">Save</button>
          </div>
        </form>
      </EditWithPreview>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete R&D Item?"
        message={`Delete "${deleteTarget?.title}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

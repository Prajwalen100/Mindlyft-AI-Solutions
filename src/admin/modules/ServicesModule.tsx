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
import type { CmsService } from '../../types/cms';

export function ServicesModule({
  onCmsMutated,
  notify,
}: {
  onCmsMutated: () => Promise<void>;
  notify: (type: 'success' | 'error' | 'info', text: string) => void;
}) {
  const [services, setServices] = useState<CmsService[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CmsService | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CmsService | null>(null);

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState('AI & Agents');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [featuresText, setFeaturesText] = useState('');
  const [benefitsText, setBenefitsText] = useState('');
  const [ctaText, setCtaText] = useState('Explore Department');
  const [ctaLink, setCtaLink] = useState('/departments/ai-lab');
  const [departmentSlug, setDepartmentSlug] = useState('ai-lab');
  const [status, setStatus] = useState('published');
  const [displayOrder, setDisplayOrder] = useState(1);

  const load = useCallback(async () => {
    try {
      const data = await adminFetch<{ services: CmsService[] }>('/api/admin/services');
      setServices(data.services);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to load services.');
    }
  }, [notify]);

  useEffect(() => {
    load();
  }, [load]);

  const openNew = () => {
    setEditing(null);
    setTitle('');
    setSlug('');
    setCategory('AI & Agents');
    setDescription('');
    setImage('');
    setFeaturesText('');
    setBenefitsText('');
    setCtaText('Explore Department');
    setCtaLink('/departments/ai-lab');
    setDepartmentSlug('ai-lab');
    setStatus('published');
    setDisplayOrder(services.length + 1);
    setModalOpen(true);
  };

  const openEdit = (s: CmsService) => {
    setEditing(s);
    setTitle(s.title);
    setSlug(s.slug);
    setCategory(s.category);
    setDescription(s.description);
    setImage(s.image);
    setFeaturesText(s.capabilities.join('\n'));
    setBenefitsText(s.benefits.join('\n'));
    setCtaText(s.ctaText);
    setCtaLink(s.ctaLink);
    setDepartmentSlug(s.departmentSlug);
    setStatus(s.status);
    setDisplayOrder(s.displayOrder);
    setModalOpen(true);
  };

  const buildPayload = () => ({
    title,
    slug,
    category,
    description,
    image,
    capabilities: featuresText.split('\n').map((s) => s.trim()).filter(Boolean),
    benefits: benefitsText.split('\n').map((s) => s.trim()).filter(Boolean),
    ctaText,
    ctaLink,
    departmentSlug,
    status,
    displayOrder,
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = buildPayload();
    try {
      if (editing) {
        await adminFetch(`/api/admin/services/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        notify('success', `Updated service "${title}".`);
      } else {
        await adminFetch('/api/admin/services', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        notify('success', `Added service "${title}".`);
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
      await adminFetch(`/api/admin/services/${deleteTarget.id}`, { method: 'DELETE' });
      setDeleteTarget(null);
      notify('success', 'Service deleted.');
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
          <h2 className="font-display font-extrabold text-2xl text-[#171133]">Services</h2>
          <p className="text-xs sm:text-sm text-[#625985]">
            Each service appears as a card on your website.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Service</span>
        </button>
      </div>

      <div className="rounded-2xl bg-white border border-[#E2DCF3] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2DCF3] text-[11px] font-semibold uppercase tracking-wider text-[#625985] bg-white/[0.02]">
                <th className="py-3 px-4">Position</th>
                <th className="py-3 px-4">Service</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Button text</th>
                <th className="py-3 px-4">Visible?</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E2F6] text-xs sm:text-sm">
              {services.map((s) => (
                <tr key={s.id} className="hover:bg-white/[0.02]">
                  <td className="py-3 px-4 font-mono text-xs text-[#433A63]">#{s.displayOrder}</td>
                  <td className="py-3 px-4 font-semibold text-[#171133]">{s.title}</td>
                  <td className="py-3 px-4 text-xs text-[#433A63]">{s.category}</td>
                  <td className="py-3 px-4 text-xs text-[#5A3B8C]">{s.ctaText}</td>
                  <td className="py-3 px-4"><StatusBadge status={s.status} /></td>
                  <td className="py-3 px-4 text-right space-x-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(s)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-[#171133] bg-[#F2EEF9] hover:bg-[#5A3B8C] hover:text-white hover:text-white cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(s)}
                      className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <EditWithPreview
        open={modalOpen}
        title={editing ? `Edit service: ${editing.title}` : 'Add a new service'}
        subtitle="Fill in the details. The preview on the right updates as you type."
        onClose={() => setModalOpen(false)}
        previewPath="/services"
        collection="services"
        previewItem={modalOpen ? { ...buildPayload(), id: editing?.id ?? PREVIEW_NEW_ITEM_ID } : null}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Service name *</label>
              <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Category</label>
              <input type="text" value={category} onChange={(e) => setCategory(e.target.value)} className={inputCls} />
            </div>
          </div>
          <div>
            <label className={labelCls}>Description</label>
            <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className={inputCls} />
          </div>
          <MediaUrlField label="Service Image" value={image} onChange={setImage} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>What is included (one per line – press Enter between each)</label>
              <textarea rows={4} value={featuresText} onChange={(e) => setFeaturesText(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Benefits for the client (one per line – press Enter between each)</label>
              <textarea rows={4} value={benefitsText} onChange={(e) => setBenefitsText(e.target.value)} className={inputCls} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Button text</label>
              <input type="text" value={ctaText} onChange={(e) => setCtaText(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Button goes to</label>
              <input type="text" value={ctaLink} onChange={(e) => setCtaLink(e.target.value)} className={inputCls} />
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
            <button type="submit" className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] cursor-pointer">Save Service</button>
          </div>
        </form>
      </EditWithPreview>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Service?"
        message={`Delete "${deleteTarget?.title}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

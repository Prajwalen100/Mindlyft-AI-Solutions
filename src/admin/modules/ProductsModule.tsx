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
import type { CmsProduct } from '../../types/cms';

export function ProductsModule({
  onCmsMutated,
  notify,
}: {
  onCmsMutated: () => Promise<void>;
  notify: (type: 'success' | 'error' | 'info', text: string) => void;
}) {
  const [products, setProducts] = useState<CmsProduct[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CmsProduct | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CmsProduct | null>(null);

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState('');
  const [badgeStatus, setBadgeStatus] = useState('Coming Soon');
  const [shortDescription, setShortDescription] = useState('');
  const [longDescription, setLongDescription] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [modulesText, setModulesText] = useState('');
  const [targetUsersText, setTargetUsersText] = useState('');
  const [productLink, setProductLink] = useState('');
  const [accentType, setAccentType] = useState<'purple' | 'blue' | 'gradient'>('gradient');
  const [status, setStatus] = useState('published');
  const [displayOrder, setDisplayOrder] = useState(1);

  const load = useCallback(async () => {
    try {
      const data = await adminFetch<{ products: CmsProduct[] }>('/api/admin/products');
      setProducts(data.products);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to load products.');
    }
  }, [notify]);

  useEffect(() => {
    load();
  }, [load]);

  const openNew = () => {
    setEditing(null);
    setName('');
    setSlug('');
    setCategory('Enterprise AI Platform');
    setBadgeStatus('Live');
    setShortDescription('');
    setLongDescription('');
    setLogoUrl('/assets/mindlyft-mark.png');
    setBannerUrl('');
    setVideoUrl('');
    setModulesText('');
    setTargetUsersText('');
    setProductLink('');
    setAccentType('gradient');
    setStatus('published');
    setDisplayOrder(products.length + 1);
    setModalOpen(true);
  };

  const openEdit = (p: CmsProduct) => {
    setEditing(p);
    setName(p.name);
    setSlug(p.slug);
    setCategory(p.category);
    setBadgeStatus(p.badgeStatus);
    setShortDescription(p.shortDescription);
    setLongDescription(p.longDescription);
    setLogoUrl(p.logoUrl);
    setBannerUrl(p.bannerUrl);
    setVideoUrl(p.videoUrl);
    setModulesText(p.modules.join('\n'));
    setTargetUsersText(p.targetUsers.join(', '));
    setProductLink(p.productLink);
    setAccentType(p.accentType || 'gradient');
    setStatus(p.status);
    setDisplayOrder(p.displayOrder);
    setModalOpen(true);
  };

  const buildPayload = () => {
    const modules = modulesText.split('\n').map((s) => s.trim()).filter(Boolean);
    const targetUsers = targetUsersText.split(',').map((s) => s.trim()).filter(Boolean);
    return {
      name,
      slug,
      category,
      badgeStatus,
      shortDescription,
      longDescription,
      logoUrl,
      bannerUrl,
      videoUrl,
      modules,
      targetUsers,
      productLink: productLink || `/products/${slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      accentType,
      status,
      displayOrder,
    };
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = buildPayload();
    try {
      if (editing) {
        await adminFetch(`/api/admin/products/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        notify('success', `Updated product "${name}".`);
      } else {
        await adminFetch('/api/admin/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        notify('success', `Created product "${name}".`);
      }
      setModalOpen(false);
      await load();
      await onCmsMutated();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Save failed.');
    }
  };

  const togglePublish = async (p: CmsProduct) => {
    const next = p.status === 'published' ? 'draft' : 'published';
    try {
      await adminFetch(`/api/admin/products/${p.id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: next }),
      });
      notify('success', `"${p.name}" ${next === 'published' ? 'published' : 'unpublished'}.`);
      await load();
      await onCmsMutated();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminFetch(`/api/admin/products/${deleteTarget.id}`, { method: 'DELETE' });
      setDeleteTarget(null);
      notify('success', 'Product deleted.');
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
          <h2 className="font-display font-extrabold text-2xl text-[#171133]">Products</h2>
          <p className="text-xs sm:text-sm text-[#625985]">
            Your software products, with their logos, images and features.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Product</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {products.map((p) => (
          <div key={p.id} className="rounded-2xl bg-white border border-[#E2DCF3] p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[11px] font-semibold text-[#433A63]">{p.category}</span>
                <StatusBadge status={p.status} />
              </div>
              <h3 className="font-display font-bold text-lg text-[#171133] mb-1">{p.name}</h3>
              <p className="text-xs text-[#625985] line-clamp-2 mb-3">{p.shortDescription}</p>
              <div className="text-[11px] text-[#433A63] space-y-1 mb-4">
                {p.modules.slice(0, 3).map((m) => (
                  <div key={m} className="truncate">• {m}</div>
                ))}
              </div>
            </div>
            <div className="pt-3 border-t border-[#E2DCF3] flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => togglePublish(p)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                  p.status === 'published'
                    ? 'bg-amber-50 text-amber-700'
                    : 'bg-emerald-50 text-emerald-700'
                }`}
              >
                {p.status === 'published' ? 'Unpublish' : 'Publish'}
              </button>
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
        title={editing ? `Edit product: ${editing.name}` : 'Add a new product'}
        subtitle="Fill in the details. The preview on the right updates as you type."
        onClose={() => setModalOpen(false)}
        previewPath={editing?.slug ? `/products/${editing.slug}` : '/products'}
        collection="products"
        previewItem={modalOpen ? { ...buildPayload(), id: editing?.id ?? PREVIEW_NEW_ITEM_ID } : null}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Product Name *</label>
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Web address ending</label>
              <input type="text" value={slug} onChange={(e) => setSlug(e.target.value)} className={inputCls} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Category</label>
              <input type="text" value={category} onChange={(e) => setCategory(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Badge Label</label>
              <input type="text" value={badgeStatus} onChange={(e) => setBadgeStatus(e.target.value)} placeholder="Coming Soon / Live" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Who can see it?</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)} className={inputCls}>
                <option value="published">Live – visitors can see it</option>
                <option value="draft">Draft – hidden from visitors</option>
              </select>
            </div>
          </div>
          <div>
            <label className={labelCls}>Short Description</label>
            <textarea rows={2} value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Long Description</label>
            <textarea rows={3} value={longDescription} onChange={(e) => setLongDescription(e.target.value)} className={inputCls} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <MediaUrlField label="Product Logo" value={logoUrl} onChange={setLogoUrl} />
            <MediaUrlField label="Product Banner" value={bannerUrl} onChange={setBannerUrl} />
          </div>
          <MediaUrlField label="Product Demo Video" value={videoUrl} onChange={setVideoUrl} filterType="video" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Features (one per line – press Enter between each)</label>
              <textarea rows={4} value={modulesText} onChange={(e) => setModulesText(e.target.value)} className={inputCls} />
            </div>
            <div className="space-y-3">
              <div>
                <label className={labelCls}>Who it is for (separate with commas)</label>
                <input type="text" value={targetUsersText} onChange={(e) => setTargetUsersText(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Product Link</label>
                <input type="text" value={productLink} onChange={(e) => setProductLink(e.target.value)} className={inputCls} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={labelCls}>Accent</label>
                  <select value={accentType} onChange={(e) => setAccentType(e.target.value as 'purple' | 'blue' | 'gradient')} className={inputCls}>
                    <option value="gradient">Gradient</option>
                    <option value="purple">Purple</option>
                    <option value="blue">Blue</option>
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Position (1 = first)</label>
                  <input type="number" value={displayOrder} onChange={(e) => setDisplayOrder(Number(e.target.value))} className={inputCls} />
                </div>
              </div>
            </div>
          </div>
          <div className="sticky bottom-0 -mx-5 sm:-mx-6 px-5 sm:px-6 py-3 bg-white border-t border-[#E2DCF3] flex justify-end gap-3">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl text-xs text-[#433A63] border border-[#DCD5F0] cursor-pointer">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] cursor-pointer">Save Product</button>
          </div>
        </form>
      </EditWithPreview>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Product?"
        message={`Delete "${deleteTarget?.name}" permanently?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

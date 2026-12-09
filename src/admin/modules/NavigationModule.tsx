import React, { useCallback, useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Edit3, Eye, EyeOff, Plus, Save, Trash2 } from 'lucide-react';
import { adminFetch } from '../adminApi';
import {
  AdminModal,
  ConfirmDialog,
  MediaUrlField,
  inputCls,
  labelCls,
} from '../components/AdminUi';
import type { CmsNavItem, GlobalSettings } from '../../types/cms';

export function NavigationModule({
  onCmsMutated,
  notify,
}: {
  onCmsMutated: () => Promise<void>;
  notify: (type: 'success' | 'error' | 'info', text: string) => void;
}) {
  const [items, setItems] = useState<CmsNavItem[]>([]);
  const [settings, setSettings] = useState<GlobalSettings | null>(null);
  const [locationTab, setLocationTab] = useState<'header' | 'footer_company' | 'footer_legal'>('header');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CmsNavItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CmsNavItem | null>(null);

  const [label, setLabel] = useState('');
  const [url, setUrl] = useState('');
  const [parentId, setParentId] = useState<string>('');
  const [isExternal, setIsExternal] = useState(false);
  const [openInNewTab, setOpenInNewTab] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  const load = useCallback(async () => {
    try {
      const [navRes, setRes] = await Promise.all([
        adminFetch<{ items: CmsNavItem[] }>('/api/admin/navigation'),
        adminFetch<{ settings: GlobalSettings }>('/api/admin/settings'),
      ]);
      setItems(navRes.items);
      setSettings(setRes.settings);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to load navigation.');
    }
  }, [notify]);

  useEffect(() => {
    load();
  }, [load]);

  const openNew = () => {
    setEditing(null);
    setLabel('');
    setUrl('/');
    setParentId('');
    setIsExternal(false);
    setOpenInNewTab(false);
    setIsVisible(true);
    setModalOpen(true);
  };

  const openEdit = (n: CmsNavItem) => {
    setEditing(n);
    setLabel(n.label);
    setUrl(n.url);
    setParentId(n.parentId ? String(n.parentId) : '');
    setIsExternal(n.isExternal);
    setOpenInNewTab(n.openInNewTab);
    setIsVisible(n.isVisible);
    setModalOpen(true);
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      location: locationTab,
      parentId: parentId ? Number(parentId) : null,
      label,
      url,
      isExternal,
      openInNewTab,
      isVisible,
    };
    try {
      if (editing) {
        await adminFetch(`/api/admin/navigation/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        notify('success', `Updated menu item "${label}".`);
      } else {
        await adminFetch('/api/admin/navigation', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        notify('success', `Added menu item "${label}".`);
      }
      setModalOpen(false);
      await load();
      await onCmsMutated();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Save failed.');
    }
  };

  const toggleVisibility = async (n: CmsNavItem) => {
    try {
      await adminFetch(`/api/admin/navigation/${n.id}`, {
        method: 'PUT',
        body: JSON.stringify({ isVisible: !n.isVisible }),
      });
      await load();
      await onCmsMutated();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Toggle failed.');
    }
  };

  const moveItem = async (idx: number, dir: -1 | 1) => {
    const locItems = items.filter((i) => i.location === locationTab);
    const target = idx + dir;
    if (target < 0 || target >= locItems.length) return;
    const copy = [...locItems];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    try {
      await adminFetch('/api/admin/navigation/reorder', {
        method: 'PUT',
        body: JSON.stringify({ orderedIds: copy.map((i) => i.id) }),
      });
      await load();
      await onCmsMutated();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Reorder failed.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminFetch(`/api/admin/navigation/${deleteTarget.id}`, { method: 'DELETE' });
      setDeleteTarget(null);
      notify('success', 'Menu item deleted.');
      await load();
      await onCmsMutated();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const saveHeaderControls = async () => {
    if (!settings) return;
    try {
      await adminFetch('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify({
          logoUrl: settings.logoUrl,
          headerSettings: settings.headerSettings,
        }),
      });
      notify('success', 'Header logo, Login button, and CTA settings updated!');
      await onCmsMutated();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to update header controls.');
    }
  };

  const currentItems = items.filter((i) => i.location === locationTab);
  const topLevelOptions = currentItems.filter((i) => !i.parentId && (!editing || i.id !== editing.id));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-extrabold text-2xl text-[#171133]">Menus</h2>
          <p className="text-xs sm:text-sm text-[#625985]">
            The links at the top of your website and in the footer.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Menu Item</span>
        </button>
      </div>

      {/* Location Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'header', label: 'Header Navigation' },
          { id: 'footer_company', label: 'Footer · Company Links' },
          { id: 'footer_legal', label: 'Footer · Legal & Portal' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setLocationTab(t.id as 'header' | 'footer_company' | 'footer_legal')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
              locationTab === t.id
                ? 'bg-[#EAE3F9] border-[#7C63BA] text-[#171133]'
                : 'bg-white border-[#E2DCF3] text-[#625985] hover:text-[#171133]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Menu Items List */}
      <div className="space-y-2.5">
        {currentItems.map((n, idx) => {
          const parent = n.parentId ? currentItems.find((p) => p.id === n.parentId) : null;
          return (
            <div
              key={n.id}
              className="rounded-xl bg-white border border-[#E2DCF3] px-4 py-3 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-mono text-xs text-[#433A63]">#{idx + 1}</span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-[#171133]">{n.label}</span>
                    {parent && (
                      <span className="text-[11px] px-2 py-0.5 rounded bg-[#F2EEF9] text-[#5A3B8C]">
                        Submenu of {parent.label}
                      </span>
                    )}
                    {n.isExternal && (
                      <span className="text-[10px] px-2 py-0.5 rounded bg-[#F2EEF9] text-[#433A63]">
                        External
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-mono text-[#625985] truncate">{n.url}</div>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => moveItem(idx, -1)}
                  disabled={idx === 0}
                  className="p-1.5 rounded-lg text-[#433A63] hover:bg-[#F2EEF9] disabled:opacity-30 cursor-pointer"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => moveItem(idx, 1)}
                  disabled={idx === currentItems.length - 1}
                  className="p-1.5 rounded-lg text-[#433A63] hover:bg-[#F2EEF9] disabled:opacity-30 cursor-pointer"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => toggleVisibility(n)}
                  className="p-1.5 rounded-lg text-[#433A63] hover:bg-[#F2EEF9] cursor-pointer"
                >
                  {n.isVisible ? <Eye className="w-4 h-4 text-emerald-700" /> : <EyeOff className="w-4 h-4 text-slate-500" />}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(n)}
                  className="p-1.5 rounded-lg text-[#171133] bg-[#F2EEF9] hover:bg-[#5A3B8C] hover:text-white hover:text-white cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(n)}
                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Header Logo, Login Button, CTA Button */}
      {settings && (
        <div className="rounded-2xl bg-white border border-[#E2DCF3] p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[#E2DCF3] pb-3">
            <h3 className="font-display font-bold text-base text-[#171133]">
              Website Logo, Login Button &amp; Header CTA
            </h3>
            <button
              type="button"
              onClick={saveHeaderControls}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save top bar settings</span>
            </button>
          </div>

          <MediaUrlField
            label="Website Logo"
            value={settings.logoUrl}
            onChange={(val) => setSettings({ ...settings, logoUrl: val })}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Login Button Label</label>
              <input
                type="text"
                value={settings.headerSettings?.loginLabel || 'Login'}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    headerSettings: { ...settings.headerSettings, loginLabel: e.target.value },
                  })
                }
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Login button goes to</label>
              <input
                type="text"
                value={settings.headerSettings?.loginUrl || '/login'}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    headerSettings: { ...settings.headerSettings, loginUrl: e.target.value },
                  })
                }
                className={inputCls}
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="inline-flex items-center gap-2 text-xs text-[#433A63] cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.headerSettings?.loginVisible !== false}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      headerSettings: { ...settings.headerSettings, loginVisible: e.target.checked },
                    })
                  }
                />
                <span>Show Login Button</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Highlighted button text (top right)</label>
              <input
                type="text"
                value={settings.headerSettings?.ctaLabel || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    headerSettings: { ...settings.headerSettings, ctaLabel: e.target.value },
                  })
                }
                placeholder="e.g. Start a Project"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Highlighted button goes to</label>
              <input
                type="text"
                value={settings.headerSettings?.ctaUrl || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    headerSettings: { ...settings.headerSettings, ctaUrl: e.target.value },
                  })
                }
                placeholder="/portfolio or collab:Project"
                className={inputCls}
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="inline-flex items-center gap-2 text-xs text-[#433A63] cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(settings.headerSettings?.ctaVisible)}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      headerSettings: { ...settings.headerSettings, ctaVisible: e.target.checked },
                    })
                  }
                />
                <span>Show the highlighted button</span>
              </label>
            </div>
          </div>
        </div>
      )}

      <AdminModal open={modalOpen} title={editing ? `Edit Menu Item: ${editing.label}` : 'Add Menu Item'} onClose={() => setModalOpen(false)} maxWidth="max-w-lg">
        <form onSubmit={handleSaveItem} className="space-y-4">
          <div>
            <label className={labelCls}>Menu Label *</label>
            <input type="text" required value={label} onChange={(e) => setLabel(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Link goes to *</label>
            <input type="text" required value={url} onChange={(e) => setUrl(e.target.value)} placeholder="/services or https://..." className={inputCls} />
          </div>
          {locationTab === 'header' && (
            <div>
              <label className={labelCls}>Show inside a dropdown? (optional)</label>
              <select value={parentId} onChange={(e) => setParentId(e.target.value)} className={inputCls}>
                <option value="">None (Top-Level Link)</option>
                {topLevelOptions.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="flex flex-wrap gap-4">
            <label className="inline-flex items-center gap-2 text-xs text-[#433A63] cursor-pointer">
              <input type="checkbox" checked={isVisible} onChange={(e) => setIsVisible(e.target.checked)} />
              <span>Visible</span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs text-[#433A63] cursor-pointer">
              <input type="checkbox" checked={isExternal} onChange={(e) => setIsExternal(e.target.checked)} />
              <span>External Link</span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs text-[#433A63] cursor-pointer">
              <input type="checkbox" checked={openInNewTab} onChange={(e) => setOpenInNewTab(e.target.checked)} />
              <span>Open in New Tab</span>
            </label>
          </div>
          <div className="pt-3 border-t border-[#E2DCF3] flex justify-end gap-3">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl text-xs text-[#433A63] border border-[#DCD5F0] cursor-pointer">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] cursor-pointer">Save link</button>
          </div>
        </form>
      </AdminModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Menu Item?"
        message={`Remove "${deleteTarget?.label}" from navigation?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

import React, { useCallback, useEffect, useState } from 'react';
import { ExternalLink, Globe, Save } from 'lucide-react';
import { adminFetch } from '../adminApi';
import { MediaUrlField, StatusBadge, inputCls, labelCls } from '../components/AdminUi';
import type { GlobalSettings } from '../../types/cms';

interface SeoRecordRow {
  pageId: number;
  pageTitle: string;
  slug: string;
  pageStatus: string;
  seoTitle: string;
  metaDescription: string;
  ogImage: string;
  socialTitle: string;
  socialDescription: string;
  canonicalUrl: string;
  robotsIndex: string;
}

export function SeoModule({
  onCmsMutated,
  notify,
}: {
  onCmsMutated: () => Promise<void>;
  notify: (type: 'success' | 'error' | 'info', text: string) => void;
}) {
  const [records, setRecords] = useState<SeoRecordRow[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await adminFetch<{ seoRecords: SeoRecordRow[] }>('/api/admin/seo');
      setRecords(data.seoRecords);
      setSelectedId((prev) => prev ?? data.seoRecords[0]?.pageId ?? null);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to load SEO records.');
    }
  }, [notify]);

  useEffect(() => {
    load();
  }, [load]);

  const current = records.find((r) => r.pageId === selectedId) || null;

  const updateCurrent = (patch: Partial<SeoRecordRow>) => {
    if (!current) return;
    setRecords((prev) =>
      prev.map((r) => (r.pageId === current.pageId ? { ...r, ...patch } : r))
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!current) return;
    setSaving(true);
    try {
      await adminFetch(`/api/admin/seo/${current.pageId}`, {
        method: 'PUT',
        body: JSON.stringify(current),
      });
      notify('success', `Saved SEO settings for "${current.pageTitle}".`);
      await onCmsMutated();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save SEO.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-extrabold text-2xl text-[#171133]">Show up on Google</h2>
          <p className="text-xs sm:text-sm text-[#625985]">
            Choose how each page looks in Google results and when shared on social media.
          </p>
        </div>
        <a
          href="/sitemap.xml"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-[#433A63] bg-[#F2EEF9] hover:bg-[#E7E0F6] border border-[#DCD5F0]"
        >
          <Globe className="w-3.5 h-3.5" />
          <span>View Dynamic Sitemap.xml</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-2">
          {records.map((r) => (
            <button
              key={r.pageId}
              type="button"
              onClick={() => setSelectedId(r.pageId)}
              className={`w-full rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                selectedId === r.pageId
                  ? 'bg-[#EAE3F9] border-[#7C63BA] text-[#171133]'
                  : 'bg-white border-[#E2DCF3] text-[#433A63] hover:border-white/25'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-sm truncate">{r.pageTitle}</span>
                <StatusBadge status={r.robotsIndex} />
              </div>
              <div className="text-xs font-mono text-[#433A63] mt-0.5 truncate">{r.slug}</div>
            </button>
          ))}
        </div>

        <div className="lg:col-span-8">
          {current && (
            <form
              onSubmit={handleSave}
              className="rounded-2xl bg-white border border-[#E2DCF3] p-6 space-y-4"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#E2DCF3]">
                <div>
                  <h3 className="font-display font-bold text-lg text-[#171133]">
                    SEO for {current.pageTitle}
                  </h3>
                  <div className="text-xs font-mono text-[#433A63]">{current.slug}</div>
                </div>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{saving ? 'Saving...' : 'Save SEO'}</span>
                </button>
              </div>

              <div>
                <label className={labelCls}>Title shown on Google</label>
                <input
                  type="text"
                  value={current.seoTitle}
                  onChange={(e) => updateCurrent({ seoTitle: e.target.value })}
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>Description shown on Google</label>
                <textarea
                  rows={3}
                  value={current.metaDescription}
                  onChange={(e) => updateCurrent({ metaDescription: e.target.value })}
                  className={inputCls}
                />
              </div>

              <MediaUrlField
                label="Open Graph (OG) Image"
                value={current.ogImage}
                onChange={(val) => updateCurrent({ ogImage: val })}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Title when shared on social media</label>
                  <input
                    type="text"
                    value={current.socialTitle}
                    onChange={(e) => updateCurrent({ socialTitle: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Show this page on Google?</label>
                  <select
                    value={current.robotsIndex}
                    onChange={(e) => updateCurrent({ robotsIndex: e.target.value })}
                    className={inputCls}
                  >
                    <option value="index">Index (Allow search engines &amp; sitemap)</option>
                    <option value="noindex">Noindex (Exclude from search &amp; sitemap)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className={labelCls}>Description when shared on social media</label>
                <textarea
                  rows={2}
                  value={current.socialDescription}
                  onChange={(e) => updateCurrent({ socialDescription: e.target.value })}
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>Main address of this page (advanced – usually leave empty)</label>
                <input
                  type="text"
                  value={current.canonicalUrl}
                  onChange={(e) => updateCurrent({ canonicalUrl: e.target.value })}
                  className={inputCls}
                />
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export function GlobalSettingsModule({
  onCmsMutated,
  notify,
}: {
  onCmsMutated: () => Promise<void>;
  notify: (type: 'success' | 'error' | 'info', text: string) => void;
}) {
  const [settings, setSettings] = useState<GlobalSettings | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await adminFetch<{ settings: GlobalSettings }>('/api/admin/settings');
      setSettings(data.settings);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to load global settings.');
    }
  }, [notify]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      await adminFetch('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(settings),
      });
      notify('success', 'Global website settings saved and applied live!');
      await onCmsMutated();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  if (!settings) {
    return <div className="py-12 text-center text-xs text-[#625985]">Loading settings...</div>;
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-extrabold text-2xl text-[#171133]">Company Details</h2>
          <p className="text-xs sm:text-sm text-[#625985]">
            Your company name, logo, contact details, social media and legal pages. Shown across the whole website.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save Global Settings'}</span>
        </button>
      </div>

      <div className="rounded-2xl bg-white border border-[#E2DCF3] p-6 space-y-5">
        <h3 className="font-display font-bold text-base text-[#171133] border-b border-[#E2DCF3] pb-2">
          Brand Identity
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Website Name</label>
            <input
              type="text"
              value={settings.siteName}
              onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Tagline</label>
            <input
              type="text"
              value={settings.siteTagline}
              onChange={(e) => setSettings({ ...settings, siteTagline: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <MediaUrlField
            label="Website Logo"
            value={settings.logoUrl}
            onChange={(val) => setSettings({ ...settings, logoUrl: val })}
          />
          <MediaUrlField
            label="Favicon"
            value={settings.faviconUrl}
            onChange={(val) => setSettings({ ...settings, faviconUrl: val })}
          />
        </div>
      </div>

      <div className="rounded-2xl bg-white border border-[#E2DCF3] p-6 space-y-5">
        <h3 className="font-display font-bold text-base text-[#171133] border-b border-[#E2DCF3] pb-2">
          Contact &amp; Social Media
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Contact Email</label>
            <input
              type="email"
              value={settings.contactEmail}
              onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Contact Number</label>
            <input
              type="text"
              value={settings.contactNumber}
              onChange={(e) => setSettings({ ...settings, contactNumber: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>
        <div>
          <label className={labelCls}>Company Address</label>
          <input
            type="text"
            value={settings.companyAddress}
            onChange={(e) => setSettings({ ...settings, companyAddress: e.target.value })}
            className={inputCls}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>LinkedIn URL</label>
            <input
              type="text"
              value={settings.socialLinks?.linkedin || ''}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  socialLinks: { ...settings.socialLinks, linkedin: e.target.value },
                })
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Instagram URL</label>
            <input
              type="text"
              value={settings.socialLinks?.instagram || ''}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  socialLinks: { ...settings.socialLinks, instagram: e.target.value },
                })
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Facebook URL</label>
            <input
              type="text"
              value={settings.socialLinks?.facebook || ''}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  socialLinks: { ...settings.socialLinks, facebook: e.target.value },
                })
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>YouTube URL</label>
            <input
              type="text"
              value={settings.socialLinks?.youtube || ''}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  socialLinks: { ...settings.socialLinks, youtube: e.target.value },
                })
              }
              className={inputCls}
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-white border border-[#E2DCF3] p-6 space-y-5">
        <h3 className="font-display font-bold text-base text-[#171133] border-b border-[#E2DCF3] pb-2">
          Footer, Analytics &amp; Legal Links
        </h3>
        <div>
          <label className={labelCls}>Footer Brand Description</label>
          <textarea
            rows={2}
            value={settings.footerDescription}
            onChange={(e) => setSettings({ ...settings, footerDescription: e.target.value })}
            className={inputCls}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Footer Copyright Notice</label>
            <input
              type="text"
              value={settings.footerCopyright}
              onChange={(e) => setSettings({ ...settings, footerCopyright: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Google Analytics Measurement ID (e.g. G-XXXXXXXXXX)</label>
            <input
              type="text"
              value={settings.analyticsId}
              onChange={(e) => setSettings({ ...settings, analyticsId: e.target.value })}
              placeholder="G-XXXXXXXXXX"
              className={inputCls}
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className={labelCls}>Privacy Policy URL</label>
            <input
              type="text"
              value={settings.privacyUrl}
              onChange={(e) => setSettings({ ...settings, privacyUrl: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Terms URL</label>
            <input
              type="text"
              value={settings.termsUrl}
              onChange={(e) => setSettings({ ...settings, termsUrl: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Cookie Policy URL</label>
            <input
              type="text"
              value={settings.cookiesUrl}
              onChange={(e) => setSettings({ ...settings, cookiesUrl: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>
      </div>
    </form>
  );
}

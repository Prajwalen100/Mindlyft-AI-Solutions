import React, { useCallback, useEffect, useState } from 'react';
import {
  Check,
  Copy,
  FileText,
  Film,
  Loader2,
  RefreshCw,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { adminFetch } from '../adminApi';
import { AdminModal, ConfirmDialog, fileToBase64, inputCls } from '../components/AdminUi';
import type { MediaLibraryItem } from '../../types/cms';

export function MediaLibraryModule({
  notify,
}: {
  notify: (type: 'success' | 'error' | 'info', text: string) => void;
}) {
  const [items, setItems] = useState<MediaLibraryItem[]>([]);
  const [search, setSearch] = useState('');
  const [folder, setFolder] = useState('all');
  const [uploadFolder, setUploadFolder] = useState('general');
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [previewItem, setPreviewItem] = useState<MediaLibraryItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MediaLibraryItem | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await adminFetch<{ media: MediaLibraryItem[] }>(
        `/api/admin/media?search=${encodeURIComponent(search)}&folder=${encodeURIComponent(folder)}`
      );
      setItems(data.media);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to load media library.');
    }
  }, [search, folder, notify]);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>, replaceId?: number) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const dataBase64 = await fileToBase64(file);
      await adminFetch('/api/admin/media/upload', {
        method: 'POST',
        body: JSON.stringify({
          filename: file.name,
          mimeType: file.type || 'application/octet-stream',
          dataBase64,
          folder: uploadFolder || 'general',
          replaceId,
        }),
      });
      notify('success', replaceId ? `Replaced file with "${file.name}".` : `Uploaded "${file.name}".`);
      await load();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleCopy = async (item: MediaLibraryItem) => {
    try {
      await navigator.clipboard.writeText(item.url);
      setCopiedId(item.id);
      notify('info', `Copied URL: ${item.url}`);
      window.setTimeout(() => setCopiedId(null), 1500);
    } catch {
      notify('info', item.url);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminFetch(`/api/admin/media/${deleteTarget.id}`, { method: 'DELETE' });
      setDeleteTarget(null);
      notify('success', 'Media asset deleted.');
      await load();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const folders = ['all', ...Array.from(new Set(items.map((i) => i.folder)))];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-extrabold text-2xl text-[#171133]">Images &amp; Files</h2>
          <p className="text-xs sm:text-sm text-[#625985]">
            Upload pictures, videos and documents (up to 25 MB each) to use anywhere on your website.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <input
            type="text"
            value={uploadFolder}
            onChange={(e) => setUploadFolder(e.target.value)}
            placeholder="Target folder..."
            className="w-32 px-3 py-2 rounded-xl bg-white border border-[#DCD5F0] text-xs text-[#171133]"
          />
          <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] cursor-pointer hover:brightness-110">
            {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            <span>{uploading ? 'Uploading...' : 'Upload File'}</span>
            <input
              type="file"
              accept="image/*,video/mp4,video/webm,.pdf,.doc,.docx,.txt"
              className="hidden"
              onChange={(e) => handleUpload(e)}
            />
          </label>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[#625985] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search media by filename..."
            className={`${inputCls} pl-9`}
          />
        </div>
        <select
          value={folder}
          onChange={(e) => setFolder(e.target.value)}
          className="px-3 py-2 rounded-xl bg-white border border-[#DCD5F0] text-xs text-[#171133]"
        >
          {folders.map((f) => (
            <option key={f} value={f}>
              Folder: {f}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {items.map((m) => (
          <div
            key={m.id}
            className="rounded-2xl bg-white border border-[#E2DCF3] overflow-hidden flex flex-col justify-between"
          >
            <button
              type="button"
              onClick={() => setPreviewItem(m)}
              className="h-36 bg-[#F8F6FC] flex items-center justify-center overflow-hidden cursor-pointer w-full"
            >
              {m.mediaType === 'image' ? (
                <img src={m.url} alt={m.altText || m.originalName} className="w-full h-full object-cover" />
              ) : m.mediaType === 'video' ? (
                <Film className="w-10 h-10 text-[#433A63]" />
              ) : (
                <FileText className="w-10 h-10 text-[#5A3B8C]" />
              )}
            </button>
            <div className="p-3.5 space-y-2">
              <div>
                <div className="text-xs font-semibold text-[#171133] truncate">{m.originalName}</div>
                <div className="text-[11px] text-[#625985]">
                  {m.folder} · {m.mediaType}
                  {m.sizeBytes > 0 ? ` · ${Math.round(m.sizeBytes / 1024)} KB` : ''}
                </div>
              </div>
              <div className="flex items-center justify-between gap-1 pt-2 border-t border-[#E2DCF3]">
                <button
                  type="button"
                  onClick={() => handleCopy(m)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold text-[#433A63] bg-white/5 hover:bg-[#E7E0F6] cursor-pointer"
                >
                  {copiedId === m.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedId === m.id ? 'Copied' : 'Copy URL'}</span>
                </button>
                <div className="flex items-center gap-1">
                  <label
                    title="Replace File"
                    className="p-1.5 rounded-lg text-[#433A63] hover:text-[#171133] hover:bg-[#F2EEF9] cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <input
                      type="file"
                      accept="image/*,video/mp4,video/webm,.pdf"
                      className="hidden"
                      onChange={(e) => handleUpload(e, m.id)}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(m)}
                    title="Delete File"
                    className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <AdminModal
        open={Boolean(previewItem)}
        title={previewItem?.originalName || 'Media Preview'}
        subtitle={previewItem?.url}
        onClose={() => setPreviewItem(null)}
        maxWidth="max-w-2xl"
      >
        {previewItem && (
          <div className="space-y-4">
            <div className="rounded-xl overflow-hidden bg-black border border-[#E2DCF3] flex items-center justify-center max-h-[420px]">
              {previewItem.mediaType === 'image' ? (
                <img src={previewItem.url} alt={previewItem.originalName} className="max-h-[400px] object-contain" />
              ) : previewItem.mediaType === 'video' ? (
                <video src={previewItem.url} controls className="max-h-[400px] w-full" />
              ) : (
                <a
                  href={previewItem.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-12 text-sm text-[#433A63] underline"
                >
                  Open Document ({previewItem.originalName})
                </a>
              )}
            </div>
            <div className="text-xs font-mono text-[#433A63] bg-[#F8F6FC] p-3 rounded-xl border border-[#E2DCF3] break-all">
              {previewItem.url}
            </div>
          </div>
        )}
      </AdminModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Media File?"
        message={`Delete "${deleteTarget?.originalName}" from the Media Library?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

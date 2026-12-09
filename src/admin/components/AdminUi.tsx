import React, { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  CheckCircle2,
  FolderOpen,
  HelpCircle,
  Image as ImageIcon,
  Lightbulb,
  Loader2,
  Search,
  Upload,
  X,
} from 'lucide-react';
import { adminFetch } from '../adminApi';
import type { MediaLibraryItem } from '../../types/cms';

export interface ToastMessage {
  id: number;
  type: 'success' | 'error' | 'info';
  text: string;
}

export function ToastBanner({
  toasts,
  onDismiss,
}: {
  toasts: ToastMessage[];
  onDismiss: (id: number) => void;
}) {
  if (toasts.length === 0) return null;
  return (
    <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className={`pointer-events-auto flex items-start gap-3 rounded-xl px-4 py-3 text-xs sm:text-sm font-medium shadow-2xl border backdrop-blur-md ${
            t.type === 'error'
              ? 'bg-red-50 border-red-500/40 text-red-900'
              : t.type === 'info'
                ? 'bg-white/95 border-[#C7B8EA] text-[#171133]'
                : 'bg-emerald-50 border-emerald-200 text-emerald-900'
          }`}
        >
          {t.type === 'error' ? (
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          )}
          <span className="flex-1 leading-snug">{t.text}</span>
          <button
            type="button"
            onClick={() => onDismiss(t.id)}
            className="text-[#171133]/60 hover:text-[#171133] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

/** Plain-language names for statuses, so nobody has to know what "draft" means. */
const FRIENDLY_STATUS: Record<string, { label: string; hint: string }> = {
  published: { label: 'Live on website', hint: 'Visitors can see this.' },
  live: { label: 'Live on website', hint: 'Visitors can see this.' },
  draft: { label: 'Draft – not visible', hint: 'Only admins can see this until it is published.' },
  hidden: { label: 'Hidden', hint: 'Not shown in menus or lists on the website.' },
  scheduled: { label: 'Scheduled', hint: 'Will go live automatically at the chosen time.' },
  deleted: { label: 'In trash', hint: 'Deleted. Can be restored.' },
};

export function StatusBadge({ status }: { status: string }) {
  const s = status.toLowerCase();
  const cls =
    s === 'published' || s === 'active' || s === 'upcoming' || s === 'live' || s === 'success'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : s === 'draft' || s === 'coming soon' || s === 'in lab'
        ? 'bg-amber-50 text-amber-800 border-amber-200'
        : s === 'hidden' || s === 'scheduled' || s === 'completed'
          ? 'bg-[#EAE3F9] text-[#433A63] border-[#C7B8EA]'
          : 'bg-rose-50 text-rose-700 border-rose-200';
  const friendly = FRIENDLY_STATUS[s];

  return (
    <span
      title={friendly?.hint}
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${
        friendly ? '' : 'capitalize'
      } ${cls}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />
      {friendly?.label || status}
    </span>
  );
}

/** Small grey explanation shown under a form field. */
export function FieldHint({ children }: { children: React.ReactNode }) {
  return <p className="mt-1 text-xs text-[#625985] leading-snug">{children}</p>;
}

interface HelpContent {
  what: string;
  steps: string[];
}

/** One plain-language explanation per admin screen. */
export const HELP_CONTENT: Record<string, HelpContent> = {
  pages: {
    what: 'Every page of your website is listed here. Each page is built from blocks (called "sections") stacked on top of each other, like a banner, a text block or a photo gallery.',
    steps: [
      'Click a page to see the blocks it is made of.',
      'Use "Add Section" to add a new block, or the arrows to change the order.',
      'Changes are saved as a Draft first. Press "Publish" when you are happy and want visitors to see them.',
    ],
  },
  sections: {
    what: 'A page is made of blocks stacked from top to bottom. Here you can add, edit, hide or reorder those blocks.',
    steps: [
      'Pick the page you want to change.',
      'Edit a block, or add a new one with "Add Section".',
      'Press "Preview" to check it, then "Publish" to make it live.',
    ],
  },
  homepage: {
    what: 'A shortcut for the most important parts of your homepage: the big headline at the top and its buttons.',
    steps: [
      'Click a block to open it.',
      'Change the text, then save.',
      'Open "Preview my changes" (top right) to see how it looks.',
    ],
  },
  navigation: {
    what: 'Menus are the links at the very top of your website and at the bottom (footer). This is where you add, rename or remove those links.',
    steps: [
      'Pick the menu you want to change (top bar or footer).',
      'Add a link: give it a name people will see, and choose which page it opens.',
      'To make a dropdown, choose a "parent" link it should appear under.',
    ],
  },
  services: {
    what: 'The list of services your company offers. Each one appears as a card on the website.',
    steps: [
      'Press "Add Service" to create a new one, or "Edit" to change an existing one.',
      'Set "Visibility" to Draft if you are not ready for visitors to see it yet.',
      'The "Position" number decides the order: 1 is shown first.',
    ],
  },
  products: {
    what: 'Your software products. Each product gets a card and can have its own logo, images and feature list.',
    steps: [
      'Press "Add Product" or "Edit" on an existing one.',
      'Upload a logo or banner with the "Library" button next to an image field.',
      'Save as Draft until it is ready, then switch it to Live.',
    ],
  },
  portfolio: {
    what: 'Projects you have done for clients (case studies). They are shown on the "Our Work" part of the website.',
    steps: [
      'Press "Add Project" to show off new work.',
      'Add a good picture: it is the first thing visitors notice.',
      'Mark a project as "Featured" to show it more prominently.',
    ],
  },
  rnd: {
    what: 'Your research & development labs and the experiments they are working on.',
    steps: [
      'Add or edit a research project.',
      'Choose its stage (for example "In Lab" or "Live") so visitors know how far along it is.',
    ],
  },
  team: {
    what: 'The people shown on your website, grouped by section (for example Directors and Team Members).',
    steps: [
      'Find the group the person belongs to.',
      'Press "Add Member" and fill in their name, job title and photo.',
      'Use the arrows to change who is shown first.',
    ],
  },
  events: {
    what: 'Workshops, briefings and live sessions shown on the Events part of your website.',
    steps: [
      'Press "Add Event" and fill in the date, time and place.',
      'Add a registration link if people need to sign up.',
      'Past events can be marked "Completed" instead of being deleted.',
    ],
  },
  media: {
    what: 'Every image, video and document you have uploaded. Anything here can be reused on any page.',
    steps: [
      'Press "Upload" to add a file from your computer (max 25 MB).',
      'Click a file to see it, rename it or copy its link.',
      'Tip: add a short description to images. It helps blind visitors and Google.',
    ],
  },
  global_design: {
    what: 'The fonts and colours used across your whole website. A change here affects every page.',
    steps: [
      'Choose a font for headings and one for normal text.',
      'Pick your brand colours.',
      'Check the result with "Preview my changes" before publishing.',
    ],
  },
  seo: {
    what: 'Controls how each page looks when it shows up in Google search results or when someone shares it on social media.',
    steps: [
      'Pick a page.',
      'Write a short, clear title (about 60 characters) and description (about 155 characters).',
      'Leave "Show on Google" switched on unless the page should stay private.',
    ],
  },
  settings: {
    what: 'Your company basics: name, logo, contact details, social media links and the legal pages in the footer.',
    steps: [
      'Update any field and press Save.',
      'Changes here appear across the whole website (header, footer and contact pages).',
    ],
  },
  users: {
    what: 'The people who can log in to this admin panel, and what each of them is allowed to change.',
    steps: [
      'Press "Add Admin" to invite a colleague.',
      'Pick a role. It decides which parts of the panel they can see and edit.',
      'Turn an account off instead of deleting it if someone leaves.',
    ],
  },
  logs: {
    what: 'A record of every change made in this panel: who did it, what they changed and when.',
    steps: ['Use this to check what changed if something on the website looks different.'],
  },
};

const HELP_HIDDEN_KEY = 'mindlyft-admin-help-hidden';

function readHiddenHelp(): string[] {
  try {
    return JSON.parse(window.localStorage.getItem(HELP_HIDDEN_KEY) || '[]');
  } catch {
    return [];
  }
}

/** "What is this screen and how do I use it" box shown at the top of each screen. */
export function HelpPanel({ moduleId }: { moduleId: string }) {
  const content = HELP_CONTENT[moduleId];
  const [hidden, setHidden] = useState<string[]>(() => readHiddenHelp());
  const isHidden = hidden.includes(moduleId);

  const toggle = () => {
    const next = isHidden ? hidden.filter((id) => id !== moduleId) : [...hidden, moduleId];
    setHidden(next);
    try {
      window.localStorage.setItem(HELP_HIDDEN_KEY, JSON.stringify(next));
    } catch {
      // storage unavailable: keep the in-memory choice
    }
  };

  if (!content) return null;

  if (isHidden) {
    return (
      <button
        type="button"
        onClick={toggle}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5A3B8C] hover:text-[#171133] cursor-pointer"
      >
        <HelpCircle className="w-4 h-4" />
        <span>How does this page work?</span>
      </button>
    );
  }

  return (
    <div className="rounded-2xl bg-[#FBFAFE] border border-[#DCD5F0] p-4 sm:p-5 flex gap-3.5">
      <div className="w-9 h-9 rounded-xl bg-[#EAE3F9] text-[#5A3B8C] flex items-center justify-center shrink-0">
        <Lightbulb className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm text-[#171133] leading-relaxed">
            <strong className="font-semibold">What is this? </strong>
            {content.what}
          </p>
          <button
            type="button"
            onClick={toggle}
            className="shrink-0 text-xs font-semibold text-[#625985] hover:text-[#171133] px-2 py-1 rounded-lg hover:bg-[#F2EEF9] cursor-pointer"
          >
            Hide tips
          </button>
        </div>
        {content.steps.length > 0 && (
          <ol className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {content.steps.map((step, i) => (
              <li key={i} className="flex items-start gap-2 text-[13px] text-[#433A63] leading-snug">
                <span className="w-5 h-5 rounded-full bg-[#5A3B8C] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-px">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}

export function AdminModal({
  open,
  title,
  subtitle,
  onClose,
  maxWidth = 'max-w-2xl',
  children,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  maxWidth?: string;
  children: React.ReactNode;
}) {
  if (!open) return null;
  // Rendered on <body> so no surrounding layout (e.g. the sidebar) can cover it.
  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-[#171133]/30 backdrop-blur-sm overflow-y-auto">
      <div
        className={`w-full ${maxWidth} rounded-2xl bg-white border border-[#DCD5F0] text-[#171133] shadow-2xl shadow-[#5A3B8C]/15 overflow-hidden my-auto max-h-[92vh] flex flex-col`}
      >
        <div className="px-6 py-4 border-b border-[#E2DCF3] flex items-center justify-between gap-4 shrink-0">
          <div>
            <h3 className="font-display font-bold text-lg text-[#171133]">{title}</h3>
            {subtitle && <p className="text-sm text-[#625985] mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#625985] hover:text-[#171133] hover:bg-[#F2EEF9] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>,
    document.body
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Yes, delete',
  danger = true,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <AdminModal open={open} title={title} onClose={onCancel} maxWidth="max-w-md">
      <div className="flex items-start gap-3 mb-6">
        {danger && (
          <div className="w-10 h-10 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
        )}
        <p className="text-sm text-[#433A63] leading-relaxed pt-2">{message}</p>
      </div>
      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2.5 rounded-xl text-sm font-semibold text-[#433A63] border border-[#DCD5F0] hover:bg-[#EFEBF9] cursor-pointer"
        >
          {danger ? 'No, keep it' : 'Cancel'}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className={`px-4 py-2.5 rounded-xl text-sm font-semibold text-white cursor-pointer ${
            danger
              ? 'bg-rose-600 hover:bg-rose-500'
              : 'bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] hover:brightness-110'
          }`}
        >
          {confirmLabel}
        </button>
      </div>
    </AdminModal>
  );
}

export async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export function MediaPickerModal({
  open,
  onClose,
  onSelect,
  filterType,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (url: string) => void;
  filterType?: 'image' | 'video' | 'document';
}) {
  const [items, setItems] = useState<MediaLibraryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminFetch<{ media: MediaLibraryItem[] }>(
        `/api/admin/media?search=${encodeURIComponent(search)}`
      );
      setItems(
        filterType ? data.media.filter((m) => m.mediaType === filterType) : data.media
      );
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [search, filterType]);

  useEffect(() => {
    if (open) load();
  }, [open, load]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const dataBase64 = await fileToBase64(file);
      const uploaded = await adminFetch<{ url: string }>('/api/admin/media/upload', {
        method: 'POST',
        body: JSON.stringify({
          filename: file.name,
          mimeType: file.type || 'application/octet-stream',
          dataBase64,
          folder: 'uploads',
        }),
      });
      await load();
      onSelect(uploaded.url);
      onClose();
    } catch {
      // handled silently or let user retry
    } finally {
      setUploading(false);
    }
  };

  return (
    <AdminModal
      open={open}
      title="Choose an image or file"
      subtitle="Click one you already uploaded, or upload a new one from your computer."
      onClose={onClose}
      maxWidth="max-w-3xl"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-[#625985] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by file name..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#F8F6FC] border border-[#DCD5F0] text-xs text-[#171133] focus:outline-none focus:border-[#7C63BA]"
          />
        </div>
        <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] cursor-pointer hover:brightness-110">
          {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
          <span>{uploading ? 'Uploading...' : 'Upload from computer'}</span>
          <input type="file" className="hidden" onChange={handleUpload} />
        </label>
      </div>

      {loading ? (
        <div className="py-12 text-center text-xs text-[#625985]">Loading your files...</div>
      ) : items.length === 0 ? (
        <div className="py-12 text-center text-xs text-[#625985]">No files found. Try a different search, or upload a new file.</div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {items.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                onSelect(m.url);
                onClose();
              }}
              className="group rounded-xl border border-[#DCD5F0] bg-[#F8F6FC] hover:border-[#7C63BA] overflow-hidden text-left cursor-pointer transition-all"
            >
              <div className="h-24 bg-white flex items-center justify-center overflow-hidden">
                {m.mediaType === 'image' ? (
                  <img src={m.url} alt={m.altText || m.originalName} className="w-full h-full object-cover" />
                ) : (
                  <FolderOpen className="w-7 h-7 text-[#433A63]" />
                )}
              </div>
              <div className="p-2">
                <div className="text-[11px] font-medium text-[#171133] truncate">{m.originalName}</div>
                <div className="text-[10px] text-[#625985] truncate">{m.folder}</div>
              </div>
            </button>
          ))}
        </div>
      )}
    </AdminModal>
  );
}

export function MediaUrlField({
  label,
  value,
  onChange,
  placeholder = 'Choose from Library, or paste a link',
  filterType = 'image',
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  filterType?: 'image' | 'video' | 'document';
}) {
  const [pickerOpen, setPickerOpen] = useState(false);

  return (
    <div>
      <label className="block text-sm font-semibold text-[#171133] mb-1.5">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-white border border-[#DCD5F0] text-sm text-[#171133] placeholder:text-[#958CB8] focus:outline-none focus:border-[#7C63BA]"
        />
        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-[#171133] bg-[#F2EEF9] hover:bg-[#5A3B8C] hover:text-white hover:text-white border border-[#DCD5F0] shrink-0 cursor-pointer transition-colors"
        >
          <ImageIcon className="w-3.5 h-3.5 text-[#433A63]" />
          <span>Choose…</span>
        </button>
      </div>
      {value && filterType === 'image' && (
        <div className="mt-2 h-16 w-28 rounded-lg overflow-hidden border border-[#DCD5F0] bg-[#F8F6FC]">
          <img src={value} alt="" className="w-full h-full object-cover" />
        </div>
      )}
      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={onChange}
        filterType={filterType}
      />
    </div>
  );
}

export const inputCls =
  'w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DCD5F0] text-sm text-[#171133] placeholder:text-[#958CB8] focus:outline-none focus:border-[#7C63BA] focus:ring-2 focus:ring-[#7C63BA]/15 transition-colors';

export const labelCls = 'block text-sm font-semibold text-[#171133] mb-1.5';

import { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileCheck2,
  FileEdit,
  History,
  Image,
  Inbox,
  Mail,
  Package,
  Plus,
  RefreshCw,
  Sparkles,
  Users,
  Wrench,
} from 'lucide-react';
import { adminFetch } from '../adminApi';

interface DashboardMetrics {
  totalPages: number;
  publishedPages: number;
  draftPages: number;
  hiddenPages: number;
  deletedPages: number;
  totalSections: number;
  totalTeamMembers: number;
  totalProducts: number;
  totalServices: number;
  totalProjects: number;
  totalResearch: number;
  totalEvents: number;
  totalMedia: number;
  totalInquiries: number;
}

interface ActivityItem {
  id: number;
  adminName: string;
  adminEmail: string;
  module: string;
  action: string;
  entityType: string;
  entityLabel: string;
  status: string;
  details: string;
  createdAt: string;
}

interface InquiryItem {
  id: number;
  name: string;
  email: string;
  organisation: string;
  topic: string;
  message: string;
  status: string;
  createdAt: string;
}

/** Turns log action codes into words anyone understands. */
const ACTION_WORDS: Record<string, string> = {
  create: 'added',
  update: 'edited',
  delete: 'deleted',
  soft_delete: 'moved to trash',
  restore: 'restored',
  save_draft: 'saved a draft of',
  visual_save_draft: 'saved a draft of',
  publish: 'published',
  visual_publish: 'published',
  scheduled_publish: 'auto-published',
  unpublish: 'took offline',
  schedule: 'scheduled',
  reorder: 'reordered',
  duplicate: 'made a copy of',
  upload: 'uploaded',
  replace: 'replaced',
  restore_revision: 'restored an older version of',
  visual_restore_revision: 'restored an older version of',
  update_permissions: 'changed permissions for',
  login: 'logged in',
  logout: 'logged out',
};

function parseDate(value: string): Date | null {
  if (!value) return null;
  // SQLite returns "YYYY-MM-DD HH:MM:SS" in UTC with no timezone marker.
  const iso = /[zZ]|[+-]\d\d:?\d\d$/.test(value) ? value : `${value.replace(' ', 'T')}Z`;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function timeAgo(value: string): string {
  const d = parseDate(value);
  if (!d) return value;
  const secs = Math.round((Date.now() - d.getTime()) / 1000);
  if (secs < 60) return 'just now';
  const mins = Math.round(secs / 60);
  if (mins < 60) return `${mins} minute${mins === 1 ? '' : 's'} ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  const days = Math.round(hours / 24);
  if (days === 1) return 'yesterday';
  if (days < 7) return `${days} days ago`;
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

const INQUIRY_STATUSES = [
  { value: 'Received', label: 'New – not answered' },
  { value: 'In Review', label: 'Looking into it' },
  { value: 'Responded', label: 'Replied' },
  { value: 'Closed', label: 'Done' },
];

export function DashboardModule({
  adminName,
  canView,
  onSelectModule,
  onAddSection,
  notify,
}: {
  adminName?: string;
  canView?: (mod: string) => boolean;
  onSelectModule: (mod: string) => void;
  onAddSection?: () => void;
  notify: (type: 'success' | 'error' | 'info', text: string) => void;
}) {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const allowed = (mod: string) => (canView ? canView(mod) : true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [dash, inq] = await Promise.all([
        adminFetch<{ metrics: DashboardMetrics; recentActivities: ActivityItem[] }>(
          '/api/admin/dashboard'
        ),
        adminFetch<{ inquiries: InquiryItem[] }>('/api/admin/inquiries'),
      ]);
      setMetrics(dash.metrics);
      setActivities(dash.recentActivities);
      setInquiries(inq.inquiries);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Could not load the overview. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    load();
  }, [load]);

  const updateInquiryStatus = async (id: number, status: string) => {
    try {
      await adminFetch(`/api/admin/inquiries/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
      setInquiries((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
      notify('success', 'Message status updated.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Could not update the message.');
    }
  };

  const newMessages = inquiries.filter((i) => i.status === 'Received').length;

  const tasks = [
    {
      id: 'visual',
      label: 'Change text or images on my website',
      sub: 'Open your website and click on anything to edit it. The easiest way to make changes.',
      icon: Sparkles,
      highlight: true,
      onClick: () => onSelectModule('visual'),
    },
    {
      id: 'pages',
      label: 'Add a new block to a page',
      sub: 'Add a banner, text, gallery or team block to any page.',
      icon: Plus,
      onClick: () => (onAddSection ? onAddSection() : onSelectModule('pages')),
    },
    {
      id: 'team',
      label: 'Add or update a team member',
      sub: 'Change names, photos and job titles.',
      icon: Users,
      onClick: () => onSelectModule('team'),
    },
    {
      id: 'services',
      label: 'Update services',
      sub: 'Change what your company offers.',
      icon: Wrench,
      onClick: () => onSelectModule('services'),
    },
    {
      id: 'products',
      label: 'Update products',
      sub: 'Edit product details, logos and features.',
      icon: Package,
      onClick: () => onSelectModule('products'),
    },
    {
      id: 'events',
      label: 'Post an event',
      sub: 'Announce a workshop or live session.',
      icon: CalendarDays,
      onClick: () => onSelectModule('events'),
    },
    {
      id: 'media',
      label: 'Upload images or files',
      sub: 'Add photos, videos or PDFs to reuse anywhere.',
      icon: Image,
      onClick: () => onSelectModule('media'),
    },
  ].filter((t) => allowed(t.id));

  const [mainTask, ...otherTasks] = tasks;

  const stats = metrics
    ? [
        {
          label: 'Live pages',
          hint: 'Pages visitors can see right now',
          value: metrics.publishedPages,
          icon: FileCheck2,
          tone: 'bg-emerald-50 text-emerald-600',
          mod: 'pages',
        },
        {
          label: 'Unpublished drafts',
          hint: 'Pages with changes not live yet',
          value: metrics.draftPages,
          icon: FileEdit,
          tone: 'bg-amber-50 text-amber-600',
          mod: 'pages',
        },
        {
          label: 'Team members',
          hint: 'People shown on the website',
          value: metrics.totalTeamMembers,
          icon: Users,
          tone: 'bg-[#F2EEF9] text-[#5A3B8C]',
          mod: 'team',
        },
        {
          label: 'Images & files',
          hint: 'Everything you have uploaded',
          value: metrics.totalMedia,
          icon: Image,
          tone: 'bg-sky-50 text-sky-600',
          mod: 'media',
        },
      ].filter((s) => allowed(s.mod))
    : [];

  return (
    <div className="space-y-8">
      {/* Greeting */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#171133]">
            {greeting()}
            {adminName ? `, ${adminName}` : ''} 👋
          </h1>
          <p className="text-sm sm:text-base text-[#625985] mt-1">
            What would you like to do today?
          </p>
        </div>
        <button
          type="button"
          onClick={load}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold text-[#433A63] bg-white hover:bg-[#F2EEF9] border border-[#DCD5F0] transition-colors cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Main tasks */}
      {mainTask && (
        <section className="space-y-3">
          <button
            type="button"
            onClick={mainTask.onClick}
            className="group w-full rounded-2xl bg-gradient-to-br from-[#5A3B8C] to-[#7C63BA] text-white p-6 sm:p-7 text-left flex items-center justify-between gap-5 shadow-lg shadow-[#5A3B8C]/20 hover:brightness-105 transition-all cursor-pointer"
          >
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-14 h-14 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
                <mainTask.icon className="w-7 h-7" />
              </div>
              <div className="min-w-0">
                <div className="text-lg sm:text-xl font-display font-bold">{mainTask.label}</div>
                <div className="text-sm text-white/80 mt-1">{mainTask.sub}</div>
              </div>
            </div>
            <span className="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#5A3B8C] text-sm font-bold shrink-0 group-hover:gap-3 transition-all">
              Start editing <ArrowRight className="w-4 h-4" />
            </span>
          </button>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {otherTasks.map((task) => {
              const Icon = task.icon;
              return (
                <button
                  key={task.id + task.label}
                  type="button"
                  onClick={task.onClick}
                  className="group rounded-2xl bg-white border border-[#DCD5F0] hover:border-[#7C63BA] hover:shadow-md hover:shadow-[#5A3B8C]/5 p-4 text-left flex items-center gap-3.5 transition-all cursor-pointer"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#F2EEF9] text-[#5A3B8C] flex items-center justify-center shrink-0 group-hover:bg-[#5A3B8C] group-hover:text-white transition-colors">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-bold text-[#171133]">{task.label}</div>
                    <div className="text-xs text-[#625985] mt-0.5 leading-snug">{task.sub}</div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#B5A9DA] group-hover:text-[#5A3B8C] group-hover:translate-x-0.5 transition-all shrink-0" />
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* How it works */}
      <section className="rounded-2xl bg-white border border-[#DCD5F0] p-5">
        <h2 className="text-sm font-bold text-[#171133] mb-3">How making changes works</h2>
        <ol className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            ['Edit', 'Change anything you like. Your edits are saved as a draft that only admins can see.'],
            ['Preview', 'Press "Preview my changes" (top right) to see exactly how it will look.'],
            ['Publish', 'Happy with it? Press "Publish" and visitors will see it straight away.'],
          ].map(([title, text], i) => (
            <li key={title} className="flex items-start gap-3">
              <span className="w-7 h-7 rounded-full bg-[#5A3B8C] text-white text-sm font-bold flex items-center justify-center shrink-0">
                {i + 1}
              </span>
              <div>
                <div className="text-sm font-bold text-[#171133]">{title}</div>
                <div className="text-[13px] text-[#625985] leading-snug mt-0.5">{text}</div>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Website at a glance */}
      {stats.length > 0 && (
        <section>
          <h2 className="text-base font-display font-bold text-[#171133] mb-3">Your website at a glance</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {stats.map((s) => {
              const Icon = s.icon;
              return (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => onSelectModule(s.mod)}
                  className="rounded-2xl bg-white border border-[#DCD5F0] hover:border-[#7C63BA] p-4 text-left transition-all cursor-pointer"
                >
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${s.tone}`}>
                    <Icon className="w-4.5 h-4.5" />
                  </div>
                  <div className="font-display font-extrabold text-2xl sm:text-3xl text-[#171133] leading-none">
                    {s.value}
                  </div>
                  <div className="text-sm font-semibold text-[#171133] mt-2">{s.label}</div>
                  <div className="text-xs text-[#625985] mt-0.5">{s.hint}</div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Messages from visitors */}
        <section className="lg:col-span-7 rounded-2xl bg-white border border-[#DCD5F0] p-5">
          <div className="flex items-center justify-between gap-3 mb-1">
            <div className="flex items-center gap-2">
              <Inbox className="w-5 h-5 text-[#5A3B8C]" />
              <h2 className="font-display font-bold text-base text-[#171133]">Messages from visitors</h2>
            </div>
            {newMessages > 0 ? (
              <span className="px-2.5 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                {newMessages} new
              </span>
            ) : (
              inquiries.length > 0 && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="w-3.5 h-3.5" /> All caught up
                </span>
              )
            )}
          </div>
          <p className="text-xs text-[#625985] mb-4">
            Sent through the contact form on your website. Update the status once you have replied.
          </p>

          <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
            {inquiries.slice(0, 10).map((inq) => {
              const isNew = inq.status === 'Received';
              return (
                <div
                  key={inq.id}
                  className={`rounded-xl border p-4 ${
                    isNew ? 'bg-[#FBFAFE] border-[#C7B8EA]' : 'bg-white border-[#E8E2F6]'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2 mb-1.5">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        {isNew && <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />}
                        <span className="font-semibold text-sm text-[#171133] truncate">{inq.name}</span>
                        {inq.organisation && (
                          <span className="text-xs text-[#625985] truncate">· {inq.organisation}</span>
                        )}
                      </div>
                      <div className="text-xs text-[#625985] mt-0.5">
                        {inq.topic && <span className="font-medium text-[#5A3B8C]">{inq.topic}</span>}
                        {inq.topic && ' · '}
                        {timeAgo(inq.createdAt)}
                      </div>
                    </div>
                    <label className="sr-only" htmlFor={`inq-${inq.id}`}>
                      Status
                    </label>
                    <select
                      id={`inq-${inq.id}`}
                      value={inq.status}
                      onChange={(e) => updateInquiryStatus(inq.id, e.target.value)}
                      className="bg-white border border-[#DCD5F0] rounded-lg px-2 py-1 text-xs font-medium text-[#433A63] cursor-pointer"
                    >
                      {INQUIRY_STATUSES.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                      {!INQUIRY_STATUSES.some((s) => s.value === inq.status) && (
                        <option value={inq.status}>{inq.status}</option>
                      )}
                    </select>
                  </div>
                  <p className="text-sm text-[#433A63] leading-relaxed line-clamp-3">{inq.message}</p>
                  {inq.email && (
                    <a
                      href={`mailto:${inq.email}?subject=${encodeURIComponent(`Re: ${inq.topic || 'Your message'}`)}`}
                      className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A3B8C] hover:text-[#171133]"
                    >
                      <Mail className="w-3.5 h-3.5" /> Reply to {inq.email}
                    </a>
                  )}
                </div>
              );
            })}
            {inquiries.length === 0 && !loading && (
              <div className="py-10 text-center">
                <Inbox className="w-8 h-8 text-[#C7B8EA] mx-auto mb-2" />
                <div className="text-sm text-[#625985]">No messages yet. They will appear here when someone contacts you.</div>
              </div>
            )}
          </div>
        </section>

        {/* Recent changes */}
        <section className="lg:col-span-5 rounded-2xl bg-white border border-[#DCD5F0] p-5">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <History className="w-5 h-5 text-[#5A3B8C]" />
              <h2 className="font-display font-bold text-base text-[#171133]">Recent changes</h2>
            </div>
            {allowed('logs') && (
              <button
                type="button"
                onClick={() => onSelectModule('logs')}
                className="text-xs font-semibold text-[#5A3B8C] hover:text-[#171133] cursor-pointer"
              >
                See all
              </button>
            )}
          </div>
          <p className="text-xs text-[#625985] mb-3">What was changed in this panel recently.</p>

          <ul className="divide-y divide-[#EFEBF9]">
            {activities.slice(0, 8).map((a) => {
              const verb = ACTION_WORDS[a.action] || a.action.replace(/_/g, ' ');
              const isAuth = a.action === 'login' || a.action === 'logout';
              return (
                <li key={a.id} className="py-3 flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#F2EEF9] text-[#5A3B8C] text-xs font-bold flex items-center justify-center shrink-0 uppercase">
                    {(a.adminName || '?').charAt(0)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm text-[#171133] leading-snug">
                      <span className="font-semibold">{a.adminName || 'Someone'}</span>{' '}
                      <span className="text-[#625985]">{verb}</span>
                      {!isAuth && (
                        <>
                          {' '}
                          <span className="font-medium">“{a.entityLabel || a.module}”</span>
                        </>
                      )}
                    </div>
                    <div className="flex items-center gap-1 text-xs text-[#958CB8] mt-0.5">
                      <Clock className="w-3 h-3" /> {timeAgo(a.createdAt)}
                    </div>
                  </div>
                </li>
              );
            })}
            {activities.length === 0 && !loading && (
              <li className="py-8 text-center text-sm text-[#625985]">No changes made yet.</li>
            )}
          </ul>
        </section>
      </div>
    </div>
  );
}

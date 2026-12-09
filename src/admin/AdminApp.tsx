import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Briefcase,
  CalendarDays,
  ExternalLink,
  Eye,
  FileText,
  FlaskConical,
  History,
  Home,
  Image,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Palette,
  PanelTop,
  Search,
  Sparkles,
  Store,
  UserCog,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { useCms } from '../context/CmsContext';
import type { AdminUserProfile } from '../types/cms';
import { adminLogout, fetchCurrentAdmin } from './adminApi';
import { AdminLoginPage } from './AdminLoginPage';
import { HelpPanel, ToastBanner, type ToastMessage } from './components/AdminUi';
import { DashboardModule } from './modules/DashboardModule';
import { EventsModule } from './modules/EventsModule';
import { HomepageEditorModule } from './modules/HomepageEditorModule';
import { MediaLibraryModule } from './modules/MediaLibraryModule';
import { NavigationModule } from './modules/NavigationModule';
import { PagesModule } from './modules/PagesModule';
import { PortfolioModule } from './modules/PortfolioModule';
import { ProductsModule } from './modules/ProductsModule';
import { RndModule } from './modules/RndModule';
import { SectionBuilderModule } from './modules/SectionBuilderModule';
import { GlobalSettingsModule, SeoModule } from './modules/SeoAndSettingsModule';
import { ServicesModule } from './modules/ServicesModule';
import { TeamModule } from './modules/TeamModule';
import { ActivityLogsModule, AdminUsersModule } from './modules/UsersAndLogsModule';
import { GlobalDesignModule, VisualEditorModule } from './modules/VisualEditorModule';

interface AdminAppProps {
  onNavigate: (path: string) => void;
}

interface NavItem {
  id: string;
  label: string;
  desc: string;
  icon: typeof LayoutDashboard;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

/**
 * Sidebar structure, written for people who are not technical:
 * every item says what it changes on the website in plain words.
 */
const NAV_GROUPS: NavGroup[] = [
  {
    title: 'Start here',
    items: [
      { id: 'dashboard', label: 'Home', desc: 'Overview & visitor messages', icon: Home },
      { id: 'visual', label: 'Edit Website Visually', desc: 'Click on your site to change it', icon: Sparkles },
    ],
  },
  {
    title: 'Website pages',
    items: [
      { id: 'pages', label: 'Pages', desc: 'All pages & the blocks on them', icon: FileText },
      { id: 'homepage', label: 'Homepage Quick Edit', desc: 'Main headline & buttons', icon: PanelTop },
      { id: 'navigation', label: 'Menus', desc: 'Links in the top bar & footer', icon: Menu },
    ],
  },
  {
    title: 'Your content',
    items: [
      { id: 'services', label: 'Services', desc: 'What your company offers', icon: Wrench },
      { id: 'products', label: 'Products', desc: 'Your software products', icon: Package },
      { id: 'portfolio', label: 'Our Work', desc: 'Client projects & case studies', icon: Briefcase },
      { id: 'rnd', label: 'Research', desc: 'R&D labs & experiments', icon: FlaskConical },
      { id: 'team', label: 'Team Members', desc: 'People shown on the site', icon: Users },
      { id: 'events', label: 'Events', desc: 'Workshops & sessions', icon: CalendarDays },
      { id: 'media', label: 'Images & Files', desc: 'Everything you have uploaded', icon: Image },
    ],
  },
  {
    title: 'Look & settings',
    items: [
      { id: 'global_design', label: 'Fonts & Colours', desc: 'Style of the whole website', icon: Palette },
      { id: 'settings', label: 'Company Details', desc: 'Logo, contact info, social links', icon: Store },
      { id: 'seo', label: 'Show up on Google', desc: 'How pages appear in search', icon: Search },
    ],
  },
  {
    title: 'Admin',
    items: [
      { id: 'users', label: 'Who Can Log In', desc: 'Admin accounts & permissions', icon: UserCog },
      { id: 'logs', label: 'Change History', desc: 'Who changed what, and when', icon: History },
    ],
  },
];

const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

/** Screens reached from inside another screen (not in the sidebar). */
const PARENT_OF: Record<string, string> = { sections: 'pages' };

export function AdminApp({ onNavigate }: AdminAppProps) {
  const { refreshCms } = useCms();
  const [admin, setAdmin] = useState<AdminUserProfile | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activeModule, setActiveModule] = useState<string>('dashboard');
  const [sectionPageId, setSectionPageId] = useState<number | null>(null);
  const [sectionAddTrigger, setSectionAddTrigger] = useState<number>(0);
  const [visualPageSlug, setVisualPageSlug] = useState<string>('/');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback((type: 'success' | 'error' | 'info', text: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, type, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  }, []);

  useEffect(() => {
    let mounted = true;
    fetchCurrentAdmin().then((u) => {
      if (mounted) {
        setAdmin(u);
        setCheckingAuth(false);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [activeModule]);

  const canViewModule = (modId: string): boolean => {
    if (!admin) return false;
    if (admin.roleSlug === 'super_admin') return true;
    const mapped =
      modId === 'visual' ? 'pages' : modId === 'global_design' ? 'settings' : modId;
    return Boolean(admin.permissions?.[mapped]?.canView);
  };

  const goTo = (modId: string) => {
    setActiveModule(modId);
    setSidebarOpen(false);
  };

  const openSectionsForPage = (pageId: number, autoAdd = false) => {
    setSectionPageId(pageId);
    if (autoAdd) setSectionAddTrigger((c) => c + 1);
    setActiveModule('pages');
  };

  const openAddSectionFromAdmin = (pageId?: number) => {
    if (typeof pageId === 'number') setSectionPageId(pageId);
    setSectionAddTrigger((c) => c + 1);
    setActiveModule('pages');
  };

  const openVisualForSlug = (slug: string) => {
    setVisualPageSlug(slug || '/');
    setActiveModule('visual');
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#F8F6FC] text-[#433A63] flex items-center justify-center text-sm">
        Checking your login...
      </div>
    );
  }

  if (!admin) {
    return (
      <AdminLoginPage
        onSuccess={(loggedIn) => {
          setAdmin(loggedIn);
          notify('success', `Welcome back, ${loggedIn.fullName}.`);
        }}
        onNavigate={onNavigate}
      />
    );
  }

  const visibleGroups = NAV_GROUPS.map((g) => ({
    ...g,
    items: g.items.filter((i) => canViewModule(i.id)),
  })).filter((g) => g.items.length > 0);

  const navId = PARENT_OF[activeModule] || activeModule;
  const activeItem = ALL_NAV_ITEMS.find((i) => i.id === navId) || ALL_NAV_ITEMS[0];
  const firstName = admin.fullName.split(' ')[0] || admin.fullName;

  const renderModule = () => {
    switch (activeModule) {
      case 'dashboard':
        return (
          <DashboardModule
            adminName={firstName}
            canView={canViewModule}
            onSelectModule={goTo}
            onAddSection={() => openAddSectionFromAdmin()}
            notify={notify}
          />
        );
      case 'global_design':
        return <GlobalDesignModule onCmsMutated={refreshCms} notify={notify} />;
      case 'pages':
        return (
          <PagesModule
            initialSelectedPageId={sectionPageId}
            openAddSectionTrigger={sectionAddTrigger}
            isSuperAdmin={admin.roleSlug === 'super_admin'}
            onOpenSectionsForPage={openSectionsForPage}
            onAddSectionForPage={openAddSectionFromAdmin}
            onOpenVisualEditor={openVisualForSlug}
            onCmsMutated={refreshCms}
            notify={notify}
          />
        );
      case 'sections':
        return (
          <SectionBuilderModule
            initialPageId={sectionPageId}
            openAddTrigger={sectionAddTrigger}
            isSuperAdmin={admin.roleSlug === 'super_admin'}
            onOpenVisualEditor={openVisualForSlug}
            onCmsMutated={refreshCms}
            notify={notify}
          />
        );
      case 'homepage':
        return (
          <HomepageEditorModule
            onOpenSectionBuilder={openSectionsForPage}
            onCmsMutated={refreshCms}
            notify={notify}
          />
        );
      case 'portfolio':
        return <PortfolioModule onCmsMutated={refreshCms} notify={notify} />;
      case 'products':
        return <ProductsModule onCmsMutated={refreshCms} notify={notify} />;
      case 'services':
        return <ServicesModule onCmsMutated={refreshCms} notify={notify} />;
      case 'rnd':
        return <RndModule onCmsMutated={refreshCms} notify={notify} />;
      case 'team':
        return <TeamModule onCmsMutated={refreshCms} notify={notify} />;
      case 'events':
        return <EventsModule onCmsMutated={refreshCms} notify={notify} />;
      case 'navigation':
        return <NavigationModule onCmsMutated={refreshCms} notify={notify} />;
      case 'media':
        return <MediaLibraryModule notify={notify} />;
      case 'seo':
        return <SeoModule onCmsMutated={refreshCms} notify={notify} />;
      case 'settings':
        return <GlobalSettingsModule onCmsMutated={refreshCms} notify={notify} />;
      case 'users':
        return <AdminUsersModule currentAdminId={admin.id} notify={notify} />;
      case 'logs':
        return <ActivityLogsModule notify={notify} />;
      default:
        return (
          <DashboardModule
            adminName={firstName}
            canView={canViewModule}
            onSelectModule={goTo}
            notify={notify}
          />
        );
    }
  };

  if (activeModule === 'visual' && canViewModule('visual')) {
    return (
      <div className="min-h-screen bg-[#F8F6FC] text-[#171133]">
        <VisualEditorModule
          initialSlug={visualPageSlug}
          isSuperAdmin={admin.roleSlug === 'super_admin'}
          onBackToAdmin={() => setActiveModule('dashboard')}
          onCmsMutated={refreshCms}
          notify={notify}
        />
        <ToastBanner
          toasts={toasts}
          onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F3FB] text-[#171133] flex relative">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-[#171133]/30 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-72 shrink-0 bg-white border-r border-[#E2DCF3] flex flex-col transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="px-5 h-16 border-b border-[#E2DCF3] flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={() => goTo('dashboard')}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <img src="/assets/mindlyft-mark.png" alt="" className="h-8 w-auto object-contain" />
            <div>
              <div className="font-display font-extrabold text-sm text-[#171133] leading-none">
                MindLyft AI
              </div>
              <div className="text-[11px] font-medium text-[#625985] mt-1">
                Website Manager
              </div>
            </div>
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
            className="lg:hidden p-1.5 rounded-lg text-[#433A63] hover:text-[#171133] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {visibleGroups.map((group) => (
            <div key={group.title}>
              <div className="px-3 mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#958CB8]">
                {group.title}
              </div>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = navId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => goTo(item.id)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl transition-colors cursor-pointer text-left ${
                        isActive
                          ? 'bg-[#5A3B8C] text-white shadow-md shadow-[#5A3B8C]/20'
                          : 'text-[#171133] hover:bg-[#F2EEF9]'
                      }`}
                    >
                      <span
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          isActive ? 'bg-white/15' : 'bg-[#F2EEF9]'
                        }`}
                      >
                        <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-[#5A3B8C]'}`} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold truncate">{item.label}</span>
                        <span
                          className={`block text-[11px] truncate ${
                            isActive ? 'text-white/75' : 'text-[#625985]'
                          }`}
                        >
                          {item.desc}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-[#E2DCF3] space-y-2.5 shrink-0">
          <div className="rounded-xl bg-[#F2EEF9] border border-[#DCD5F0] p-3">
            <div className="text-[11px] text-[#625985]">Logged in as</div>
            <div className="text-sm font-bold text-[#171133] truncate">{admin.fullName}</div>
            <div className="text-[11px] text-[#5A3B8C] truncate">{admin.roleName}</div>
          </div>
          <button
            type="button"
            onClick={async () => {
              await adminLogout();
              setAdmin(null);
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold text-rose-700 bg-white hover:bg-rose-50 border border-rose-200 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Log out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-[#E2DCF3] px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="lg:hidden inline-flex items-center gap-1.5 p-2 rounded-xl text-[#433A63] hover:bg-[#F2EEF9] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
              <span className="text-sm font-semibold hidden sm:inline">Menu</span>
            </button>
            {activeModule !== 'dashboard' && (
              <button
                type="button"
                onClick={() => goTo(PARENT_OF[activeModule] || 'dashboard')}
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm font-medium text-[#625985] hover:text-[#171133] hover:bg-[#F2EEF9] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
            )}
            <div className="min-w-0">
              <div className="text-base font-display font-bold text-[#171133] truncate">
                {activeItem.label}
              </div>
              <div className="text-xs text-[#625985] hidden sm:block truncate">
                {activeItem.desc}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => window.open('/?cmsPreview=1', '_blank', 'noopener,noreferrer')}
              title="See your website including changes that are not live yet (drafts). Visitors can't see this."
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold text-[#433A63] bg-[#F2EEF9] border border-[#C7B8EA] hover:bg-[#E6DFF6] transition-colors cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              <span className="hidden md:inline">Preview my changes</span>
              <span className="md:hidden">Preview</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              title="Open the live website exactly as visitors see it"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold text-white bg-[#5A3B8C] hover:bg-[#4A2F76] shadow-md shadow-[#5A3B8C]/15 transition-colors cursor-pointer"
            >
              <ExternalLink className="w-4 h-4" />
              <span className="hidden md:inline">View live website</span>
              <span className="md:hidden">Live site</span>
            </button>
          </div>
        </header>

        <main className="flex-1 w-full mx-auto p-5 sm:p-8 max-w-7xl space-y-6">
          {activeModule !== 'dashboard' && <HelpPanel moduleId={activeModule} />}
          {renderModule()}
        </main>
      </div>

      <ToastBanner
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}

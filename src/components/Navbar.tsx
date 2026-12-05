import { useState } from 'react';
import { ArrowRight, LogIn, LogOut, Menu, User as UserIcon, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  hasDarkHero: boolean;
}

const NAV_ITEMS = [
  { label: 'Home', path: '/', match: (p: string) => p === '/' },
  { label: 'Portfolio', path: '/portfolio', match: (p: string) => p === '/portfolio' },
  {
    label: 'Products',
    path: '/products',
    match: (p: string) => p === '/products' || p.startsWith('/products/'),
  },
  { label: 'Services', path: '/services', match: (p: string) => p === '/services' },
  {
    label: 'R&D',
    path: '/rd',
    match: (p: string) => p === '/rd' || p.startsWith('/departments/'),
  },
  { label: 'Team', path: '/team', match: (p: string) => p === '/team' },
] as const;

export function Navbar({ currentPath, onNavigate, hasDarkHero }: NavbarProps) {
  const { isAuthenticated, user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isDarkBar = hasDarkHero && !mobileOpen;

  const go = (path: string) => {
    setMobileOpen(false);
    onNavigate(path);
  };

  return (
    <header
      className={`absolute top-0 left-0 right-0 z-40 transition-colors duration-200 ${
        mobileOpen ? 'bg-white/95 backdrop-blur-xl shadow-xl' : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 md:h-[74px] flex items-center justify-between gap-6">
        {/* Left: Official MindLyft AI Brand Logo */}
        <div className="flex-1 flex items-center justify-start">
          <button
            type="button"
            onClick={() => go('/')}
            aria-label="MindLyft AI Home"
            className="inline-flex items-center gap-2.5 shrink-0 py-1 hover:opacity-90 active:scale-[0.99] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[#0076FF] cursor-pointer"
          >
            <img
              src="/assets/mindlyft-mark.png"
              alt=""
              className="h-9 md:h-[38px] w-auto object-contain block shrink-0"
            />
            <span className="flex flex-col items-start text-left">
              <span
                className={`font-display font-bold text-[18px] md:text-[20px] leading-[1.05] tracking-tight whitespace-nowrap transition-colors duration-300 ${
                  isDarkBar ? 'text-white' : 'text-[#0B0F26]'
                }`}
              >
                MindLyft AI
              </span>
              <span
                className={`text-[10px] font-semibold uppercase tracking-[0.18em] leading-none mt-1 whitespace-nowrap transition-colors duration-300 ${
                  isDarkBar ? 'text-[#78A6FF]' : 'text-[#447FE7]'
                }`}
              >
                AI &amp; IT Solution
              </span>
            </span>
          </button>
        </div>

        {/* Center: Clean Navigation Links */}
        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center justify-center gap-7">
          {NAV_ITEMS.map((item) => {
            const active = item.match(currentPath);
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => go(item.path)}
                className={`relative py-1.5 text-[15px] font-medium whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer ${
                  active
                    ? isDarkBar
                      ? 'text-[#3B8BFF] font-semibold'
                      : 'text-[#0076FF] font-semibold'
                    : isDarkBar
                      ? 'text-white/90 hover:text-white'
                      : 'text-[#0B0F26]/80 hover:text-[#0B0F26]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[#2B7FFF]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Desktop Auth CTA (Login Only when signed out) */}
        <div className="flex-1 hidden lg:flex items-center justify-end gap-2.5 shrink-0">
          {isAuthenticated && user ? (
            <>
              <button
                type="button"
                onClick={() => go('/portal')}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  isDarkBar
                    ? 'bg-white/10 text-white border border-white/20 hover:bg-white/18'
                    : 'bg-[#F7F8FC] text-[#0B0F26] border border-[#0B0F26]/10 hover:border-[#0076FF]/40'
                }`}
              >
                <UserIcon className="w-4 h-4 text-[#2B7FFF]" />
                <span className="max-w-[140px] truncate">{user.fullName}</span>
              </button>
              <button
                type="button"
                onClick={async () => {
                  await logout();
                  go('/');
                }}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-[#6A3DE8] via-[#515AE4] to-[#2F84F6] hover:brightness-110 shadow-[0_0_24px_-6px_rgba(95,55,215,0.65)] transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => go('/login')}
              className="inline-flex items-center justify-center px-6 py-2.5 rounded-full text-[14px] font-semibold text-white bg-gradient-to-r from-[#6A3DE8] via-[#515AE4] to-[#2F84F6] hover:brightness-110 shadow-[0_0_26px_-6px_rgba(95,55,215,0.72)] hover:shadow-[0_0_30px_-4px_rgba(47,132,246,0.8)] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              Login
            </button>
          )}
        </div>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((v) => !v)}
          className={`lg:hidden p-2 rounded-xl transition-colors cursor-pointer ${
            isDarkBar ? 'text-white hover:bg-white/10' : 'text-[#0B0F26] hover:bg-[#0B0F26]/5'
          }`}
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-white/95 backdrop-blur-xl border-b border-[#0B0F26]/10 px-5 pb-6 pt-3 shadow-xl">
          <div className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => {
              const active = item.match(currentPath);
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => go(item.path)}
                  className={`text-left px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#0076FF] text-white shadow-sm'
                      : 'text-[#0B0F26] hover:bg-[#F3F5FB]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}

            <div className="pt-3 mt-2 border-t border-[#0B0F26]/10">
              {isAuthenticated && user ? (
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => go('/portal')}
                    className="px-4 py-2.5 rounded-xl text-sm font-semibold border border-[#0B0F26]/15 text-[#0B0F26] text-center cursor-pointer"
                  >
                    Portal
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await logout();
                      go('/');
                    }}
                    className="px-4 py-2.5 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-[#6A3DE8] via-[#515AE4] to-[#2F84F6] hover:brightness-110 text-center cursor-pointer"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => go('/login')}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-[#6A3DE8] via-[#515AE4] to-[#2F84F6] hover:brightness-110 shadow-md shadow-[#5F37D7]/30 cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Login</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

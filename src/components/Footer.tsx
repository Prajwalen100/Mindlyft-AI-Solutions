import { useEffect, useState } from 'react';
import { Mail, MapPin } from 'lucide-react';
import { DEPARTMENTS, PRODUCTS } from '../data/mindlyftData';

interface FooterProps {
  onNavigate: (path: string) => void;
}

function formatIndiaTime(date: Date): { timeStr: string; period: string } {
  const formatted = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(date);
  const parts = formatted.split(' ');
  return {
    timeStr: parts[0] ?? '00:00:00',
    period: (parts[1] ?? 'PM').toUpperCase(),
  };
}

export function Footer({ onNavigate }: FooterProps) {
  const [clock, setClock] = useState<{ timeStr: string; period: string }>(() =>
    formatIndiaTime(new Date())
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setClock(formatIndiaTime(new Date()));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <footer className="relative bg-[#0E0B1D] text-white border-t border-[#3A3A52]/70 overflow-hidden">
      {/* Subtle Top Gradient Highlight & Ambient Brand Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#8B7CC7]/75 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-36 left-1/2 -translate-x-1/2 w-[680px] h-[260px] rounded-full blur-3xl opacity-25"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(90, 59, 140, 0.58) 0%, rgba(42, 30, 77, 0.28) 55%, transparent 80%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 pt-16 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-14 border-b border-[#3A3A52]/70">
          {/* Brand Summary, Official Logo & Live Digital Clock */}
          <div className="lg:col-span-4 space-y-5">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              aria-label="MindLyft AI Home"
              className="inline-flex items-center gap-3 py-1 hover:opacity-90 transition-opacity duration-200 cursor-pointer"
            >
              <img
                src="/assets/mindlyft-mark.png"
                alt=""
                className="h-11 w-auto object-contain block shrink-0"
              />
              <span className="flex flex-col items-start text-left">
                <span className="font-display font-bold text-[22px] sm:text-2xl leading-[1.05] tracking-tight text-white whitespace-nowrap">
                  MindLyft AI
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8B7CC7] leading-none mt-1.5 whitespace-nowrap">
                  AI &amp; IT Solution
                </span>
              </span>
            </button>

            <div className="space-y-2.5 text-sm text-[#C9C2E3]/85">
              <a
                href="mailto:solutions@mindlyftai.com"
                className="inline-flex items-center gap-2.5 hover:text-white transition-colors"
              >
                <span className="w-8 h-8 rounded-lg bg-[#2A1E4D]/70 border border-[#3A3A52] flex items-center justify-center text-[#8B7CC7] shrink-0">
                  <Mail className="w-4 h-4" />
                </span>
                <span>solutions@mindlyftai.com</span>
              </a>

              <div className="flex items-center gap-2.5 text-[#C9C2E3]/75">
                <span className="w-8 h-8 rounded-lg bg-[#2A1E4D]/70 border border-[#3A3A52] flex items-center justify-center text-[#C9C2E3] shrink-0">
                  <MapPin className="w-4 h-4" />
                </span>
                <span>Based in Pune, IN · Serving clients globally</span>
              </div>
            </div>

            {/* Live Studio Digital Clock */}
            <div className="pt-2">
              <div className="inline-flex items-baseline gap-2 font-mono-tabular">
                <span className="text-3xl sm:text-[2.45rem] font-extrabold tracking-tight text-white leading-none">
                  {clock.timeStr}
                </span>
                <span className="text-xs font-bold uppercase tracking-wider text-[#8B7CC7]">
                  {clock.period}
                </span>
              </div>
            </div>

            {/* Social Media Row */}
            <div className="pt-1 flex items-center gap-2.5">
              <a
                href="https://www.linkedin.com/company/mindlyft-ai"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="MindLyft AI on LinkedIn"
                className="w-9 h-9 rounded-xl bg-[#2A1E4D]/55 border border-[#3A3A52] hover:border-[#8B7CC7] hover:bg-[#5A3B8C]/45 flex items-center justify-center text-[#C9C2E3] hover:text-white transition-all"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
              </a>
              <a
                href="https://www.instagram.com/mindlyftai"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="MindLyft AI on Instagram"
                className="w-9 h-9 rounded-xl bg-[#2A1E4D]/55 border border-[#3A3A52] hover:border-[#8B7CC7] hover:bg-[#5A3B8C]/45 flex items-center justify-center text-[#C9C2E3] hover:text-white transition-all"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
                </svg>
              </a>
              <a
                href="https://www.facebook.com/mindlyftai"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="MindLyft AI on Facebook"
                className="w-9 h-9 rounded-xl bg-[#2A1E4D]/55 border border-[#3A3A52] hover:border-[#8B7CC7] hover:bg-[#5A3B8C]/45 flex items-center justify-center text-[#C9C2E3] hover:text-white transition-all"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 2.04c-5.5 0-10 4.49-10 10.02 0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7a10 10 0 0 0 8.44-9.9c0-5.53-4.5-10.02-10-10.02z" />
                </svg>
              </a>
              <a
                href="https://www.youtube.com/@mindlyftai"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="MindLyft AI on YouTube"
                className="w-9 h-9 rounded-xl bg-[#2A1E4D]/55 border border-[#3A3A52] hover:border-[#8B7CC7] hover:bg-[#5A3B8C]/45 flex items-center justify-center text-[#C9C2E3] hover:text-white transition-all"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M10 15l5.19-3L10 9v6m11.56-7.83c.13.47.22 1.1.28 1.9.07.8.1 1.49.1 2.09L22 12c0 2.19-.16 3.8-.44 4.83-.25.9-.83 1.48-1.73 1.73-.47.13-1.33.22-2.65.28-1.3.07-2.49.1-3.59.1L12 19c-4.19 0-6.8-.16-7.83-.44-.9-.25-1.48-.83-1.73-1.73-.13-.47-.22-1.1-.28-1.9-.07-.8-.1-1.49-.1-2.09L2 12c0-2.19.16-3.8.44-4.83.25-.9.83-1.48 1.73-1.73.47-.13 1.33-.22 2.65-.28 1.3-.07 2.49-.1 3.59-.1L12 5c4.19 0 6.8.16 7.83.44.9.25 1.48.83 1.73 1.73z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Balanced 4-Column Link Directory */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-white/90 mb-4">
                Company
              </h3>
              <ul className="space-y-3 text-sm text-white/65">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('/portfolio#about')}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    About Us
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('/portfolio#journey')}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Our Journey
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('/portfolio')}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Portfolio
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('/services')}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Services
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('/team')}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Team
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-white/90 mb-4">
                Capabilities
              </h3>
              <ul className="space-y-3 text-sm text-white/65">
                {DEPARTMENTS.map((dept) => (
                  <li key={dept.slug}>
                    <button
                      type="button"
                      onClick={() => onNavigate(`/departments/${dept.slug}`)}
                      className="hover:text-white transition-colors cursor-pointer text-left"
                    >
                      {dept.title}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-white/90 mb-4">
                Products
              </h3>
              <ul className="space-y-3 text-sm text-white/65">
                {PRODUCTS.map((prod) => (
                  <li key={prod.slug}>
                    <button
                      type="button"
                      onClick={() => onNavigate(`/products/${prod.slug}`)}
                      className="hover:text-white transition-colors cursor-pointer text-left"
                    >
                      {prod.name === 'DEPARTMENT MONITORING SYSTEM'
                        ? 'Department Monitoring'
                        : prod.name === 'SALES TRACKER'
                          ? 'Sales Tracker'
                          : prod.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-white/90 mb-4">
                Legal &amp; Portal
              </h3>
              <ul className="space-y-3 text-sm text-white/65">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('/login')}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Client Login
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('/privacy')}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('/terms')}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Terms &amp; Conditions
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('/cookies')}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Cookie Policy
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Domain Line */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/55">
          <span>© 2026 MindLyft AI. All Rights Reserved.</span>
          <span className="text-center sm:text-right">
            Artificial Intelligence · Robotics · Drones · R&amp;D · Enterprise Platforms
          </span>
        </div>
      </div>
    </footer>
  );
}

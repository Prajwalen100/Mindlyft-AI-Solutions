import { ArrowRight, CalendarDays, Check } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { SectionKicker } from '../components/MotionPrimitives';
import { ProductDashboardMockup } from '../components/ProductDashboardMockup';
import { PRODUCTS } from '../data/mindlyftData';

interface ProductsPageProps {
  onNavigate: (path: string) => void;
  onOpenCollab: (topic?: string) => void;
}

const SUITE_CONTEXT_CAPABILITIES = [
  {
    num: '01',
    title: 'Structured Team Workflows',
    desc: 'Turn informal messages into trackable queues with automated routing, clear ownership, and SLA tracking.',
  },
  {
    num: '02',
    title: 'Workforce & Resource Sync',
    desc: 'Reconcile attendance, payroll inputs, purchase orders, and multi-branch stock automatically.',
  },
  {
    num: '03',
    title: 'Pipeline & Unit Telemetry',
    desc: 'Monitor inbound leads, departmental delivery pace, and weighted revenue forecasts without spreadsheets.',
  },
  {
    num: '04',
    title: 'Enterprise Security & Trial',
    desc: 'Every platform ships with role-gated permissions, TLS encryption, and a full 10-day free trial.',
  },
];

export function ProductsPage({ onNavigate, onOpenCollab }: ProductsPageProps) {
  const prefersReduced = useReducedMotion();

  return (
    <div className="ml-products-page text-white overflow-x-hidden">
      {/* 1. INTERACTIVE VIOLET 3D WAVE HERO */}
      <section
        aria-label="MindLyft AI Products Introduction"
        className="relative min-h-[650px] h-[100svh] max-h-[1000px] text-white border-b border-[#3A3A52]/70 overflow-hidden"
        style={{
          background:
            'radial-gradient(70% 80% at 75% 55%, #131B38 0%, #0B1024 50%, #03040D 88%)',
        }}
      >
        <iframe
          title="MindLyft AI product animation"
          src="/products-hero-v17.html"
          loading="eager"
          className="absolute inset-0 h-full w-full border-0"
        />
      </section>

      {/* 2. FUTURISTIC SUITE ARCHITECTURE + 6 GLASS-FRAMED PRODUCT CARDS */}
      <section
        id="products-showcase"
        className="scroll-mt-20 relative py-12 sm:py-16 bg-transparent overflow-hidden"
      >
        {/* Subtle Ambient Background Aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[420px] opacity-30 blur-3xl"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(139, 124, 199, 0.25) 0%, rgba(90, 59, 140, 0.2) 50%, transparent 80%)',
          }}
        />

        <div className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8">
          {/* Proper Suite Context & Architectural Bridge Before Viewing Products */}
          <div className="pb-12 mb-10 border-b border-[#3A3A52]/70 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-5">
              <SectionKicker dark className="mb-3">
                Suite Context &amp; Architecture
              </SectionKicker>
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl leading-[1.12] tracking-tight text-white mb-4">
                Why Teams Consolidate Operations on{' '}
                <span className="bg-gradient-to-r from-white via-[#C9C2E3] to-[#8B7CC7] bg-clip-text text-transparent">
                  MindLyft AI
                </span>
              </h2>
              <p className="text-sm sm:text-base text-[#C9C2E3]/90 leading-relaxed mb-4">
                Growing organizations often accumulate disconnected spreadsheets, chat approvals,
                and siloed trackers across HR, sales, procurement, and team operations.
              </p>
              <p className="text-sm text-[#C9C2E3]/75 leading-relaxed">
                Our modular platforms share one consistent architecture so records, approvals, and
                executive telemetry stay synchronized across every department from day one.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {SUITE_CONTEXT_CAPABILITIES.map((item, idx) => (
                <motion.div
                  key={item.num}
                  initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                  whileInView={prefersReduced ? undefined : { opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.35, delay: idx * 0.07 }}
                  className="ml-products-card rounded-2xl border p-5 transition-colors"
                >
                  <div className="font-mono-tabular text-xs font-bold text-[#8B7CC7] mb-2">
                    {item.num}
                  </div>
                  <h3 className="font-display font-bold text-base text-white mb-1.5">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#C9C2E3]/80 leading-relaxed">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Product Directory Transition Header */}
          <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <SectionKicker dark className="mb-2.5">
                Platform Lineup
              </SectionKicker>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white tracking-tight">
                Explore Our{' '}
                <span className="bg-gradient-to-r from-white via-[#C9C2E3] to-[#8B7CC7] bg-clip-text text-transparent">
                  Enterprise Products
                </span>
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#C9C2E3]/75 max-w-sm">
              Inspect core workflows for each platform below or launch a 10-day free trial.
            </p>
          </div>

          {/* Compact Product Cards */}
          <div className="grid grid-cols-1 gap-5 lg:gap-6">
            {PRODUCTS.map((prod, idx) => {
              return (
                <motion.div
                  id={`product-${prod.slug}`}
                  key={prod.slug}
                  initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                  whileInView={prefersReduced ? undefined : { opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.18 }}
                  transition={{ duration: 0.42, delay: Math.min(idx * 0.06, 0.3), ease: [0.16, 1, 0.3, 1] }}
                  className="ml-products-card group scroll-mt-28 relative flex h-full flex-col overflow-hidden rounded-2xl border p-4 sm:p-5 lg:p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#447FE7]/70 hover:shadow-[0_20px_48px_-28px_rgba(68,127,231,0.65)]"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full opacity-20 blur-3xl transition-opacity group-hover:opacity-35"
                    style={{
                      background:
                        'radial-gradient(circle, #8B7CC7 0%, transparent 70%)',
                    }}
                  />

                  <div className="relative z-10 grid h-full grid-cols-1 items-center gap-4 sm:gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                    <div
                      className={`flex h-full flex-col ${
                        idx % 2 === 0 ? 'md:order-1' : 'md:order-2'
                      }`}
                    >
                      <div className="flex items-center gap-2 text-xs font-medium text-[#C9C2E3]/80">
                        <span className="font-mono-tabular font-semibold text-[#A994E8]">
                          {String(idx + 1).padStart(2, '0')} ·
                        </span>
                        <span>{prod.category}</span>
                      </div>

                      <h3 className="mt-2 line-clamp-2 font-display text-xl sm:text-2xl font-bold leading-tight tracking-normal text-white">
                        {prod.name}
                      </h3>

                      <p className="mt-2 text-sm sm:text-base leading-relaxed tracking-normal text-[#E2D9F3]">
                        {prod.shortDescription}
                      </p>

                      <ul className="mt-4 mb-5 space-y-3 text-sm sm:text-base leading-snug text-[#F3EEFF]">
                        {prod.modules.slice(0, 3).map((mod) => (
                          <li
                            key={mod}
                            className="flex items-start gap-2.5"
                          >
                            <Check className="mt-0.5 h-4 w-4 shrink-0 rounded-full bg-[#8B7CC7]/20 p-0.5 text-[#D8C8FF] drop-shadow-[0_0_5px_rgba(201,194,227,0.45)]" />
                            <span className="text-[#F3EEFF]">{mod}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
                        <button
                          type="button"
                          onClick={() => onNavigate(`/products/${prod.slug}`)}
                          aria-label={`Explore ${prod.name}`}
                          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_24px_-12px_rgba(139,124,199,0.9)] transition-all hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_12px_28px_-10px_rgba(139,124,199,0.9)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8C8FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#211830] active:translate-y-0 cursor-pointer"
                        >
                          <span>Explore</span>
                          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenCollab(`10-Day Premium Trial: ${prod.name}`)}
                          aria-label={`Start a 10-day trial for ${prod.name}`}
                          className="inline-flex items-center gap-2 rounded-full border border-[#B9A5F0]/45 bg-[#8B7CC7]/10 px-3.5 py-2.5 text-xs font-semibold text-[#EAE6FA] transition-all hover:-translate-y-0.5 hover:border-[#D8C8FF] hover:bg-[#8B7CC7]/20 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8C8FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#211830] active:translate-y-0 cursor-pointer"
                        >
                          <CalendarDays className="h-4 w-4 text-[#D8C8FF]" />
                          Start 10-Day Trial
                        </button>
                      </div>
                    </div>

                    <div
                      onClick={() => onNavigate(`/products/${prod.slug}`)}
                      role="button"
                      tabIndex={0}
                      aria-label={`Preview ${prod.name}`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onNavigate(`/products/${prod.slug}`);
                        }
                      }}
                      className={`overflow-hidden rounded-xl border border-[#8B7CC7]/25 bg-[#0E0B1D] p-1.5 transition-colors hover:border-[#C9C2E3]/60 cursor-pointer ${
                        idx % 2 === 0 ? 'md:order-2' : 'md:order-1'
                      }`}
                    >
                      <ProductDashboardMockup product={prod} compact />
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. QUIET CONSULTATION CTA CLOSING BAND */}
      <section className="py-20 bg-transparent border-t border-[#3A3A52]/70">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 text-center">
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white mb-4">
            Built to Turn Complex Workflows Into Clear Execution
          </h2>
          <p className="text-base text-[#C9C2E3]/80 max-w-2xl mx-auto leading-relaxed mb-8">
            Explore any platform above with a full 10-day premium trial or connect with our
            engineering team in Pune for a guided enterprise walkthrough.
          </p>
          <a
            href="https://calendly.com/solutions-mindlyftai/30min"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-sm font-semibold bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] text-white hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Book a Consultation</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </section>
    </div>
  );
}

import { ArrowDown, ArrowRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { SectionKicker } from '../components/MotionPrimitives';
import { ProductDashboardMockup } from '../components/ProductDashboardMockup';
import { ProductsWaveCanvas } from '../components/ProductsWaveCanvas';
import { PRODUCTS } from '../data/mindlyftData';

interface ProductsPageProps {
  onNavigate: (path: string) => void;
  onOpenCollab: (topic?: string) => void;
}

const PRODUCT_SHORT_LABELS: Record<string, string> = {
  emellos: 'EMELLOS',
  hrms: 'HRMS',
  crms: 'CRM',
  erp: 'ERP',
  'department-monitoring-system': 'Dept Monitor',
  'sales-tracker': 'Sales Tracker',
};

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

  const handleJumpTo = (elementId: string) => {
    const el = document.getElementById(elementId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="bg-[#0E0B1D] text-white overflow-x-hidden">
      {/* 1. INTERACTIVE VIOLET 3D WAVE HERO */}
      <section
        aria-label="MindLyft AI Products Introduction"
        className="relative min-h-[600px] h-[90svh] max-h-[920px] flex items-center text-white border-b border-[#3A3A52]/70 overflow-hidden"
        style={{
          background:
            'radial-gradient(70% 80% at 75% 55%, #2A1E4D 0%, #171133 50%, #0E0B1D 88%)',
        }}
      >
        <ProductsWaveCanvas className="absolute inset-0 w-full h-full z-0" />

        {/* Subtle bottom edge blend into the Suite Context band */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-b from-transparent to-[#0E0B1D] z-[1]"
        />

        <div className="relative z-10 w-full max-w-5xl mx-auto px-5 sm:px-8 pt-24 pb-10 flex flex-col items-center text-center pointer-events-none">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-2xl mx-auto pointer-events-auto"
          >
            <h1 className="font-display font-extrabold text-[clamp(26px,3.4vw,46px)] leading-[1.12] tracking-[-0.03em] text-white mb-4">
              Intelligent products{' '}
              <span className="block bg-gradient-to-r from-[#C9C2E3] via-[#8B7CC7] to-white bg-clip-text text-transparent">
                Built for your industry
              </span>
            </h1>

            <p className="text-[#C9C2E3]/90 text-[clamp(14px,1.15vw,16px)] leading-[1.6] max-w-[46ch] mx-auto mb-7">
              We design and build AI products, deliver solutions shaped around your industry, and
              run the IT services behind them.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={() => handleJumpTo('products-showcase')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] shadow-[0_0_28px_rgba(90,59,140,0.4)] hover:shadow-[0_0_44px_rgba(139,124,199,0.55)] hover:-translate-y-0.5 transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Browse Platforms</span>
                <ArrowDown className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onOpenCollab('Product Suite Consultation')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-white border border-[#8B7CC7]/50 hover:border-[#C9C2E3] hover:-translate-y-0.5 transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Book a Consultation</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. FUTURISTIC SUITE ARCHITECTURE + 6 GLASS-FRAMED PRODUCT CARDS */}
      <section
        id="products-showcase"
        className="scroll-mt-20 relative py-12 sm:py-16 bg-[#0E0B1D] overflow-hidden"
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
                  className="rounded-2xl border border-[#3A3A52] bg-gradient-to-br from-[#2A1E4D]/55 to-[#0E0B1D] p-5 hover:border-[#8B7CC7]/60 transition-colors"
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

          {/* 6 Alternating Futuristic Glass-Framed Product Panels */}
          <div className="space-y-10 sm:space-y-12">
            {PRODUCTS.map((prod, idx) => {
              const previewOnLeft = idx % 2 === 0;
              const displayName =
                prod.name === 'DEPARTMENT MONITORING SYSTEM'
                  ? 'Department Monitoring System'
                  : prod.name === 'SALES TRACKER'
                    ? 'Sales Tracker'
                    : prod.name;

              return (
                <motion.div
                  id={`product-${prod.slug}`}
                  key={prod.slug}
                  initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                  whileInView={prefersReduced ? undefined : { opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.18 }}
                  transition={{ duration: 0.42, delay: Math.min(idx * 0.06, 0.3), ease: [0.16, 1, 0.3, 1] }}
                  className="scroll-mt-28 relative rounded-3xl border border-[#3A3A52] bg-gradient-to-br from-[#2A1E4D]/60 via-[#181235]/90 to-[#0E0B1D] p-6 sm:p-8 lg:p-10 shadow-[0_24px_72px_-24px_rgba(90,59,140,0.4)] hover:border-[#8B7CC7]/60 transition-colors overflow-hidden"
                >
                  {/* Subtle Corner Radial Glow Inside Panel */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute -top-24 ${
                      previewOnLeft ? '-left-24' : '-right-24'
                    } w-72 h-72 rounded-full blur-3xl opacity-25`}
                    style={{
                      background:
                        idx % 2 === 0
                          ? 'radial-gradient(circle, #8B7CC7 0%, transparent 70%)'
                          : 'radial-gradient(circle, #5A3B8C 0%, transparent 70%)',
                    }}
                  />

                  <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                    {/* Crisp UI Preview Frame */}
                    <div className={`lg:col-span-6 ${previewOnLeft ? 'lg:order-1' : 'lg:order-2'}`}>
                      <div
                        onClick={() => onNavigate(`/products/${prod.slug}`)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onNavigate(`/products/${prod.slug}`);
                          }
                        }}
                        className="rounded-2xl border border-[#8B7CC7]/30 bg-[#0E0B1D] p-2 hover:border-[#C9C2E3]/60 shadow-[0_18px_48px_-14px_rgba(14,11,29,0.85)] transition-colors cursor-pointer"
                      >
                        <ProductDashboardMockup product={prod} />
                      </div>
                    </div>

                    {/* Structured Editorial Copy + Actions */}
                    <div className={`lg:col-span-6 ${previewOnLeft ? 'lg:order-2' : 'lg:order-1'}`}>
                      <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#C9C2E3]/75 mb-3">
                        <span className="font-mono-tabular font-semibold text-[#8B7CC7]">
                          0{idx + 1}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{prod.category}</span>
                      </div>

                      <h2 className="font-display font-extrabold text-3xl sm:text-4xl leading-[1.14] tracking-tight mb-4">
                        <span className="bg-gradient-to-r from-white via-[#EAE6FA] to-[#A78BFA] bg-clip-text text-transparent">
                          {displayName}
                        </span>
                      </h2>

                      <p className="text-base text-[#C9C2E3]/90 leading-relaxed mb-6">
                        {prod.longDescription}
                      </p>

                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5 text-xs sm:text-[13px] text-[#C9C2E3] mb-8">
                        {prod.modules.map((mod) => (
                          <li key={mod} className="flex items-start gap-2">
                            <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#8B7CC7] shrink-0" />
                            <span>{mod}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="flex flex-wrap items-center gap-4">
                        <button
                          type="button"
                          onClick={() => onNavigate(`/products/${prod.slug}`)}
                          className="btn-shimmer inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm font-semibold bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] text-white shadow-[0_0_24px_-6px_rgba(90,59,140,0.75)] hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <span>Explore {PRODUCT_SHORT_LABELS[prod.slug] ?? prod.name}</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => onOpenCollab(`10-Day Premium Trial: ${prod.name}`)}
                          className="text-sm font-semibold text-[#C9C2E3] hover:text-white underline underline-offset-4 decoration-[#8B7CC7]/40 hover:decoration-[#C9C2E3] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Start 10-Day Trial
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. QUIET CONSULTATION CTA CLOSING BAND */}
      <section className="py-20 bg-[#0E0B1D] border-t border-[#3A3A52]/70">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 text-center">
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white mb-4">
            Built to Turn Complex Workflows Into Clear Execution
          </h2>
          <p className="text-base text-[#C9C2E3]/80 max-w-2xl mx-auto leading-relaxed mb-8">
            Explore any platform above with a full 10-day premium trial or connect with our
            engineering team in Pune for a guided enterprise walkthrough.
          </p>
          <button
            type="button"
            onClick={() => onOpenCollab('Product Suite Consultation')}
            className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-sm font-semibold bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] text-white hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Book a Consultation</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
}

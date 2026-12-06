import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { SmartImage } from './MotionPrimitives';
import { PORTFOLIO_CLIENTS } from '../data/mindlyftData';

interface HomeCaseStudiesShowcaseProps {
  onNavigate: (path: string) => void;
}

const FEATURED_SLUGS = [
  'v-ramp-automation',
  'devionx-technologies',
  'derma-space-clinic',
  'clevrr-ai',
  'prakior',
  'rovel-drives',
  'colega-a',
];

export function HomeCaseStudiesShowcase({ onNavigate }: HomeCaseStudiesShowcaseProps) {
  const prefersReduced = useReducedMotion();

  const featuredClients = useMemo(
    () =>
      FEATURED_SLUGS.map((slug) => PORTFOLIO_CLIENTS.find((c) => c.slug === slug)).filter(
        (c): c is (typeof PORTFOLIO_CLIENTS)[number] => Boolean(c)
      ),
    []
  );

  const [activeIndex, setActiveIndex] = useState<number>(0);
  const activeClient = featuredClients[activeIndex] ?? featuredClients[0];

  return (
    <section className="relative py-24 sm:py-28 bg-[#0E0B1D] text-white border-t border-[#3A3A52]/40 overflow-hidden">
      {/* Subtle Violet Backglow behind Preview Stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 w-[540px] h-[540px] rounded-full blur-3xl opacity-25"
        style={{
          background:
            'radial-gradient(circle, rgba(139, 124, 199, 0.55) 0%, rgba(42, 30, 77, 0.25) 55%, transparent 80%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
        {/* Header Row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 sm:mb-14">
          <h2 className="font-display font-bold text-3xl sm:text-5xl tracking-tight text-white">
            Case Studies
          </h2>
          <p className="text-sm sm:text-base text-[#C9C2E3] max-w-md leading-relaxed">
            Proven results, measurable impact—explore the transformations we&apos;ve delivered
            across AI, automation, and software engineering.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Interactive Client Index List */}
          <div className="lg:col-span-6 border-t border-[#3A3A52]/65">
            {featuredClients.map((client, idx) => {
              const isActive = idx === activeIndex;
              const numLabel = String(idx + 1).padStart(2, '0');

              return (
                <button
                  key={client.slug}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onFocus={() => setActiveIndex(idx)}
                  onClick={() => onNavigate(`/case-studies/${client.slug}`)}
                  className={`group w-full text-left flex items-center justify-between gap-4 px-4 sm:px-5 py-4 sm:py-5 border-b border-[#3A3A52]/65 transition-all duration-300 cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-[#2A1E4D]/90 via-[#5A3B8C]/45 to-[#2A1E4D]/25'
                      : 'hover:bg-[#2A1E4D]/35'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-3 sm:gap-5 min-w-0">
                    <span
                      className={`font-mono-tabular text-xs font-semibold transition-colors ${
                        isActive ? 'text-[#C9C2E3]' : 'text-[#8B7CC7]/75'
                      }`}
                    >
                      {numLabel}
                    </span>

                    <span className="font-display font-bold text-base sm:text-xl text-white tracking-tight truncate">
                      {client.name}
                    </span>

                    <span className="hidden sm:inline-flex items-center gap-2 text-[11px] font-medium text-[#C9C2E3]/80">
                      {client.stack.slice(0, 2).map((tag) => (
                        <span
                          key={tag}
                          className="px-2.5 py-0.5 rounded-md border border-[#3A3A52] bg-[#0E0B1D]/70"
                        >
                          {tag}
                        </span>
                      ))}
                    </span>
                  </div>

                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all ${
                      isActive
                        ? 'bg-[#5A3B8C] text-white translate-x-0.5 -translate-y-0.5'
                        : 'text-[#8B7CC7] group-hover:text-white'
                    }`}
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </button>
              );
            })}

            <div className="pt-5 flex items-center justify-between text-xs text-[#C9C2E3]/80 px-2">
              <span>Hover a client to preview · Click to open full case study</span>
              <button
                type="button"
                onClick={() => onNavigate('/portfolio#our-clients')}
                className="font-semibold text-[#8B7CC7] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                All {PORTFOLIO_CLIENTS.length} Clients →
              </button>
            </div>
          </div>

          {/* Right Animated Floating Visual Stage */}
          <div className="lg:col-span-6">
            <div className="relative rounded-3xl border border-[#3A3A52] bg-gradient-to-br from-[#2A1E4D]/55 via-[#0E0B1D] to-[#2A1E4D]/40 p-3 sm:p-4 shadow-[0_30px_90px_-25px_rgba(90,59,140,0.55)]">
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-[#0E0B1D] border border-[#3A3A52]/70">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeClient.slug}
                    initial={prefersReduced ? false : { opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={prefersReduced ? undefined : { opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full h-full relative"
                  >
                    <SmartImage
                      src={activeClient.image}
                      alt={`${activeClient.name} — ${activeClient.headline}`}
                      fallbackTitle={activeClient.name}
                      className="w-full h-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E0B1D] via-[#0E0B1D]/25 to-transparent"
                    />

                    {/* Bottom Info Overlay */}
                    <div className="absolute inset-x-5 bottom-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                      <div className="min-w-0">
                        <div className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-[#C9C2E3] mb-1">
                          {activeClient.sector}
                        </div>
                        <h3 className="font-display font-bold text-lg sm:text-2xl text-white leading-snug">
                          {activeClient.headline}
                        </h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => onNavigate(`/case-studies/${activeClient.slug}`)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white bg-[#5A3B8C] hover:bg-[#8B7CC7] border border-[#C9C2E3]/30 transition-all whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span className="font-mono-tabular">{activeClient.impactMetric}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

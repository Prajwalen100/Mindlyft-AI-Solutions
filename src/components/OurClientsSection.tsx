import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { SectionHeading } from './MotionPrimitives';
import { PORTFOLIO_CLIENTS } from '../data/mindlyftData';

interface OurClientsSectionProps {
  onNavigate: (path: string) => void;
  onOpenCollab: (topic?: string) => void;
}

export function OurClientsSection({ onNavigate, onOpenCollab }: OurClientsSectionProps) {
  return (
    <section
      id="our-clients"
      className="scroll-mt-20 relative py-20 bg-[#06091E] text-white border-t border-white/10 overflow-hidden"
    >
      {/* Ambient Radial Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[820px] h-[320px] rounded-full blur-3xl opacity-25"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(68, 127, 231, 0.35) 0%, rgba(95, 55, 215, 0.18) 50%, transparent 80%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 mb-10 border-b border-white/10">
          <SectionHeading
            kicker="Our Clients · Case Studies"
            title="Organisations We"
            highlight="Build With"
            description="Delivering tailored AI platforms, intelligent automation, and enterprise engineering across industries. Click any client to open its case study."
            dark
            className="max-w-2xl"
          />

          <button
            type="button"
            onClick={() => onOpenCollab('Client Project Inquiry')}
            className="btn-shimmer inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-[#5F37D7] to-[#447FE7] shadow-[0_0_24px_-6px_rgba(68,127,231,0.7)] hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer self-start lg:self-end"
          >
            <span>Work With Us</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Client Cards with Official Logos (2x5 Desktop Grid) — Click Opens Case Study */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
          {PORTFOLIO_CLIENTS.map((client) => (
            <button
              key={client.slug}
              type="button"
              onClick={() => onNavigate(`/case-studies/${client.slug}`)}
              className="group relative text-left rounded-2xl border border-white/12 bg-white/[0.04] hover:bg-white/[0.08] hover:border-[#63A2FF]/60 hover:shadow-[0_14px_36px_-14px_rgba(68,127,231,0.45)] transition-all duration-250 p-4 flex flex-col justify-between gap-3.5 cursor-pointer"
            >
              <div>
                <div className="h-24 w-full rounded-xl bg-white px-4 py-3 flex items-center justify-center overflow-hidden shadow-sm mb-3.5">
                  <img
                    src={client.logo}
                    alt={`${client.name} logo`}
                    loading="lazy"
                    className="max-h-16 max-w-full w-auto object-contain group-hover:scale-105 transition-transform duration-300"
                  />
                </div>

                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-mono-tabular text-[11px] font-semibold text-[#7E8BB3]">
                    {client.index}
                  </span>
                  <span className="text-[11px] text-[#A5B1D6] truncate">
                    {client.sector}
                  </span>
                </div>

                <h3 className="font-display font-bold text-sm sm:text-base text-white group-hover:text-[#98BAFF] transition-colors leading-snug">
                  {client.name}
                </h3>
              </div>

              <div className="pt-2.5 border-t border-white/10 flex items-center justify-between gap-2">
                <span className="font-mono-tabular text-xs font-semibold text-[#7DD3FC]">
                  {client.impactMetric} · Case Study
                </span>
                <ArrowUpRight className="w-4 h-4 text-[#7DD3FC] opacity-75 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

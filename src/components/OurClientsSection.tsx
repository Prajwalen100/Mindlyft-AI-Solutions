import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { PORTFOLIO_CLIENTS } from '../data/mindlyftData';

interface OurClientsSectionProps {
  onNavigate: (path: string) => void;
  onOpenCollab: (topic?: string) => void;
}

export function OurClientsSection({ onNavigate, onOpenCollab }: OurClientsSectionProps) {
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="our-clients"
      className="scroll-mt-20 relative py-16 bg-[#03040D] text-white border-t border-[#293148]/65 overflow-hidden"
    >
      {/* Ambient Radial Violet Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[820px] h-[340px] rounded-full blur-3xl opacity-35"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(139, 124, 199, 0.35) 0%, rgba(90, 59, 140, 0.22) 50%, transparent 80%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col items-center text-center gap-5 pb-7 mb-8 border-b border-[#3A3A52]/65">
          <div className="max-w-2xl">
            <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C9C2E3]/80 mb-3">
              Our Clients · Case Studies
            </div>
            <h2 className="font-display font-bold text-2xl sm:text-4xl tracking-tight text-white mb-3">
              Organisations We{' '}
              <span className="bg-gradient-to-r from-[#C9C2E3] via-[#8B7CC7] to-white bg-clip-text text-transparent">
                Build With
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-[#C9C2E3]/90 leading-relaxed">
              Delivering tailored AI platforms, intelligent automation, and enterprise engineering
              across industries. Click any client to open its case study.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onOpenCollab('Client Project Inquiry')}
            className="btn-shimmer inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] border border-[#C9C2E3]/30 shadow-[0_0_24px_-6px_rgba(139,124,199,0.75)] hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Work With Us</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Client Cards with Official Logos (2x5 Desktop Grid) — Click Opens Case Study */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {PORTFOLIO_CLIENTS.map((client, idx) => (
            <motion.button
              key={client.slug}
              type="button"
              initial={prefersReduced ? false : { opacity: 0, y: 18, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.45, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1] }}
              whileHover={prefersReduced ? undefined : { y: -4 }}
              onClick={() => onNavigate(`/case-studies/${client.slug}`)}
              className="group relative text-center rounded-2xl border border-[#293148] bg-gradient-to-br from-[#0E1428] to-[#090D1B] hover:from-[#15203D] hover:to-[#0D142A] hover:border-[#447FE7] hover:shadow-[0_14px_38px_-14px_rgba(68,127,231,0.42)] transition-all duration-250 p-3 flex flex-col items-center justify-between gap-3 cursor-pointer"
            >
              <div className="h-20 w-full rounded-xl bg-white px-4 py-3 flex items-center justify-center overflow-hidden shadow-sm">
                <img
                  src={client.logo}
                  alt={`${client.name} logo`}
                  loading="lazy"
                  className="max-h-14 max-w-full w-auto object-contain group-hover:scale-105 transition-transform duration-300"
                />
              </div>

              <h3 className="font-display font-bold text-xs sm:text-sm text-white group-hover:text-[#C9C2E3] transition-colors leading-snug text-center w-full">
                {client.name}
              </h3>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}

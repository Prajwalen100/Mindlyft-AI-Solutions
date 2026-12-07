import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { AboutAuroraCanvas } from './AboutAuroraCanvas';
import { KineticHeadline, Reveal, SectionKicker } from './MotionPrimitives';

interface AboutPurposeSectionProps {
  onNavigate: (path: string) => void;
  variant?: 'home' | 'portfolio';
  id?: string;
}

const PORTFOLIO_DELIVERY_POINTS = [
  'Agentic AI, SLMs & Private RAG',
  'Enterprise Cloud & Automation Suites',
  'Robotics, UAV & Spatial R&D',
] as const;

export function AboutPurposeSection({
  onNavigate,
  variant = 'home',
  id,
}: AboutPurposeSectionProps) {
  const isPortfolio = variant === 'portfolio';
  const bottomBoundaryColor = isPortfolio ? '#0E0B1D' : '#080B1A';

  return (
    <section
      id={id}
      className="relative py-14 sm:py-16 text-white overflow-hidden"
      style={{
        background: isPortfolio
          ? 'linear-gradient(160deg, #0E0B1D 0%, #2A1E4D 48%, #1B133A 82%, #0E0B1D 100%)'
          : 'linear-gradient(155deg, #130B3B 0%, #1F1458 50%, #0D1940 85%, #080B1A 100%)',
      }}
    >
      {/* Interactive Aurora Ribbon & Neural Constellation Canvas */}
      <AboutAuroraCanvas
        className="absolute inset-0 w-full h-full z-0"
        palette={isPortfolio ? 'violet' : 'default'}
      />

      {/* Highlighted Radial Spotlight Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background: isPortfolio
            ? 'radial-gradient(66% 58% at 50% 44%, rgba(90, 59, 140, 0.38) 0%, rgba(139, 124, 199, 0.16) 46%, rgba(14, 11, 29, 0.48) 100%)'
            : 'radial-gradient(66% 58% at 50% 44%, rgba(95, 55, 215, 0.34) 0%, rgba(68, 127, 231, 0.16) 46%, rgba(8, 11, 26, 0.45) 100%)',
        }}
      />

      {/* Top Boundary Feathering */}
      {isPortfolio && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-16 z-[2]"
          style={{
            background: 'linear-gradient(180deg, #0E0B1D 0%, rgba(14, 11, 29, 0) 100%)',
          }}
        />
      )}

      {/* Seamless Bottom Boundary Dissolve into Next Dark Section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 z-[2]"
        style={{
          background: `linear-gradient(180deg, rgba(14, 11, 29, 0) 0%, ${bottomBoundaryColor} 100%)`,
        }}
      />

      <div className="relative z-10 max-w-5xl mx-auto px-5 sm:px-8">
        <Reveal>
          <div
            className={`relative rounded-3xl backdrop-blur-xl text-center overflow-hidden ${
              isPortfolio
                ? 'px-5 py-6 sm:px-8 sm:py-8 border border-[#8B7CC7]/45 bg-gradient-to-br from-[#2A1E4D]/85 via-[#171133]/92 to-[#0E0B1D]/95 shadow-[0_24px_90px_-18px_rgba(90,59,140,0.6)]'
                : 'px-6 py-8 sm:px-10 sm:py-10 border border-[#63A2FF]/35 bg-gradient-to-br from-[#141046]/85 via-[#0E1338]/92 to-[#090D28]/95 shadow-[0_24px_90px_-18px_rgba(95,55,215,0.55)]'
            }`}
          >
            {/* Top Luminous Light-Bar */}
            <div
              aria-hidden="true"
              className={`absolute top-0 inset-x-10 h-[2px] bg-gradient-to-r from-transparent ${
                isPortfolio ? 'via-[#C9C2E3]/85' : 'via-[#6EE7FF]/85'
              } to-transparent`}
            />

            {isPortfolio ? (
              <div className="relative z-10 max-w-3xl mx-auto">
                <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C9C2E3]/80 mb-4">
                  Delivery Footprint · Case-Backed Engineering
                </div>

                <h2 className="font-display font-extrabold text-xl sm:text-3xl leading-[1.14] tracking-[-0.025em] text-white text-balance mb-3">
                  Architecting Production AI{' '}
                  <span className="bg-gradient-to-r from-[#C9C2E3] via-[#8B7CC7] to-white bg-clip-text text-transparent">
                    Across Global Industries
                  </span>
                </h2>

                <p className="text-xs sm:text-sm text-[#C9C2E3] leading-relaxed max-w-2xl mx-auto">
                  Every solution in our portfolio pairs domain-specific models and multi-agent
                  automation with hardened enterprise infrastructure—built for measurable speed,
                  clarity, and reliability.
                </p>

                <div className="mt-5 pt-4 border-t border-white/12 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] sm:text-xs text-[#C9C2E3]">
                  {PORTFOLIO_DELIVERY_POINTS.map((point) => (
                    <span key={point} className="inline-flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#8B7CC7] shrink-0" />
                      <span>{point}</span>
                    </span>
                  ))}
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate('/portfolio#our-clients')}
                    className="btn-shimmer inline-flex items-center justify-center gap-2 px-5 py-2 rounded-full text-xs font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] border border-[#C9C2E3]/30 shadow-[0_0_24px_-4px_rgba(139,124,199,0.75)] hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Explore Client Case Studies</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('/rd')}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-full text-xs font-semibold text-[#C9C2E3] bg-[#0E0B1D]/70 border border-[#3A3A52] hover:border-[#8B7CC7] hover:text-white transition-all whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Explore R&amp;D Labs
                  </button>
                </div>
              </div>
            ) : (
              <div className="relative z-10 max-w-3xl mx-auto">
                <SectionKicker dark align="center" className="mb-4">
                  About MindLyft AI · Purpose &amp; Direction
                </SectionKicker>

                <KineticHeadline
                  as="h2"
                  text="Intelligence That Moves"
                  highlightText="Every Workflow Forward"
                  darkSurface
                  className="font-display font-extrabold text-2xl sm:text-4xl leading-[1.14] tracking-[-0.025em] text-white text-balance mb-4"
                />

                <p className="text-sm sm:text-base text-[#DCE4FF] leading-relaxed max-w-2xl mx-auto">
                  We unite enterprise AI platforms, autonomous workflow automation, and applied
                  robotics R&amp;D—transforming everyday operational friction into measurable velocity.
                </p>

                <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => onNavigate('/portfolio')}
                    className="btn-shimmer inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-[#5F37D7] to-[#447FE7] shadow-[0_0_24px_-4px_rgba(95,55,215,0.85)] hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Discover Our Journey</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('/services')}
                    className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold text-white bg-white/10 border border-white/25 hover:border-[#98BAFF] hover:bg-white/18 transition-all whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Explore Capabilities
                  </button>
                </div>
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Bot,
  BrainCircuit,
  Cpu,
  Layers,
  Rocket,
  Workflow,
} from 'lucide-react';
import { AboutPurposeSection } from '../components/AboutPurposeSection';
import { ClientTestimonialsCarousel } from '../components/ClientTestimonialsCarousel';
import { CtaBackdropCanvas } from '../components/CtaBackdropCanvas';
import { FaqSection } from '../components/FaqSection';
import { HeroMorphSection } from '../components/HeroMorphSection';
import { PartnersLogoGrid } from '../components/PartnersLogoGrid';
import { TaglineWaveCanvas } from '../components/TaglineWaveCanvas';
import { WhyChooseSection } from '../components/WhyChooseSection';
import {
  KineticHeadline,
  Reveal,
  SectionHeading,
} from '../components/MotionPrimitives';
import { FUTURE_CAPABILITIES } from '../data/mindlyftData';

interface HomePageProps {
  onNavigate: (path: string) => void;
  onOpenCollab: (topic?: string) => void;
}

const CAPABILITY_ICONS = [BrainCircuit, Workflow, Bot, Cpu, Layers];

export function HomePage({ onNavigate, onOpenCollab }: HomePageProps) {
  const prefersReduced = useReducedMotion();

  const [activeCapability, setActiveCapability] = useState<string>(FUTURE_CAPABILITIES[0].id);
  const [capabilitiesPaused, setCapabilitiesPaused] = useState<boolean>(false);

  useEffect(() => {
    if (prefersReduced || capabilitiesPaused) return;
    const timer = window.setInterval(() => {
      setActiveCapability((prev) => {
        const idx = FUTURE_CAPABILITIES.findIndex((c) => c.id === prev);
        const nextIdx = idx < 0 ? 0 : (idx + 1) % FUTURE_CAPABILITIES.length;
        return FUTURE_CAPABILITIES[nextIdx].id;
      });
    }, 3000);
    return () => window.clearInterval(timer);
  }, [prefersReduced, capabilitiesPaused]);

  const activeCapIndex = Math.max(
    0,
    FUTURE_CAPABILITIES.findIndex((c) => c.id === activeCapability)
  );
  const activeCapData = FUTURE_CAPABILITIES[activeCapIndex];

  return (
    <div className="bg-white text-[#0B0F26] overflow-x-clip">
      {/* SECTION 1: FULL-SCREEN 3D PARTICLE MORPH HERO */}
      <HeroMorphSection onStartProject={() => onOpenCollab('Start a Project')} />

      {/* SECTION 2: TAGLINE (Before Collaboration & Partners) */}
      <section
        id="brand-statement"
        className="relative py-24 sm:py-28 bg-[#03040D] text-white overflow-hidden"
      >
        {/* Silky Monochrome Flowing Wave Ribbon Animation */}
        <TaglineWaveCanvas className="absolute inset-0 w-full h-full z-0" />

        {/* Subtle Center Scrim & Edge Feathering for Seamless Continuity */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none z-[1]"
          style={{
            background:
              'radial-gradient(ellipse 54% 58% at 50% 48%, rgba(3, 4, 13, 0.68) 0%, rgba(3, 4, 13, 0.18) 70%, transparent 100%), linear-gradient(180deg, #03040D 0%, transparent 20%, transparent 86%, #03040D 100%)',
          }}
        />

        <div className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 text-center">
          <Reveal>
            <h2 className="font-display font-bold text-2xl sm:text-4xl lg:text-[42px] leading-[1.22] tracking-[-0.02em] text-white max-w-3xl mx-auto mb-4 drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)]">
              Beyond Automation. Into Intelligence — built for real work and the real world.
            </h2>

            <p className="text-sm sm:text-base text-[#B9B7E3] max-w-xl mx-auto leading-relaxed mb-8">
              Where human creativity meets intelligent engineering to build adaptive systems that
              shape tomorrow.
            </p>

            <button
              type="button"
              onClick={() => onOpenCollab('Start a Project')}
              className="inline-flex items-center justify-center px-7 py-3 rounded-full text-sm font-semibold text-[#0B0F26] bg-white hover:bg-white/90 hover:scale-[1.03] active:scale-[0.98] shadow-[0_8px_28px_-4px_rgba(255,255,255,0.28)] transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Get Started
            </button>
          </Reveal>
        </div>
      </section>

      {/* SECTION 3: TRUSTED PARTNERS RIBBON */}
      <section className="bg-[#03040D] text-white py-5 sm:py-6 overflow-hidden">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="border-t border-white/10 pt-5 sm:pt-6 flex items-center gap-6 sm:gap-10">
            <span className="font-display text-xs sm:text-sm font-bold uppercase tracking-[0.16em] bg-gradient-to-r from-[#C4B5FD] to-[#6EE7FF] bg-clip-text text-transparent whitespace-nowrap shrink-0">
              Trusted By
            </span>
            <PartnersLogoGrid />
          </div>
        </div>
      </section>

      {/* SECTION 4: ABOUT MINDLYFT AI · PURPOSE & DIRECTION */}
      <AboutPurposeSection onNavigate={onNavigate} />

      {/* SECTION 5: HOW MINDLYFT AI SEES THE FUTURE */}
      <section className="py-20 bg-[#080B1A] text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <SectionHeading
            kicker="How MindLyft AI Sees the Future"
            title="Beyond Technology."
            highlight="Into Possibilities."
            description="Five integrated capabilities uniting applied artificial intelligence, intelligent automation, robotics, R&D, and enterprise digital transformation."
            dark
            align="center"
            className="max-w-5xl mb-12"
          />

          <div
            onMouseEnter={() => setCapabilitiesPaused(true)}
            onMouseLeave={() => setCapabilitiesPaused(false)}
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center"
          >
            <div className="lg:col-span-5 flex items-center justify-center">
              <div className="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center">
                {/* Rotating Orbital Constellation */}
                <motion.div
                  animate={prefersReduced ? undefined : { rotate: 360 }}
                  transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
                  className="absolute inset-0"
                >
                  <svg viewBox="0 0 320 320" className="w-full h-full">
                    <circle
                      cx="160"
                      cy="160"
                      r="128"
                      fill="none"
                      stroke="rgba(255,255,255,0.14)"
                      strokeWidth="1"
                      strokeDasharray="6 6"
                    />
                    <circle
                      cx="160"
                      cy="160"
                      r="92"
                      fill="none"
                      stroke="rgba(68,127,231,0.32)"
                      strokeWidth="1.5"
                    />

                    {FUTURE_CAPABILITIES.map((cap, idx) => {
                      const angle = (idx / 5) * Math.PI * 2 - Math.PI / 2;
                      const nx = 160 + Math.cos(angle) * 124;
                      const ny = 160 + Math.sin(angle) * 124;
                      const isActive = cap.id === activeCapability;
                      return (
                        <g key={cap.id}>
                          <line
                            x1="160"
                            y1="160"
                            x2={nx}
                            y2={ny}
                            stroke={isActive ? '#447FE7' : 'rgba(255,255,255,0.14)'}
                            strokeWidth={isActive ? '2.5' : '1'}
                          />
                          {isActive && !prefersReduced && (
                            <circle r="3.5" fill="#FFFFFF">
                              <animateMotion
                                dur="1.5s"
                                repeatCount="indefinite"
                                path={`M160,160 L${nx},${ny}`}
                              />
                            </circle>
                          )}
                        </g>
                      );
                    })}
                  </svg>

                  {FUTURE_CAPABILITIES.map((cap, idx) => {
                    const Icon = CAPABILITY_ICONS[idx];
                    const angle = (idx / 5) * Math.PI * 2 - Math.PI / 2;
                    const xPct = 50 + Math.cos(angle) * 38.7;
                    const yPct = 50 + Math.sin(angle) * 38.7;
                    const isActive = cap.id === activeCapability;

                    return (
                      <button
                        key={cap.id}
                        type="button"
                        aria-label={cap.title}
                        onMouseEnter={() => setActiveCapability(cap.id)}
                        onFocus={() => setActiveCapability(cap.id)}
                        onClick={() => setActiveCapability(cap.id)}
                        style={{ left: `${xPct}%`, top: `${yPct}%` }}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-2xl flex items-center justify-center border transition-all duration-300 cursor-pointer ${
                          isActive
                            ? 'bg-gradient-to-br from-[#5F37D7] to-[#447FE7] border-white text-white scale-[1.15] shadow-lg shadow-[#447FE7]/45'
                            : 'bg-[#101633] border-white/20 text-white/75 hover:text-white hover:border-[#447FE7]'
                        }`}
                      >
                        <motion.span
                          animate={prefersReduced ? undefined : { rotate: -360 }}
                          transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
                          className="inline-flex items-center justify-center"
                        >
                          <Icon className="w-5 h-5" />
                        </motion.span>
                      </button>
                    );
                  })}
                </motion.div>

                {/* Stationary Center MindLyft Hub */}
                <div className="relative z-10 w-24 h-24 rounded-full bg-gradient-to-br from-[#5F37D7] to-[#447FE7] flex flex-col items-center justify-center text-center shadow-2xl shadow-[#5F37D7]/50 border border-white/25 pointer-events-none">
                  <span className="font-display font-extrabold text-xs tracking-wide text-white">
                    MindLyft
                  </span>
                  <span className="font-mono-tabular text-[10px] text-white/80">
                    {activeCapData.number}
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              {(() => {
                const ActiveCapIcon = CAPABILITY_ICONS[activeCapIndex] ?? Cpu;
                return (
                  <div className="relative rounded-2xl border border-white/12 bg-gradient-to-br from-[#13183A]/90 via-[#0E1330]/95 to-[#090D22] p-8 sm:p-10 overflow-hidden">
                    <div
                      aria-hidden="true"
                      className="absolute top-0 inset-x-10 h-[1px] bg-gradient-to-r from-transparent via-[#6EE7FF]/60 to-transparent"
                    />

                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeCapData.id}
                        initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                      >
                        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#5F37D7]/35 to-[#447FE7]/25 border border-[#63A2FF]/35 flex items-center justify-center text-[#6EE7FF] mb-5">
                          <ActiveCapIcon className="w-5 h-5" />
                        </div>

                        <h3 className="font-display font-bold text-2xl sm:text-3xl text-white tracking-tight mb-3">
                          {activeCapData.title}
                        </h3>

                        <p className="text-base sm:text-lg text-[#C9D2F0] leading-relaxed max-w-xl">
                          {activeCapData.summary}
                        </p>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6: WHY CHOOSE MINDLYFT AI */}
      <WhyChooseSection />

      {/* SECTION 7: CLIENT TESTIMONIALS */}
      <ClientTestimonialsCarousel />

      {/* SECTION 8: FREQUENTLY ASKED QUESTIONS */}
      <FaqSection onOpenCollab={onOpenCollab} />

      {/* SECTION 10: CALL TO ACTION */}
      <section className="relative py-28 bg-[#050717] text-white overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(75% 70% at 50% 0%, rgba(95, 55, 215, 0.24) 0%, rgba(68, 127, 231, 0.08) 45%, rgba(5, 7, 23, 0) 78%), radial-gradient(65% 65% at 50% 100%, rgba(68, 127, 231, 0.22) 0%, rgba(95, 55, 215, 0.1) 45%, rgba(5, 7, 23, 0) 80%)',
          }}
        />
        <CtaBackdropCanvas className="absolute inset-0 w-full h-full z-0" />

        <div className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 text-center">
          <Reveal>
            <motion.div
              animate={prefersReduced ? undefined : { y: [0, -7, 0] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
              className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#5F37D7] to-[#447FE7] text-white flex items-center justify-center mx-auto mb-6 shadow-lg shadow-[#5F37D7]/40"
            >
              <Rocket className="w-6 h-6" />
            </motion.div>
            <KineticHeadline
              as="h2"
              text="Have an Idea? Let's Build"
              highlightText="the Future Together."
              darkSurface
              italicHighlight
              className="font-display font-extrabold text-3xl sm:text-5xl leading-tight text-white mb-5"
            />
            <p className="text-base sm:text-lg text-white/80 max-w-2xl mx-auto leading-relaxed mb-9">
              Whether you&apos;re exploring AI, developing innovative products, or transforming your
              business, MindLyft AI is ready to collaborate.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => onOpenCollab('Start a Project')}
                className="btn-shimmer inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm sm:text-base font-semibold text-white bg-gradient-to-r from-[#5F37D7] to-[#447FE7] shadow-lg shadow-[#5F37D7]/30 hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                Start a Project
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onOpenCollab('General Contact')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm sm:text-base font-semibold text-white border border-white/25 bg-[#0C1232]/85 hover:bg-white/18 transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                Contact Us
              </button>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}

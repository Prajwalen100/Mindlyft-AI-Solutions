import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Activity, GitBranch, Sliders } from 'lucide-react';
import { SectionKicker } from './MotionPrimitives';
import type { ProductExperience } from '../data/productExperiences';

interface WorkflowControlStageProps {
  experience: ProductExperience;
}

const STAGE_STYLES = [
  {
    gradient: 'from-[#9333EA] via-[#7C3AED] to-[#5F37D7]',
    barGradient: 'from-[#A855F7] to-[#5F37D7]',
    nodeHex: '#A855F7',
    glow: 'shadow-[0_24px_65px_-14px_rgba(147,51,234,0.52)]',
    collapsedHeightClass: 'h-[148px]',
    icon: Sliders,
  },
  {
    gradient: 'from-[#2563EB] via-[#3B82F6] to-[#1D4ED8]',
    barGradient: 'from-[#3B82F6] to-[#1E40AF]',
    nodeHex: '#3B82F6',
    glow: 'shadow-[0_24px_65px_-14px_rgba(59,130,246,0.52)]',
    collapsedHeightClass: 'h-[208px]',
    icon: GitBranch,
  },
  {
    gradient: 'from-[#10B981] via-[#059669] to-[#0D9488]',
    barGradient: 'from-[#34D399] to-[#059669]',
    nodeHex: '#10B981',
    glow: 'shadow-[0_24px_65px_-14px_rgba(16,185,129,0.48)]',
    collapsedHeightClass: 'h-[268px]',
    icon: Activity,
  },
];

export function WorkflowControlStage({ experience }: WorkflowControlStageProps) {
  const prefersReduced = useReducedMotion();
  const pillars = experience.pillars.slice(0, 3);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loopSeed, setLoopSeed] = useState(0);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef(false);

  // Reset to first stage when switching between products
  useEffect(() => {
    setActiveIndex(0);
    setLoopSeed((s) => s + 1);
  }, [experience.slug]);

  // Continuous infinite loop across stages 0 -> 1 -> 2 -> 0
  useEffect(() => {
    if (prefersReduced || pillars.length < 2) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % pillars.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [prefersReduced, pillars.length, loopSeed]);

  const selectStage = (idx: number) => {
    setActiveIndex(idx);
    setLoopSeed((s) => s + 1);
  };

  const handleTrackPointer = (clientX: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const targetIdx = ratio < 0.34 ? 0 : ratio < 0.67 ? 1 : 2;
    selectStage(targetIdx);
  };

  const activePillar = pillars[activeIndex] ?? pillars[0];
  const activeStyle = STAGE_STYLES[activeIndex] ?? STAGE_STYLES[0];

  return (
    <section className="py-16 sm:py-24 bg-[#070914] text-white border-b border-white/10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Section Heading */}
        <div className="max-w-2xl mx-auto text-center mb-12 sm:mb-16">
          <SectionKicker dark align="center" className="mb-3">
            Multiply Operational Clarity
          </SectionKicker>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white tracking-tight mb-3">
            Deep Control Across Every Workflow
          </h2>
          <p className="text-sm sm:text-base text-[#98A4C4]">
            Watch how {experience.displayTitle} balances structured rules, intelligent routing, and
            real-time operational telemetry.
          </p>
        </div>

        {/* DESKTOP INTERACTIVE MORPHING STAGE (HORIZONTAL SPECTRUM) */}
        <div className="hidden md:block max-w-5xl mx-auto">
          <div className="flex items-end justify-between gap-6 lg:gap-10 min-h-[340px]">
            {pillars.map((pillar, idx) => {
              const style = STAGE_STYLES[idx] ?? STAGE_STYLES[0];
              const Icon = style.icon;
              const isActive = idx === activeIndex;

              return (
                <div
                  key={pillar.id}
                  className={`flex flex-col items-center justify-end transition-all duration-500 ${
                    isActive ? 'flex-1 max-w-[460px]' : 'shrink-0 w-[68px]'
                  }`}
                >
                  {/* Morphing Card / Vertical Capsule */}
                  {isActive ? (
                    <motion.div
                      layout
                      initial={prefersReduced ? false : { opacity: 0.75, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ type: 'spring', stiffness: 250, damping: 26 }}
                      className={`w-full rounded-3xl bg-gradient-to-br ${style.gradient} ${style.glow} p-7 lg:p-8 text-left border border-white/20`}
                    >
                      <div className="flex items-center justify-between gap-3 mb-2">
                        <span className="font-mono-tabular text-xs font-semibold uppercase tracking-wider text-white/80">
                          0{idx + 1} · {experience.displayTitle}
                        </span>
                        <Icon className="w-5 h-5 text-white/85 shrink-0" />
                      </div>

                      <h3 className="font-display font-extrabold text-xl lg:text-2xl text-white mb-1.5">
                        {pillar.title}
                      </h3>

                      <p className="text-sm font-semibold text-white/90 mb-4">{pillar.headline}</p>

                      <p className="text-sm text-white/90 leading-relaxed mb-4">{pillar.detail}</p>

                      <p className="text-xs font-semibold text-white/95 pt-3 border-t border-white/20">
                        {pillar.bullet}
                      </p>
                    </motion.div>
                  ) : (
                    <motion.button
                      layout
                      type="button"
                      onClick={() => selectStage(idx)}
                      aria-label={`Inspect ${pillar.title}`}
                      className={`group relative w-[48px] ${style.collapsedHeightClass} rounded-full bg-gradient-to-b ${style.barGradient} flex flex-col items-center justify-end pb-4 border border-white/20 hover:brightness-110 transition-all cursor-pointer shadow-lg`}
                    >
                      <Icon className="w-4 h-4 text-white/90 group-hover:scale-110 transition-transform" />
                    </motion.button>
                  )}

                  {/* Vertical Stem & Glowing Node Anchor */}
                  <div className="flex flex-col items-center mt-2">
                    <div
                      className="w-px h-7 transition-opacity duration-300"
                      style={{
                        backgroundColor: style.nodeHex,
                        opacity: isActive ? 0.95 : 0.45,
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => selectStage(idx)}
                      aria-label={`Select stage ${pillar.title}`}
                      className="w-3.5 h-3.5 rounded-full transition-transform duration-300 cursor-pointer"
                      style={{
                        backgroundColor: style.nodeHex,
                        transform: isActive ? 'scale(1.25)' : 'scale(1)',
                        boxShadow: isActive ? `0 0 18px 4px ${style.nodeHex}` : 'none',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Interactive Scrubber Slider Bar */}
          <div className="max-w-2xl mx-auto mt-8">
            <div
              ref={trackRef}
              role="slider"
              tabIndex={0}
              aria-label="Workflow stage slider"
              aria-valuemin={1}
              aria-valuemax={pillars.length}
              aria-valuenow={activeIndex + 1}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight') {
                  selectStage((activeIndex + 1) % pillars.length);
                } else if (e.key === 'ArrowLeft') {
                  selectStage((activeIndex - 1 + pillars.length) % pillars.length);
                }
              }}
              onPointerDown={(e) => {
                isDraggingRef.current = true;
                e.currentTarget.setPointerCapture(e.pointerId);
                handleTrackPointer(e.clientX);
              }}
              onPointerMove={(e) => {
                if (isDraggingRef.current) {
                  handleTrackPointer(e.clientX);
                }
              }}
              onPointerUp={() => {
                isDraggingRef.current = false;
              }}
              onPointerCancel={() => {
                isDraggingRef.current = false;
              }}
              className="relative h-6 rounded-full bg-white/[0.08] border border-white/12 cursor-pointer select-none"
            >
              <motion.div
                aria-hidden="true"
                initial={false}
                animate={{
                  left: activeIndex === 0 ? '4px' : activeIndex === 1 ? 'calc(50% - 46px)' : 'calc(100% - 96px)',
                }}
                transition={{ type: 'spring', stiffness: 280, damping: 28 }}
                className="absolute top-1 bottom-1 w-[92px] rounded-full bg-gradient-to-b from-[#E2E8F0] to-[#94A3B8] shadow-md flex items-center justify-center gap-1"
              >
                <span className="w-[1.5px] h-2.5 rounded-full bg-[#334155]/70" />
                <span className="w-[1.5px] h-2.5 rounded-full bg-[#334155]/70" />
                <span className="w-[1.5px] h-2.5 rounded-full bg-[#334155]/70" />
              </motion.div>
            </div>

            {/* Subtle Clickable Stage Titles Below Track */}
            <div className="flex items-center justify-between text-xs mt-3 px-1">
              {pillars.map((pillar, idx) => (
                <button
                  key={pillar.id}
                  type="button"
                  onClick={() => selectStage(idx)}
                  className={`font-semibold transition-colors cursor-pointer ${
                    idx === activeIndex ? 'text-white' : 'text-[#8E9AB8] hover:text-white/85'
                  }`}
                >
                  {pillar.title}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* MOBILE / COMPACT VIEWPORT FALLBACK */}
        <div className="md:hidden space-y-5">
          <div className="grid grid-cols-3 gap-2">
            {pillars.map((pillar, idx) => {
              const style = STAGE_STYLES[idx] ?? STAGE_STYLES[0];
              const isActive = idx === activeIndex;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  onClick={() => selectStage(idx)}
                  className={`rounded-xl px-2.5 py-2.5 text-xs font-semibold transition-all cursor-pointer border ${
                    isActive
                      ? `bg-gradient-to-r ${style.gradient} text-white border-white/25`
                      : 'bg-white/[0.05] text-[#A9B5D6] border-white/10'
                  }`}
                >
                  <span className="block truncate">{pillar.title}</span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activePillar.id}
              initial={prefersReduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className={`rounded-2xl bg-gradient-to-br ${activeStyle.gradient} ${activeStyle.glow} p-6 border border-white/20`}
            >
              <div className="font-mono-tabular text-xs font-semibold text-white/80 mb-1">
                0{activeIndex + 1} · {experience.displayTitle}
              </div>
              <h3 className="font-display font-extrabold text-xl text-white mb-1">
                {activePillar.title}
              </h3>
              <p className="text-sm font-semibold text-white/90 mb-3">{activePillar.headline}</p>
              <p className="text-sm text-white/90 leading-relaxed mb-3">{activePillar.detail}</p>
              <p className="text-xs font-semibold text-white pt-3 border-t border-white/20">
                {activePillar.bullet}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

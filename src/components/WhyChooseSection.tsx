import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { Compass, Lightbulb, ShieldCheck, Users } from 'lucide-react';
import { CascadeWaveItem } from './EurekaAnimations';
import { SectionHeading, SpotlightCard } from './MotionPrimitives';

const DIFFERENTIATORS = [
  {
    number: '01',
    icon: ShieldCheck,
    title: 'Technology Leadership',
    desc: 'Full-spectrum capabilities uniting applied AI, software architecture, robotics, and UAV systems under one roof.',
  },
  {
    number: '02',
    icon: Lightbulb,
    title: 'Innovation-Driven Approach',
    desc: 'Dedicated R&D and rapid prototyping labs verify ambitious ideas early before committing enterprise resources.',
  },
  {
    number: '03',
    icon: Compass,
    title: 'Business-First Thinking',
    desc: 'Every model, product, and automation workflow is engineered for operational clarity and measurable business value.',
  },
  {
    number: '04',
    icon: Users,
    title: 'Collaborative Development',
    desc: 'Transparent co-creation alongside your domain teams from architecture discovery through long-term deployment.',
  },
] as const;

const CYCLE_DURATION_MS = 3200;

export function WhyChooseSection() {
  const prefersReduced = useReducedMotion();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const trackInView = useInView(trackRef, { once: true, amount: 0.01 });

  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [paused, setPaused] = useState<boolean>(false);

  useEffect(() => {
    if (prefersReduced || paused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % DIFFERENTIATORS.length);
    }, CYCLE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [prefersReduced, paused]);

  return (
    <section className="relative py-24 bg-[#F7F8FC] border-y border-[#0B0F26]/8 overflow-hidden">
      {/* Subtle Ambient Animated Light Field */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          animate={
            prefersReduced
              ? undefined
              : {
                  x: [0, 32, -16, 0],
                  y: [0, -20, 16, 0],
                }
          }
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-28 left-[10%] w-[420px] h-[420px] rounded-full blur-3xl opacity-35"
          style={{
            background:
              'radial-gradient(circle, rgba(95, 55, 215, 0.14) 0%, rgba(68, 127, 231, 0.08) 55%, transparent 75%)',
          }}
        />
        <motion.div
          animate={
            prefersReduced
              ? undefined
              : {
                  x: [0, -28, 18, 0],
                  y: [0, 24, -14, 0],
                }
          }
          transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-12 right-[8%] w-[460px] h-[460px] rounded-full blur-3xl opacity-35"
          style={{
            background:
              'radial-gradient(circle, rgba(68, 127, 231, 0.15) 0%, rgba(95, 55, 215, 0.07) 55%, transparent 75%)',
          }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 space-y-14">
        <div>
          <SectionHeading
            kicker="Why Choose MindLyft AI"
            title="What Makes MindLyft AI"
            highlight="Different?"
            description="Engineered from first principles to unite intelligent automation, robotics R&D, and measurable enterprise delivery."
            align="center"
            className="max-w-3xl mb-14"
          />

          <div
            ref={trackRef}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            className="relative"
          >
            {/* Desktop Animated Horizontal Conduit Line Centered Across Pillars */}
            <div
              aria-hidden="true"
              className="hidden lg:block absolute top-1/2 -translate-y-1/2 left-12 right-12 h-6 pointer-events-none z-0"
            >
              <svg viewBox="0 0 1000 24" preserveAspectRatio="none" className="w-full h-full">
                <defs>
                  <linearGradient id="whyTraceGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#5F37D7" />
                    <stop offset="50%" stopColor="#447FE7" />
                    <stop offset="100%" stopColor="#5F37D7" />
                  </linearGradient>
                </defs>
                <line
                  x1="0"
                  y1="12"
                  x2="1000"
                  y2="12"
                  stroke="rgba(11,15,38,0.08)"
                  strokeWidth="2"
                />
                <motion.line
                  x1="0"
                  y1="12"
                  x2="1000"
                  y2="12"
                  stroke="url(#whyTraceGrad)"
                  strokeWidth="2.2"
                  initial={prefersReduced ? false : { pathLength: 0 }}
                  animate={trackInView || prefersReduced ? { pathLength: 1 } : { pathLength: 0 }}
                  transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
                />
                {!prefersReduced && (
                  <circle r="4" fill="#5F37D7">
                    <animateMotion dur="3.8s" repeatCount="indefinite" path="M0,12 L1000,12" />
                  </circle>
                )}
              </svg>
            </div>

            <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {DIFFERENTIATORS.map((item, idx) => {
                const Icon = item.icon;
                const isActive = activeIndex === idx;
                return (
                  <CascadeWaveItem key={item.title} index={idx} disableHoverLift>
                    <motion.button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onFocus={() => setActiveIndex(idx)}
                      onClick={() => setActiveIndex(idx)}
                      animate={
                        prefersReduced
                          ? undefined
                          : {
                              y: 0,
                              scale: isActive ? 1.025 : 1,
                            }
                      }
                      transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                      className="w-full h-full text-left cursor-pointer origin-center"
                    >
                      <SpotlightCard
                        dark={isActive}
                        className={`group h-full rounded-2xl border p-7 transition-all duration-500 ${
                          isActive
                            ? 'bg-gradient-to-br from-[#0B0F26] via-[#1B134D] to-[#26196B] text-white border-[#7C5CFF]/65 shadow-[0_24px_48px_-14px_rgba(95,55,215,0.48)]'
                            : 'bg-white text-[#0B0F26] border-[#0B0F26]/10 hover:border-[#5F37D7]/40 hover:shadow-lg'
                        }`}
                      >
                        {/* Sweeping Shimmer Highlight on Active Card */}
                        {isActive && !prefersReduced && (
                          <motion.div
                            aria-hidden="true"
                            initial={{ x: '-120%' }}
                            animate={{ x: '220%' }}
                            transition={{
                              duration: 2.2,
                              repeat: Infinity,
                              repeatDelay: 0.8,
                              ease: 'easeInOut',
                            }}
                            className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/[0.09] to-transparent z-0"
                          />
                        )}

                        <div className="relative z-10 flex flex-col justify-between h-full">
                          <div>
                            <div className="flex items-center justify-between mb-5">
                              <motion.div
                                animate={
                                  isActive && !prefersReduced
                                    ? { scale: 1.12, rotate: [0, -8, 8, 0] }
                                    : { scale: 1, rotate: 0 }
                                }
                                transition={{ duration: 0.5 }}
                                className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-300 ${
                                  isActive
                                    ? 'bg-gradient-to-br from-[#5F37D7] to-[#447FE7] text-white shadow-lg shadow-[#447FE7]/40'
                                    : 'bg-gradient-to-br from-[#5F37D7]/12 to-[#447FE7]/15 text-[#5F37D7] group-hover:from-[#5F37D7] group-hover:to-[#447FE7] group-hover:text-white'
                                }`}
                              >
                                <Icon className="w-5 h-5" />
                              </motion.div>

                              <span
                                className={`font-mono-tabular text-xs font-semibold transition-colors ${
                                  isActive ? 'text-[#98BAFF]' : 'text-[#525B7A]/60'
                                }`}
                              >
                                {item.number}
                              </span>
                            </div>

                            <h3
                              className={`font-display font-bold text-lg mb-2 transition-colors ${
                                isActive ? 'text-white' : 'text-[#0B0F26]'
                              }`}
                            >
                              {item.title}
                            </h3>
                            <p
                              className={`text-sm leading-relaxed transition-colors ${
                                isActive ? 'text-[#D3DAFC]' : 'text-[#525B7A]'
                              }`}
                            >
                              {item.desc}
                            </p>
                          </div>

                          <div
                            className={`mt-6 h-[2.5px] w-full rounded-full overflow-hidden ${
                              isActive ? 'bg-white/15' : 'bg-[#0B0F26]/8'
                            }`}
                          >
                            {isActive && (
                              <motion.div
                                key={`why-progress-${idx}-${paused ? 'paused' : 'live'}`}
                                initial={prefersReduced ? false : { scaleX: 0 }}
                                animate={{ scaleX: 1 }}
                                transition={{
                                  duration: paused ? 0.35 : CYCLE_DURATION_MS / 1000,
                                  ease: paused ? 'easeOut' : 'linear',
                                }}
                                className="h-full w-full origin-left bg-gradient-to-r from-[#8D6BFF] via-[#60A5FA] to-[#38BDF8]"
                              />
                            )}
                          </div>
                        </div>
                      </SpotlightCard>
                    </motion.button>
                  </CascadeWaveItem>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

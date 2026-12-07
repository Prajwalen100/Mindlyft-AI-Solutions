import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Compass, Lightbulb, ShieldCheck, Users } from 'lucide-react';
import { CascadeWaveItem } from './EurekaAnimations';
import { SpotlightCard } from './MotionPrimitives';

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
    <section
      aria-label="Why Choose MindLyft AI"
      className="relative py-12 sm:py-14 bg-[#0E0B1D] text-white overflow-hidden"
    >
      {/* Ambient Violet Glow Orbs */}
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
          className="absolute -top-28 left-[10%] w-[440px] h-[440px] rounded-full blur-3xl opacity-35"
          style={{
            background:
              'radial-gradient(circle, rgba(90, 59, 140, 0.45) 0%, rgba(42, 30, 77, 0.2) 55%, transparent 75%)',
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
          className="absolute bottom-8 right-[8%] w-[480px] h-[480px] rounded-full blur-3xl opacity-35"
          style={{
            background:
              'radial-gradient(circle, rgba(139, 124, 199, 0.35) 0%, rgba(90, 59, 140, 0.16) 55%, transparent 75%)',
          }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
        {/* Centered Header in 6-Color Palette */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl mx-auto text-center mb-10"
        >
          <h2 className="font-display font-bold text-2xl sm:text-4xl tracking-tight leading-[1.12] text-white mb-4">
            What Makes MindLyft AI{' '}
            <span className="bg-gradient-to-r from-[#C9C2E3] via-[#8B7CC7] to-white bg-clip-text text-transparent animate-gradient-text">
              Different?
            </span>
          </h2>
          <p className="text-sm sm:text-base text-[#C9C2E3]/90 leading-relaxed max-w-2xl mx-auto">
            Engineered from first principles to unite intelligent automation, robotics R&amp;D, and
            measurable enterprise delivery.
          </p>
        </motion.div>

        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className="relative"
        >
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
                      dark
                      className={`group h-full rounded-2xl border p-7 transition-all duration-500 ${
                        isActive
                          ? 'bg-gradient-to-br from-[#2A1E4D] via-[#5A3B8C]/55 to-[#140F2B] text-white border-[#8B7CC7] shadow-[0_24px_56px_-14px_rgba(139,124,199,0.55)]'
                          : 'bg-[#15102C]/85 text-white border-[#3A3A52]/75 hover:border-[#8B7CC7]/60'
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
                          className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/[0.08] to-transparent z-0"
                        />
                      )}

                      <div className="relative z-10 flex flex-col justify-between h-full">
                        <div>
                          <div className="flex items-center justify-between mb-5">
                            <motion.div
                              animate={
                                isActive && !prefersReduced
                                  ? { scale: 1.1, rotate: [0, -6, 6, 0] }
                                  : { scale: 1, rotate: 0 }
                              }
                              transition={{ duration: 0.5 }}
                              className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-300 ${
                                isActive
                                  ? 'bg-gradient-to-br from-[#5A3B8C] to-[#8B7CC7] text-white shadow-lg shadow-[#8B7CC7]/40'
                                  : 'bg-[#2A1E4D]/80 text-[#C9C2E3] border border-[#3A3A52]/70 group-hover:bg-[#5A3B8C] group-hover:text-white'
                              }`}
                            >
                              <Icon className="w-5 h-5" />
                            </motion.div>

                            <span
                              className={`font-mono-tabular text-xs font-semibold transition-colors ${
                                isActive ? 'text-[#C9C2E3]' : 'text-[#8B7CC7]/60'
                              }`}
                            >
                              {item.number}
                            </span>
                          </div>

                          <h3 className="font-display font-bold text-lg mb-2 text-white">
                            {item.title}
                          </h3>
                          <p
                            className={`text-sm leading-relaxed transition-colors ${
                              isActive ? 'text-[#EAE6FA]' : 'text-[#C9C2E3]/75'
                            }`}
                          >
                            {item.desc}
                          </p>
                        </div>

                        <div
                          className={`mt-6 h-[2.5px] w-full rounded-full overflow-hidden ${
                            isActive ? 'bg-white/15' : 'bg-[#3A3A52]/50'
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
                              className="h-full w-full origin-left bg-gradient-to-r from-[#8B7CC7] via-[#C9C2E3] to-white"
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
    </section>
  );
}

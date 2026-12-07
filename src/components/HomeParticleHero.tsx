import type { RefObject } from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface HomeParticleHeroProps {
  onStartProject: () => void;
  sectionRef?: RefObject<HTMLElement | null>;
}

interface HeroWordProps {
  text: string;
  delay: number;
  className?: string;
  italic?: boolean;
  prefersReduced: boolean | null;
}

function GeneratedWord({
  text,
  delay,
  className = '',
  italic = false,
  prefersReduced,
}: HeroWordProps) {
  return (
    <span className="inline-block overflow-hidden align-top py-1 mr-[0.22em] last:mr-0">
      <motion.span
        initial={
          prefersReduced
            ? false
            : { y: '112%', opacity: 0, filter: 'blur(14px)', skewY: 6 }
        }
        animate={{ y: '0%', opacity: 1, filter: 'blur(0px)', skewY: 0 }}
        transition={{
          duration: prefersReduced ? 0.01 : 0.78,
          delay: prefersReduced ? 0 : delay,
          ease: [0.16, 1, 0.3, 1],
        }}
        className={`inline-block ${className}`}
      >
        {italic ? <em className="font-hero-italic pr-1.5">{text}</em> : text}
      </motion.span>
    </span>
  );
}

export function HomeParticleHero({ onStartProject, sectionRef }: HomeParticleHeroProps) {
  const prefersReduced = useReducedMotion();

  return (
    <section
      ref={sectionRef}
      aria-label="MindLyft AI Hero"
      className="relative w-full min-h-[100dvh] bg-transparent text-white overflow-hidden flex flex-col justify-between pt-24 pb-10 sm:pt-28 sm:pb-12"
    >
      {/* Giant Architectural Background Watermark Typography with Initial Reveal */}
      <motion.div
        aria-hidden="true"
        initial={prefersReduced ? false : { opacity: 0, scale: 1.04 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center pb-20 sm:pb-28 overflow-hidden select-none"
      >
        <span className="font-display font-extrabold uppercase tracking-[0.06em] text-[13vw] sm:text-[11.5vw] leading-none text-[#2A1E4D]/55 whitespace-nowrap">
          MINDLYFT AI
        </span>
      </motion.div>

      {/* Center Kinetic Word-by-Word Generated Headline (aligned over the 3D Sphere) */}
      <div className="relative z-10 flex-1 flex items-center justify-center pb-16 sm:pb-24 px-5 sm:px-8 pointer-events-none">
        <div className="max-w-5xl w-full text-center sm:text-left">
          <h1 className="w-fit max-w-full mx-auto sm:-translate-x-5 lg:-translate-x-12 font-display tracking-[-0.03em] leading-[1.06] text-white drop-shadow-[0_6px_36px_rgba(14,11,29,0.92)]">
            <span className="block font-medium text-2xl sm:text-4xl lg:text-[3rem] sm:pl-10 lg:pl-24">
              <GeneratedWord
                text="Building"
                delay={0.08}
                className="font-normal text-white/95"
                prefersReduced={prefersReduced}
              />
              <GeneratedWord
                text="Digital"
                delay={0.22}
                italic
                className="font-bold text-white"
                prefersReduced={prefersReduced}
              />
            </span>
            <span className="block text-2xl sm:text-4xl lg:text-[3rem] mt-1 sm:pl-28 lg:pl-56">
              <GeneratedWord
                text="Solutions"
                delay={0.38}
                italic
                className="text-[#C9C2E3]"
                prefersReduced={prefersReduced}
              />
              <GeneratedWord
                text="That"
                delay={0.52}
                className="font-normal text-white/95"
                prefersReduced={prefersReduced}
              />
              <GeneratedWord
                text="Matter"
                delay={0.64}
                className="font-normal text-white/95"
                prefersReduced={prefersReduced}
              />
            </span>
          </h1>
        </div>
      </div>

      {/* Bottom Anchor Row: Highlighted Value Statement + CTA Cleanly Below the Circle */}
      <div className="relative z-10 max-w-3xl w-full mx-auto px-5 sm:px-8 pt-4 pb-2">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18, filter: 'blur(6px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.8, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center text-center"
        >
          <p className="text-sm sm:text-base font-medium text-white max-w-2xl leading-relaxed mb-6 [text-shadow:0_2px_20px_rgba(14,11,29,0.95)]">
            We empower organizations with{' '}
            <span className="text-[#C9C2E3] font-semibold">AI</span> that turns complex
            challenges into{' '}
            <span className="text-[#C9C2E3] font-semibold">real-world outcomes</span>.
          </p>
          <button
            type="button"
            onClick={onStartProject}
            className="btn-shimmer inline-flex items-center justify-center px-7 py-3.5 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] border border-[#C9C2E3]/35 shadow-[0_0_32px_-4px_rgba(139,124,199,0.75)] hover:brightness-110 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            Start Your Project
          </button>
        </motion.div>
      </div>
    </section>
  );
}

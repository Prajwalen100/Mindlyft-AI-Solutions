import type { RefObject } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Sparkles } from 'lucide-react';

interface HomeAboutSectionProps {
  onNavigate: (path: string) => void;
  aboutCardRef: RefObject<HTMLDivElement | null>;
}

export function HomeAboutSection({ onNavigate, aboutCardRef }: HomeAboutSectionProps) {
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="about-mindlyft"
      aria-label="About MindLyft AI"
      className="relative py-10 sm:py-12 bg-transparent text-white overflow-hidden"
    >
      {/* Subtle Ambient Radial Backdrop Behind Centered Card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            'radial-gradient(64% 58% at 50% 50%, rgba(90, 59, 140, 0.34) 0%, rgba(42, 30, 77, 0.2) 48%, rgba(14, 11, 29, 0) 78%)',
        }}
      />

      <div className="relative z-10 max-w-3xl mx-auto px-5 sm:px-8">
        <motion.div
          ref={aboutCardRef}
          initial={prefersReduced ? false : { opacity: 0, y: 28, filter: 'blur(8px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="relative rounded-3xl border border-[#C9C2E3]/35 bg-gradient-to-br from-[#2A1E4D]/75 via-[#181236]/84 to-[#0E0B1D]/88 backdrop-blur-xl px-5 py-8 sm:px-8 sm:py-10 text-center shadow-[0_24px_80px_-18px_rgba(139,124,199,0.45)] overflow-hidden"
        >
          {/* Top Luminous Highlight Bar */}
          <div
            aria-hidden="true"
            className="absolute top-0 inset-x-12 h-[2px] bg-gradient-to-r from-transparent via-[#C9C2E3] to-transparent"
          />

          {/* Soft Center Inner Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none left-1/2 -top-24 -translate-x-1/2 absolute w-96 h-64 rounded-full blur-3xl opacity-35"
            style={{
              background:
                'radial-gradient(circle, rgba(201, 194, 227, 0.5) 0%, rgba(90, 59, 140, 0) 72%)',
            }}
          />

          <div className="relative z-10 max-w-2xl mx-auto flex flex-col items-center">
            <div className="inline-flex items-center justify-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C9C2E3] mb-3">
              <Sparkles className="w-3.5 h-3.5 text-[#8B7CC7]" />
              <span>About MindLyft AI</span>
            </div>

            <h2 className="font-display font-extrabold text-2xl sm:text-4xl tracking-tight leading-[1.14] text-white mb-4">
              Intelligence That Moves{' '}
              <span className="bg-gradient-to-r from-[#C9C2E3] via-[#8B7CC7] to-white bg-clip-text text-transparent">
                Every Workflow Forward
              </span>
            </h2>

            <p className="text-sm sm:text-base text-[#EAE6FA] leading-relaxed mb-6">
              Headquartered in Pune and rooted in practical engineering, MindLyft AI brings together
              dedicated teams across Artificial Intelligence, Robotics, Autonomous Drones, VR Spatial
              Computing, and enterprise software platforms.
            </p>

            {/* Centered Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('/portfolio')}
                className="btn-shimmer inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] border border-[#C9C2E3]/35 shadow-[0_0_24px_-4px_rgba(139,124,199,0.65)] hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Discover Our Journey</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/team')}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-[#C9C2E3] bg-[#0E0B1D]/70 border border-[#3A3A52] hover:border-[#8B7CC7] hover:text-white transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                Meet Leadership
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

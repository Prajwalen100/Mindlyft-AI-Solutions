import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

type RouteTransitionLoaderProps = {
  active: boolean;
};

/**
 * Full-screen branded preloader shown while a new page mounts.
 *
 * Heavy pages (Three.js heroes, canvas sections) block the main thread for a
 * moment as they mount, which used to flash the white page background. This
 * overlay paints first and covers that gap with the MindLyft brand gradient.
 */
export function RouteTransitionLoader({ active }: RouteTransitionLoaderProps) {
  const prefersReduced = useReducedMotion();

  return (
    <AnimatePresence>
      {active ? (
        <motion.div
          key="route-loader"
          role="status"
          aria-live="polite"
          aria-label="Loading page"
          className="ml-brand-page fixed inset-0 z-[9980] flex flex-col items-center justify-center gap-7"
          initial={{ opacity: prefersReduced ? 1 : 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReduced ? 0 : 0.28, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Logo mark inside a rotating brand ring */}
          <div className="relative h-[104px] w-[104px]">
            {!prefersReduced ? (
              <motion.span
                aria-hidden="true"
                className="absolute inset-0 rounded-full"
                style={{
                  background:
                    'conic-gradient(from 0deg, rgba(95,55,215,0) 0deg, rgba(95,55,215,0.9) 140deg, #447FE7 230deg, rgba(68,127,231,0) 330deg)',
                  WebkitMask: 'radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 3px))',
                  mask: 'radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 3px))',
                }}
                animate={{ rotate: 360 }}
                transition={{ duration: 1.15, ease: 'linear', repeat: Infinity }}
              />
            ) : (
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-full border-[3px] border-[#447FE7]/45"
              />
            )}

            <motion.span
              aria-hidden="true"
              className="absolute inset-[14px] rounded-full bg-[#5F37D7]/22 blur-xl"
              animate={prefersReduced ? undefined : { opacity: [0.45, 0.9, 0.45], scale: [0.92, 1.06, 0.92] }}
              transition={{ duration: 1.9, ease: 'easeInOut', repeat: Infinity }}
            />

            <div className="absolute inset-[16px] rounded-full bg-[#0B0F26]/70 backdrop-blur-sm flex items-center justify-center ring-1 ring-white/10">
              <img
                src="/assets/mindlyft-mark.png"
                alt=""
                className="h-10 w-auto object-contain block"
              />
            </div>
          </div>

          {/* Wordmark */}
          <div className="flex flex-col items-center gap-1.5">
            <span className="font-display font-bold text-[19px] leading-none tracking-tight text-white">
              MindLyft AI
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.3em] leading-none text-[#78A6FF]">
              AI &amp; IT Solution
            </span>
          </div>

          {/* Indeterminate progress rail */}
          <div className="h-[3px] w-[168px] overflow-hidden rounded-full bg-white/10">
            {!prefersReduced ? (
              <motion.span
                className="block h-full w-1/2 rounded-full bg-gradient-to-r from-[#5F37D7] to-[#447FE7]"
                animate={{ x: ['-110%', '230%'] }}
                transition={{ duration: 1.05, ease: 'easeInOut', repeat: Infinity }}
              />
            ) : (
              <span className="block h-full w-1/2 rounded-full bg-gradient-to-r from-[#5F37D7] to-[#447FE7]" />
            )}
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import type { ProductItem } from '../types';

interface ProductDashboardMockupProps {
  product: ProductItem;
  compact?: boolean;
}

const PRODUCT_PREVIEW_HEADINGS: Record<string, string> = {
  rillet: 'Finance operations workspace',
  'placement-assistance-software': 'Placement management workspace',
  'ai-powered-recruitment-platform': 'AI recruitment workspace',
};

const PRODUCT_DEMO_VIDEOS: Record<string, string> = {
  calibupx: '/videos/calibupx-demo.mp4',
  hrms: '/videos/awficio-launch.mp4',
};

export function ProductDashboardMockup({ product, compact = false }: ProductDashboardMockupProps) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.05 });
  const shouldShow = Boolean(prefersReduced || inView);
  const sizeClass = compact ? 'h-48' : 'aspect-video';
  const demoVideo = compact ? undefined : PRODUCT_DEMO_VIDEOS[product.slug];

  return (
    <div
      ref={ref}
      className={`relative w-full ${sizeClass} rounded-xl border border-[#3A3A52] bg-[#0E0B1D] overflow-hidden p-3 sm:p-4 flex flex-col justify-between text-white select-none`}
    >
      {/* Animated purple-blue ambient glow */}
      <motion.div
        aria-hidden="true"
        animate={
          prefersReduced
            ? undefined
            : {
                scale: [1, 1.15, 1],
                opacity: [0.3, 0.48, 0.3],
              }
        }
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-16 -right-16 w-48 h-48 rounded-full blur-2xl pointer-events-none"
        style={{
          background:
            product.accentType === 'blue'
              ? '#8B7CC7'
              : product.accentType === 'purple'
                ? '#5A3B8C'
                : 'linear-gradient(135deg, #5A3B8C, #8B7CC7)',
        }}
      />

      {/* Window top chrome */}
      <div className="relative z-10 flex items-center justify-between border-b border-white/10 pb-2.5">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-white/30" />
          <span className="w-2 h-2 rounded-full bg-[#8B7CC7]/70" />
          <span className="w-2 h-2 rounded-full bg-[#5A3B8C]/80" />
          <span className="ml-2 text-[11px] font-medium text-white/75 tracking-normal">
            {product.name}
          </span>
        </div>
        <span className="text-[10px] font-mono-tabular text-white/60">Preview Interface</span>
      </div>

      {demoVideo && (
        <div className="relative z-10 mt-3 min-h-0 flex-1 overflow-hidden rounded-lg border border-[#8B7CC7]/35 bg-gradient-to-br from-[#24173F] via-[#182344] to-[#14112C]">
          <video
            src={demoVideo}
            autoPlay
            muted
            loop
            playsInline
            controls={!compact}
            preload="metadata"
            aria-label={`${product.name} product demonstration`}
            className="block h-full w-full object-contain"
          />
        </div>
      )}

      {/* Product-specific animated visual schematic */}
      {product.slug === 'emellos' && (
        <div className="relative z-10 grid grid-cols-12 gap-2.5 my-auto pt-3">
          <div className="col-span-4 rounded-lg bg-white/5 border border-white/10 p-2.5 flex flex-col justify-between">
            <span className="text-[10px] text-white/60">Workflow Queue</span>
            <div className="space-y-1.5 mt-2">
              <motion.div
                initial={prefersReduced ? false : { scaleX: 0.3 }}
                animate={{ scaleX: shouldShow ? 1 : 0.3 }}
                transition={{ duration: 0.8 }}
                className="h-2 w-full rounded bg-[#5A3B8C]/80 origin-left"
              />
              <motion.div
                initial={prefersReduced ? false : { scaleX: 0.2 }}
                animate={{ scaleX: shouldShow ? 1 : 0.2 }}
                transition={{ duration: 0.8, delay: 0.12 }}
                className="h-2 w-4/5 rounded bg-[#8B7CC7]/75 origin-left"
              />
              <div className="h-2 w-3/5 rounded bg-white/25" />
            </div>
          </div>
          <div className="col-span-8 rounded-lg bg-white/5 border border-white/10 p-2.5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-white/60">Unified Operations Stream</span>
              <span className="text-[10px] font-mono-tabular text-[#8B7CC7]">Sync Ready</span>
            </div>
            <svg viewBox="0 0 220 56" className="w-full h-14 mt-1">
              <defs>
                <linearGradient id="emellosGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#5A3B8C" />
                  <stop offset="100%" stopColor="#8B7CC7" />
                </linearGradient>
              </defs>
              <motion.path
                d="M4 46 C 36 42, 48 22, 82 28 C 115 34, 134 12, 168 18 C 190 22, 204 8, 216 6"
                fill="none"
                stroke="url(#emellosGrad)"
                strokeWidth="3"
                strokeLinecap="round"
                initial={prefersReduced ? false : { pathLength: 0 }}
                animate={{ pathLength: shouldShow ? 1 : 0 }}
                transition={{ duration: 1.3, ease: [0.16, 1, 0.3, 1] }}
              />
              <circle cx="82" cy="28" r="3.5" fill="#FFFFFF" />
              <circle cx="168" cy="18" r="3.5" fill="#FFFFFF" />
            </svg>
          </div>
        </div>
      )}

      {product.slug === 'hrms' && !demoVideo && (
        <div className="relative z-10 grid grid-cols-3 gap-2.5 my-auto pt-3">
          {['Employee Directory', 'Attendance', 'Payroll'].map((col, idx) => (
            <div key={col} className="rounded-lg bg-white/5 border border-white/10 p-2.5">
              <div className="text-[10px] text-white/65 mb-2">{col}</div>
              <div className="space-y-1.5">
                <motion.div
                  initial={prefersReduced ? false : { scaleX: 0 }}
                  animate={{ scaleX: shouldShow ? 1 : 0 }}
                  transition={{ duration: 0.7, delay: idx * 0.1 }}
                  className="h-2 rounded origin-left"
                  style={{
                    width: `${85 - idx * 12}%`,
                    background: idx % 2 === 0 ? '#5A3B8C' : '#8B7CC7',
                  }}
                />
                <div className="h-1.5 w-3/4 rounded bg-white/20" />
                <div className="h-1.5 w-1/2 rounded bg-white/15" />
              </div>
            </div>
          ))}
        </div>
      )}

      {product.slug === 'crms' && (
        <div className="relative z-10 grid grid-cols-4 gap-2 my-auto pt-3">
          {['Leads', 'Qualified', 'Proposal', 'Active'].map((stage, idx) => (
            <motion.div
              key={stage}
              initial={prefersReduced ? false : { opacity: 0, y: 8 }}
              animate={shouldShow ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              className="rounded-lg bg-white/5 border border-white/10 p-2"
            >
              <div className="text-[9px] text-white/65 mb-2 truncate">{stage}</div>
              <div className="space-y-1.5">
                <div
                  className="h-5 rounded border border-white/10"
                  style={{
                    background:
                      idx % 2 === 0
                        ? 'rgba(90, 59, 140, 0.42)'
                        : 'rgba(139, 124, 199, 0.42)',
                  }}
                />
                <div className="h-5 rounded bg-white/5 border border-white/10" />
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {product.slug === 'erp' && (
        <div className="relative z-10 grid grid-cols-12 gap-2.5 my-auto pt-3">
          <div className="col-span-5 rounded-lg bg-white/5 border border-white/10 p-2.5 flex items-center justify-center">
            <svg viewBox="0 0 64 64" className="w-16 h-16">
              <circle cx="32" cy="32" r="22" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="8" />
              <motion.circle
                cx="32"
                cy="32"
                r="22"
                fill="none"
                stroke="#5A3B8C"
                strokeWidth="8"
                strokeDasharray="88 140"
                transform="rotate(-90 32 32)"
                initial={prefersReduced ? false : { pathLength: 0 }}
                animate={{ pathLength: shouldShow ? 1 : 0 }}
                transition={{ duration: 1.0 }}
              />
              <motion.circle
                cx="32"
                cy="32"
                r="22"
                fill="none"
                stroke="#8B7CC7"
                strokeWidth="8"
                strokeDasharray="46 140"
                strokeDashoffset="-88"
                transform="rotate(-90 32 32)"
                initial={prefersReduced ? false : { pathLength: 0 }}
                animate={{ pathLength: shouldShow ? 1 : 0 }}
                transition={{ duration: 1.0, delay: 0.2 }}
              />
            </svg>
          </div>
          <div className="col-span-7 rounded-lg bg-white/5 border border-white/10 p-2.5 flex flex-col justify-center gap-2">
            <div className="flex items-center justify-between text-[10px] text-white/70">
              <span>Operations Ledger</span>
              <span className="font-mono-tabular">Unified</span>
            </div>
            <div className="h-2 w-full rounded bg-white/10 overflow-hidden">
              <motion.div
                initial={prefersReduced ? false : { scaleX: 0 }}
                animate={{ scaleX: shouldShow ? 1 : 0 }}
                transition={{ duration: 0.9 }}
                className="h-full w-4/5 bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] origin-left"
              />
            </div>
            <div className="h-2 w-full rounded bg-white/10 overflow-hidden">
              <motion.div
                initial={prefersReduced ? false : { scaleX: 0 }}
                animate={{ scaleX: shouldShow ? 1 : 0 }}
                transition={{ duration: 0.9, delay: 0.15 }}
                className="h-full w-3/5 bg-[#8B7CC7] origin-left"
              />
            </div>
          </div>
        </div>
      )}

      {product.slug === 'department-monitoring-system' && (
        <div className="relative z-10 rounded-lg bg-white/5 border border-white/10 p-3 my-auto mt-3">
          <div className="flex items-center justify-between text-[10px] text-white/65 mb-2">
            <span>Department Performance</span>
            <span className="font-mono-tabular">Company View</span>
          </div>
          <div className="flex items-end gap-2 h-14">
            {[55, 82, 68, 92, 74, 88].map((val, i) => (
              <motion.div
                key={i}
                initial={prefersReduced ? false : { scaleY: 0 }}
                animate={{ scaleY: shouldShow ? 1 : 0 }}
                transition={{ duration: 0.65, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="flex-1 rounded-t origin-bottom"
                style={{
                  height: `${val}%`,
                  background:
                    i % 2 === 0
                      ? 'linear-gradient(180deg, #5A3B8C, #8B7CC7)'
                      : 'rgba(139, 124, 199, 0.78)',
                }}
              />
            ))}
          </div>
        </div>
      )}

      {product.slug === 'calibupx' && !demoVideo && (
        <div className="relative z-10 rounded-lg bg-white/5 border border-white/10 p-3 my-auto mt-3">
          <div className="flex items-center justify-between text-[10px] text-white/65 mb-1">
            <span>Assessment Performance</span>
            <span className="font-mono-tabular text-[#8B7CC7]">Results View</span>
          </div>
          <svg viewBox="0 0 240 60" className="w-full h-14">
            <defs>
              <linearGradient id="calibupxFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8B7CC7" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#5A3B8C" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M0 50 L40 42 L80 46 L120 26 L160 30 L200 14 L240 8 L240 60 L0 60 Z"
              fill="url(#calibupxFill)"
            />
            <motion.path
              d="M0 50 L40 42 L80 46 L120 26 L160 30 L200 14 L240 8"
              fill="none"
              stroke="#8B7CC7"
              strokeWidth="2.5"
              strokeLinecap="round"
              initial={prefersReduced ? false : { pathLength: 0 }}
              animate={{ pathLength: shouldShow ? 1 : 0 }}
              transition={{ duration: 1.25, ease: [0.16, 1, 0.3, 1] }}
            />
          </svg>
        </div>
      )}

      {PRODUCT_PREVIEW_HEADINGS[product.slug] && (
        <div className="relative z-10 rounded-lg bg-white/5 border border-white/10 p-3 my-auto mt-3">
          <div className="flex items-center justify-between text-[10px] text-white/65 mb-2">
            <span>{PRODUCT_PREVIEW_HEADINGS[product.slug]}</span>
            <span className="font-mono-tabular text-[#C9C2E3]">Overview</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {product.modules.slice(0, 4).map((module, index) => (
              <div
                key={module}
                className="rounded-md bg-white/5 border border-white/10 px-2.5 py-2"
              >
                <div className="text-[9px] leading-snug text-white/75">{module}</div>
                <div className="h-1.5 rounded bg-white/10 mt-2 overflow-hidden">
                  <div
                    className="h-full rounded bg-gradient-to-r from-[#5A3B8C] to-[#C9C2E3]"
                    style={{ width: `${78 - index * 9}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!compact && (
        <div className="relative z-10 flex items-center justify-between pt-2 text-[10px] text-white/55 border-t border-white/10">
          <span>MindLyft AI Product Suite</span>
          <span>{product.status}</span>
        </div>
      )}
    </div>
  );
}

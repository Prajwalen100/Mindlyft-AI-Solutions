import React, { useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import { ArrowRight, Bot, BrainCircuit, Cpu, Layers, ShieldCheck, Workflow } from 'lucide-react';

interface ClipCurtainProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  direction?: 'up' | 'left' | 'diagonal';
}

export function ClipCurtain({
  children,
  className = '',
  delay = 0,
  direction = 'up',
}: ClipCurtainProps) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.01 });

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  const hiddenClip =
    direction === 'left'
      ? 'inset(0 100% 0 0)'
      : direction === 'diagonal'
        ? 'polygon(0 0, 0 0, 0 100%, 0 100%)'
        : 'inset(0 0 100% 0)';

  const shownClip =
    direction === 'diagonal'
      ? 'polygon(0 0, 100% 0, 100% 100%, 0 100%)'
      : 'inset(0 0 0% 0)';

  return (
    <motion.div
      ref={ref}
      initial={{ clipPath: hiddenClip, opacity: 0.4 }}
      animate={inView ? { clipPath: shownClip, opacity: 1 } : { clipPath: hiddenClip, opacity: 0.4 }}
      transition={{ duration: 0.85, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface DirectionalGlideProps {
  children: React.ReactNode;
  from?: 'left' | 'right' | 'bottom';
  delay?: number;
  className?: string;
}

export function DirectionalGlide({
  children,
  from = 'left',
  delay = 0,
  className = '',
}: DirectionalGlideProps) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.01 });

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  const initialPos =
    from === 'left'
      ? { opacity: 0, x: -42, y: 8 }
      : from === 'right'
        ? { opacity: 0, x: 42, y: 8 }
        : { opacity: 0, x: 0, y: 36 };

  return (
    <motion.div
      ref={ref}
      initial={initialPos}
      animate={inView ? { opacity: 1, x: 0, y: 0 } : initialPos}
      transition={{ duration: 0.78, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface PerspectiveFlipCardProps {
  children: React.ReactNode;
  delay?: number;
  tiltDirection?: 'left' | 'right';
  className?: string;
}

export function PerspectiveFlipCard({
  children,
  delay = 0,
  tiltDirection = 'left',
  className = '',
}: PerspectiveFlipCardProps) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.01 });

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  const initialTransform = {
    opacity: 0,
    y: 28,
    rotateX: 12,
    rotateY: tiltDirection === 'left' ? -8 : 8,
    scale: 0.96,
  };

  return (
    <div ref={ref} style={{ perspective: 1200 }} className={className}>
      <motion.div
        initial={initialTransform}
        animate={
          inView
            ? { opacity: 1, y: 0, rotateX: 0, rotateY: 0, scale: 1 }
            : initialTransform
        }
        transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
        className="h-full"
      >
        {children}
      </motion.div>
    </div>
  );
}

interface CascadeWaveItemProps {
  children: React.ReactNode;
  index: number;
  className?: string;
  disableHoverLift?: boolean;
}

export function CascadeWaveItem({
  children,
  index,
  className = '',
  disableHoverLift = false,
}: CascadeWaveItemProps) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.01 });

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  const isEven = index % 2 === 0;
  const initialState = {
    opacity: 0,
    x: isEven ? -22 : 22,
    y: 26,
    scale: 0.95,
  };

  return (
    <motion.div
      ref={ref}
      initial={initialState}
      animate={inView ? { opacity: 1, x: 0, y: 0, scale: 1 } : initialState}
      whileHover={disableHoverLift ? undefined : { y: -6, transition: { duration: 0.25 } }}
      transition={{ duration: 0.68, delay: index * 0.07, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

const ARCHITECTURE_LAYERS = [
  {
    id: 'execution',
    badge: 'Layer 04',
    title: 'Intelligent Enterprise Applications',
    subtitle: 'CALIBUPX, EMELLOS, AWFICIO, AWFISHUB, MINDLYFT FINANCE, CRM, ERP & Custom Portals',
    detail:
      'Role-aware software workspaces, autonomous mission consoles, and executive dashboards that translate intelligence into measurable daily clarity.',
    icon: Layers,
    signals: ['Role-Based Access', 'Live KPI Streams', 'Human-in-the-Loop'],
  },
  {
    id: 'orchestration',
    badge: 'Layer 03',
    title: 'Agentic & Physical Orchestration',
    subtitle: 'Multi-Agent Routing, Robotic Kinematics & UAV Flight Loops',
    detail:
      'Coordinates specialized AI agents alongside robotic arms, sensor arrays, and aerial UAVs with deterministic safety checks and audit trails.',
    icon: Workflow,
    signals: ['Agentic Pipelines', 'Closed-Loop Kinematics', 'API Event Bus'],
  },
  {
    id: 'context',
    badge: 'Layer 02',
    title: 'Domain Neural & Context Engine',
    subtitle: 'Applied Machine Learning, Computer Vision & Grounded RAG',
    detail:
      'Transforms raw multi-modal signals into domain-aware reasoning, predictive forecasting, and visual inspection models tailored to each client.',
    icon: BrainCircuit,
    signals: ['Computer Vision', 'Predictive Models', 'Grounded Retrieval'],
  },
  {
    id: 'foundation',
    badge: 'Layer 01',
    title: 'Unified Telemetry & Cloud Foundation',
    subtitle: 'Edge Devices, Enterprise Databases & Secure APIs',
    detail:
      'Ingests structured records, hardware telemetry, and cloud streams over encrypted zero-trust pipelines built for continuous resilience.',
    icon: ShieldCheck,
    signals: ['Zero-Trust Auth', 'Edge-to-Cloud Sync', 'Observability'],
  },
];

export function VerticalAIArchitectureStack({
  onExplore,
}: {
  onExplore?: () => void;
}) {
  const prefersReduced = useReducedMotion();
  const stackRef = useRef<HTMLDivElement | null>(null);
  const stackInView = useInView(stackRef, { once: true, amount: 0.01 });
  const [activeId, setActiveId] = useState<string>(ARCHITECTURE_LAYERS[0].id);
  const activeLayer =
    ARCHITECTURE_LAYERS.find((l) => l.id === activeId) || ARCHITECTURE_LAYERS[0];
  const ActiveIcon = activeLayer.icon;

  return (
    <div
      ref={stackRef}
      className="rounded-3xl bg-[#080B1A] text-white border border-white/12 p-6 sm:p-10 shadow-2xl overflow-hidden relative"
    >
      <div
        aria-hidden="true"
        className="absolute -top-28 -right-24 w-80 h-80 rounded-full blur-3xl pointer-events-none opacity-35"
        style={{ background: 'radial-gradient(circle, #5F37D7 0%, #447FE7 45%, transparent 72%)' }}
      />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Stacked Interactive Layers */}
        <div className="lg:col-span-6 space-y-3">
          <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#447FE7] mb-3">
            Interactive Stack · Select Any Layer
          </div>
          {ARCHITECTURE_LAYERS.map((layer, index) => {
            const Icon = layer.icon;
            const isActive = layer.id === activeId;
            return (
              <motion.button
                key={layer.id}
                type="button"
                onMouseEnter={() => setActiveId(layer.id)}
                onFocus={() => setActiveId(layer.id)}
                onClick={() => setActiveId(layer.id)}
                initial={prefersReduced ? false : { opacity: 0, x: -20 }}
                animate={
                  prefersReduced || stackInView
                    ? { opacity: 1, x: 0 }
                    : { opacity: 0, x: -20 }
                }
                transition={{ duration: 0.45, delay: index * 0.06 }}
                className={`relative w-full text-left rounded-2xl border p-4 transition-all duration-300 cursor-pointer flex items-center justify-between gap-4 ${
                  isActive
                    ? 'bg-gradient-to-r from-[#5F37D7]/35 to-[#447FE7]/25 border-[#447FE7] shadow-lg shadow-[#5F37D7]/20 translate-x-1.5'
                    : 'bg-white/[0.04] border-white/10 hover:border-white/25 hover:bg-white/[0.07]'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                      isActive
                        ? 'bg-gradient-to-br from-[#5F37D7] to-[#447FE7] text-white'
                        : 'bg-white/10 text-[#9DBAFF]'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-mono-tabular text-[10px] font-semibold text-[#8DB3FF]">
                      {layer.badge}
                    </div>
                    <div className="font-display font-bold text-sm sm:text-base text-white truncate">
                      {layer.title}
                    </div>
                  </div>
                </div>
                <ArrowRight
                  className={`w-4 h-4 shrink-0 transition-transform ${
                    isActive ? 'text-white translate-x-0.5' : 'text-white/35'
                  }`}
                />
              </motion.button>
            );
          })}
        </div>

        {/* Closed-Loop Active Detail Panel with Animated SVG Signal Traces */}
        <div className="lg:col-span-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeLayer.id}
              initial={prefersReduced ? false : { opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-2xl border border-white/15 bg-[#0E132D]/90 p-6 sm:p-8 relative overflow-hidden"
            >
              {/* Animated closed-loop SVG telemetry trace */}
              <svg
                aria-hidden="true"
                viewBox="0 0 360 44"
                className="w-full h-9 mb-5 opacity-90"
              >
                <defs>
                  <linearGradient id="archPulseGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#5F37D7" />
                    <stop offset="100%" stopColor="#447FE7" />
                  </linearGradient>
                </defs>
                <path
                  d="M 10 22 L 120 22 L 145 8 L 215 8 L 240 22 L 350 22"
                  fill="none"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="2"
                />
                <motion.path
                  d="M 10 22 L 120 22 L 145 8 L 215 8 L 240 22 L 350 22"
                  fill="none"
                  stroke="url(#archPulseGrad)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  initial={prefersReduced ? false : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                />
                {!prefersReduced && (
                  <circle r="4" fill="#FFFFFF">
                    <animateMotion
                      dur="2.2s"
                      repeatCount="indefinite"
                      path="M 10 22 L 120 22 L 145 8 L 215 8 L 240 22 L 350 22"
                    />
                  </circle>
                )}
              </svg>

              <div className="flex items-center gap-3 mb-4">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#5F37D7] to-[#447FE7] flex items-center justify-center text-white">
                  <ActiveIcon className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-mono-tabular text-xs font-semibold text-[#447FE7]">
                    {activeLayer.badge} Architecture
                  </div>
                  <h3 className="font-display font-bold text-xl text-white">
                    {activeLayer.title}
                  </h3>
                </div>
              </div>

              <p className="text-xs font-semibold text-[#B4C6FF] mb-3">{activeLayer.subtitle}</p>
              <p className="text-sm text-white/80 leading-relaxed mb-6">{activeLayer.detail}</p>

              <div className="flex flex-wrap gap-2 mb-6">
                {activeLayer.signals.map((sig, i) => (
                  <motion.span
                    key={sig}
                    initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.06 }}
                    className="text-xs font-medium text-white/90 bg-white/[0.06] border border-white/12 px-3 py-1.5 rounded-lg"
                  >
                    {sig}
                  </motion.span>
                ))}
              </div>

              {onExplore && (
                <button
                  type="button"
                  onClick={onExplore}
                  className="btn-shimmer inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#5F37D7] to-[#447FE7] hover:brightness-110 transition-all cursor-pointer"
                >
                  Explore Services &amp; Capabilities
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

interface PipelineStage {
  step: string;
  title: string;
  desc: string;
}

export function AnimatedPipelineFlow({ stages }: { stages: PipelineStage[] }) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.01 });

  return (
    <div ref={ref} className="relative">
      {/* Horizontal animated SVG connector line for desktop */}
      <div className="hidden md:block absolute top-9 left-8 right-8 h-6 pointer-events-none z-0">
        <svg viewBox="0 0 1000 24" preserveAspectRatio="none" className="w-full h-full">
          <defs>
            <linearGradient id="pipelineTraceGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#5F37D7" />
              <stop offset="100%" stopColor="#447FE7" />
            </linearGradient>
          </defs>
          <line x1="0" y1="12" x2="1000" y2="12" stroke="rgba(11,15,38,0.08)" strokeWidth="2" />
          <motion.line
            x1="0"
            y1="12"
            x2="1000"
            y2="12"
            stroke="url(#pipelineTraceGrad)"
            strokeWidth="2.5"
            initial={prefersReduced ? false : { pathLength: 0 }}
            animate={inView ? { pathLength: 1 } : { pathLength: 0 }}
            transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          />
          {!prefersReduced && (
            <circle r="4.5" fill="#5F37D7">
              <animateMotion dur="3.4s" repeatCount="indefinite" path="M0,12 L1000,12" />
            </circle>
          )}
        </svg>
      </div>

      <div className="relative z-10 grid grid-cols-1 md:grid-cols-4 gap-6">
        {stages.map((stage, i) => (
          <motion.div
            key={stage.step}
            initial={prefersReduced ? false : { opacity: 0, y: 24, scale: 0.96 }}
            animate={
              inView
                ? { opacity: 1, y: 0, scale: 1 }
                : { opacity: 0, y: 24, scale: 0.96 }
            }
            whileHover={{ y: -5 }}
            transition={{ duration: 0.6, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="h-full rounded-2xl bg-[#F7F8FC] border border-[#0B0F26]/10 hover:border-[#5F37D7]/45 hover:bg-white hover:shadow-lg transition-all p-6"
          >
            <div className="inline-flex items-center gap-2 font-mono-tabular text-xs font-semibold text-white bg-gradient-to-r from-[#5F37D7] to-[#447FE7] px-3 py-1 rounded-full mb-4 shadow-sm">
              {stage.step}
            </div>
            <h3 className="font-display font-bold text-lg text-[#0B0F26] mb-2">{stage.title}</h3>
            <p className="text-sm text-[#525B7A] leading-relaxed">{stage.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

const ORCHESTRATION_MODES = [
  {
    id: 'ai',
    label: 'Applied AI & Agents',
    icon: BrainCircuit,
    headline: 'Domain-Grounded Intelligence With Deterministic Verification',
    summary:
      'We connect enterprise knowledge bases, computer vision streams, and tool-using agents with human verification checkpoints.',
    nodes: ['Knowledge Retrieval', 'Vision Inference', 'Agentic Routing', 'Audit Trail'],
  },
  {
    id: 'robotics',
    label: 'Robotics & UAV Systems',
    icon: Bot,
    headline: 'Closed-Loop Sensor Fusion From Edge Hardware to Cloud Telemetry',
    summary:
      'Our R&D hardware teams bridge mechanical actuation, LiDAR perception, and autonomous UAV navigation into live operational consoles.',
    nodes: ['Kinematic Control', 'Sensor Fusion', 'Autonomous Flight', 'Fleet Telemetry'],
  },
  {
    id: 'software',
    label: 'Enterprise Platforms',
    icon: Cpu,
    headline: 'Unified TypeScript, Cloud APIs & Mobile Field Experiences',
    summary:
      'Modular custom software and product platforms engineered to replace brittle spreadsheets and disconnected legacy workflows.',
    nodes: ['Cloud APIs', 'Zero-Trust Auth', 'Mobile Sync', 'Executive BI'],
  },
];

export function InteractiveModeSwitcher({ onAction }: { onAction?: () => void }) {
  const prefersReduced = useReducedMotion();
  const [activeMode, setActiveMode] = useState<string>(ORCHESTRATION_MODES[0].id);
  const current =
    ORCHESTRATION_MODES.find((m) => m.id === activeMode) || ORCHESTRATION_MODES[0];

  return (
    <div className="rounded-3xl border border-[#0B0F26]/10 bg-[#F7F8FC] p-6 sm:p-10">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8">
        <div>
          <div className="text-xs font-semibold text-[#5F37D7] mb-1">
            Multi-Discipline Delivery Modes
          </div>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#0B0F26]">
            How MindLyft AI Orchestrates Solutions
          </h2>
        </div>

        <div className="inline-flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-white border border-[#0B0F26]/10">
          {ORCHESTRATION_MODES.map((mode) => {
            const Icon = mode.icon;
            const active = mode.id === activeMode;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setActiveMode(mode.id)}
                className={`relative inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  active ? 'text-white' : 'text-[#525B7A] hover:text-[#0B0F26]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="serviceModePill"
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#5F37D7] to-[#447FE7] z-0"
                  />
                )}
                <Icon className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">{mode.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={prefersReduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-2xl bg-white border border-[#0B0F26]/10 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
        >
          <div className="lg:col-span-7">
            <h3 className="font-display font-bold text-xl sm:text-2xl text-[#0B0F26] mb-3">
              {current.headline}
            </h3>
            <p className="text-sm sm:text-base text-[#525B7A] leading-relaxed mb-6">
              {current.summary}
            </p>
            {onAction && (
              <button
                type="button"
                onClick={onAction}
                className="btn-shimmer inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#5F37D7] to-[#447FE7] hover:brightness-105 cursor-pointer"
              >
                Discuss {current.label}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            {current.nodes.map((node, i) => (
              <motion.div
                key={node}
                initial={prefersReduced ? false : { opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.32, delay: i * 0.05 }}
                className="rounded-xl bg-[#F7F8FC] border border-[#0B0F26]/10 p-4 flex flex-col justify-between"
              >
                <span className="font-mono-tabular text-[11px] font-semibold text-[#5F37D7]">
                  0{i + 1}
                </span>
                <span className="font-display font-bold text-sm text-[#0B0F26] mt-2">{node}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

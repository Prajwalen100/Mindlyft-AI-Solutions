import type { RefObject } from 'react';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface HomeServicesMorphDeckProps {
  onNavigate: (path: string) => void;
  activeIndex: number;
  onSelectIndex: (idx: number) => void;
  serviceSlotRef: RefObject<HTMLDivElement | null>;
}

export type MorphShapeKey = 'cube' | 'brackets' | 'chart' | 'dna' | 'brain' | 'iot';

export interface ServiceDeckItem {
  num: string;
  shape: MorphShapeKey;
  title: string;
  summary: string;
  description: string;
  visionNote: string;
  route: string;
}

export const SERVICE_DECK: ServiceDeckItem[] = [
  {
    num: '01',
    shape: 'brain',
    title: 'Artificial Intelligence',
    summary:
      'Applied machine learning, generative AI, and agentic reasoning engineered specifically for real-world enterprise operations.',
    description:
      'Rather than treating AI as isolated chat widgets, MindLyft AI embeds domain-tuned Small Language Models, private RAG knowledge graphs, and multi-agent reasoning directly inside your daily decision loops—with deterministic guardrails and measurable accuracy.',
    visionNote:
      'The future belongs to transparent, specialized intelligence systems that amplify human judgment instead of black-box automation.',
    route: '/departments/ai-lab',
  },
  {
    num: '02',
    shape: 'chart',
    title: 'Intelligent Automation',
    summary:
      'End-to-end operational orchestration that eliminates repetitive coordination across teams, documents, and customer touchpoints.',
    description:
      'We connect live data pipelines, conversational voice and WhatsApp agents, automated intake classification, and human-in-the-loop approval checkpoints so teams resolve requests in seconds rather than hours while staying firmly in control.',
    visionNote:
      'When routine friction disappears, organizations shift their energy from manual follow-ups to high-leverage strategy and care.',
    route: '/services',
  },
  {
    num: '03',
    shape: 'iot',
    title: 'Robotics and Smart Systems',
    summary:
      'Seamless hardware-software convergence uniting autonomous robotics, aerial drones, edge compute, and live sensor telemetry.',
    description:
      'Our applied mechatronics and UAV labs pair closed-loop kinematic control with onboard computer vision—turning physical environments, inspection missions, and industrial workcells into connected, self-reporting smart systems.',
    visionNote:
      'Intelligence will not stay confined to screens; it will sense, navigate, and collaborate safely across physical workspaces.',
    route: '/departments/robotics',
  },
  {
    num: '04',
    shape: 'dna',
    title: 'Research and Development',
    summary:
      'Continuous experimentation transforming ambitious scientific hypotheses into testable hardware and software prototypes.',
    description:
      'Through dedicated R&D sprints spanning VR spatial digital twins, sensor fusion, and edge model benchmarks, we validate breakthrough architectures early—eliminating technical risk long before enterprise-scale deployment.',
    visionNote:
      'Curiosity-driven engineering turns emerging frontiers into dependable, production-ready capabilities ahead of the market.',
    route: '/rd',
  },
  {
    num: '05',
    shape: 'cube',
    title: 'Digital Transformation',
    summary:
      'Unified cloud platforms, custom enterprise suites, and mobile experiences built as one cohesive source of operational truth.',
    description:
      'We modernize fragmented legacy tools into resilient, API-first web and mobile platforms—spanning EMELLOS, HRMS, CRM, and ERP ecosystems engineered for zero-trust security, live visibility, and effortless organizational scale.',
    visionNote:
      'Lasting transformation happens when every department operates on connected software built around how people actually work.',
    route: '/departments/software-development',
  },
];

export function buildShapePointCloud(shape: MorphShapeKey, count: number): Float32Array {
  const out = new Float32Array(count * 3);
  const rnd = Math.random;

  if (shape === 'cube') {
    // 3D wireframe + face-tinted architectural cube
    const s = 1.68;
    const edges: Array<[[number, number, number], [number, number, number]]> = [
      [[-s, -s, -s], [s, -s, -s]],
      [[s, -s, -s], [s, s, -s]],
      [[s, s, -s], [-s, s, -s]],
      [[-s, s, -s], [-s, -s, -s]],
      [[-s, -s, s], [s, -s, s]],
      [[s, -s, s], [s, s, s]],
      [[s, s, s], [-s, s, s]],
      [[-s, s, s], [-s, -s, s]],
      [[-s, -s, -s], [-s, -s, s]],
      [[s, -s, -s], [s, -s, s]],
      [[s, s, -s], [s, s, s]],
      [[-s, s, -s], [-s, s, s]],
    ];
    for (let i = 0; i < count; i++) {
      if (i < count * 0.42) {
        const edge = edges[i % edges.length];
        const t = rnd();
        out[i * 3] = edge[0][0] + (edge[1][0] - edge[0][0]) * t + (rnd() - 0.5) * 0.08;
        out[i * 3 + 1] = edge[0][1] + (edge[1][1] - edge[0][1]) * t + (rnd() - 0.5) * 0.08;
        out[i * 3 + 2] = edge[0][2] + (edge[1][2] - edge[0][2]) * t + (rnd() - 0.5) * 0.08;
      } else {
        const face = i % 6;
        const u = (rnd() * 2 - 1) * s;
        const v = (rnd() * 2 - 1) * s;
        const jit = (rnd() - 0.5) * 0.12;
        if (face === 0) { out[i * 3] = s + jit; out[i * 3 + 1] = u; out[i * 3 + 2] = v; }
        else if (face === 1) { out[i * 3] = -s + jit; out[i * 3 + 1] = u; out[i * 3 + 2] = v; }
        else if (face === 2) { out[i * 3] = u; out[i * 3 + 1] = s + jit; out[i * 3 + 2] = v; }
        else if (face === 3) { out[i * 3] = u; out[i * 3 + 1] = -s + jit; out[i * 3 + 2] = v; }
        else if (face === 4) { out[i * 3] = u; out[i * 3 + 1] = v; out[i * 3 + 2] = s + jit; }
        else { out[i * 3] = u; out[i * 3 + 1] = v; out[i * 3 + 2] = -s + jit; }
      }
    }
    return out;
  }

  if (shape === 'brackets') {
    // 3D </> Code Syntax Sculpture
    const segs: Array<[[number, number], [number, number]]> = [
      // Left <
      [[-1.05, 1.15], [-2.25, 0.0]],
      [[-2.25, 0.0], [-1.05, -1.15]],
      // Center /
      [[-0.38, -1.45], [0.38, 1.45]],
      // Right >
      [[1.05, 1.15], [2.25, 0.0]],
      [[2.25, 0.0], [1.05, -1.15]],
    ];
    for (let i = 0; i < count; i++) {
      const seg = segs[i % segs.length];
      const t = rnd();
      const px = seg[0][0] + (seg[1][0] - seg[0][0]) * t;
      const py = seg[0][1] + (seg[1][1] - seg[0][1]) * t;
      out[i * 3] = px + (rnd() - 0.5) * 0.24;
      out[i * 3 + 1] = py + (rnd() - 0.5) * 0.24;
      out[i * 3 + 2] = (rnd() - 0.5) * 0.45;
    }
    return out;
  }

  if (shape === 'chart') {
    // Rising bars + ascending trend arrow
    const bars = [
      { x: -1.65, h: 1.05 },
      { x: -0.58, h: 1.75 },
      { x: 0.48, h: 2.35 },
      { x: 1.55, h: 3.05 },
    ];
    for (let i = 0; i < count; i++) {
      if (i < count * 0.22) {
        // Ascending arrow diagonal above bars
        const t = rnd();
        const ax = -2.1 + t * 4.15;
        const ay = -0.35 + t * 2.55;
        out[i * 3] = ax + (rnd() - 0.5) * 0.14;
        out[i * 3 + 1] = ay + (rnd() - 0.5) * 0.14;
        out[i * 3 + 2] = 0.55 + (rnd() - 0.5) * 0.18;
      } else {
        const b = bars[i % bars.length];
        out[i * 3] = b.x + (rnd() - 0.5) * 0.58;
        out[i * 3 + 1] = -1.75 + rnd() * b.h;
        out[i * 3 + 2] = (rnd() - 0.5) * 0.52;
      }
    }
    return out;
  }

  if (shape === 'dna') {
    // 3D Double Helix with base-pair rungs
    for (let i = 0; i < count; i++) {
      const y = (rnd() * 2 - 1) * 2.35;
      const angle = y * 1.95;
      const r = 1.08;
      if (i % 7 === 0) {
        // Horizontal rung connecting strands at discrete steps
        const steppedY = Math.round(y * 3.5) / 3.5;
        const sAngle = steppedY * 1.95;
        const lerp = rnd() * 2 - 1;
        out[i * 3] = Math.cos(sAngle) * r * lerp + (rnd() - 0.5) * 0.06;
        out[i * 3 + 1] = steppedY + (rnd() - 0.5) * 0.06;
        out[i * 3 + 2] = Math.sin(sAngle) * r * lerp + (rnd() - 0.5) * 0.06;
      } else {
        const strand = i % 2 === 0 ? 0 : Math.PI;
        out[i * 3] = Math.cos(angle + strand) * r + (rnd() - 0.5) * 0.16;
        out[i * 3 + 1] = y + (rnd() - 0.5) * 0.12;
        out[i * 3 + 2] = Math.sin(angle + strand) * r + (rnd() - 0.5) * 0.16;
      }
    }
    return out;
  }

  if (shape === 'brain') {
    // Dual-hemisphere neural core + synaptic nodes
    for (let i = 0; i < count; i++) {
      const hemi = i % 2 === 0 ? -0.68 : 0.68;
      const u = rnd() * Math.PI * 2;
      const phi = Math.acos(2 * rnd() - 1);
      const rad = 1.35 * (0.45 + 0.55 * Math.pow(rnd(), 0.35));
      const fold = 1 + 0.14 * Math.sin(u * 6) * Math.cos(phi * 5);
      out[i * 3] = hemi + Math.sin(phi) * Math.cos(u) * rad * 0.85 * fold;
      out[i * 3 + 1] = Math.cos(phi) * rad * 0.95 * fold;
      out[i * 3 + 2] = Math.sin(phi) * Math.sin(u) * rad * 1.15 * fold;
    }
    return out;
  }

  // 'iot': Spatial orbital gyro + sensor sphere
  for (let i = 0; i < count; i++) {
    if (i < count * 0.45) {
      // Inner dense globe
      const u = rnd() * Math.PI * 2;
      const phi = Math.acos(2 * rnd() - 1);
      const r = 1.25 + (rnd() - 0.5) * 0.15;
      out[i * 3] = r * Math.sin(phi) * Math.cos(u);
      out[i * 3 + 1] = r * Math.cos(phi);
      out[i * 3 + 2] = r * Math.sin(phi) * Math.sin(u);
    } else {
      // Three intersecting telemetry rings
      const ringIdx = i % 3;
      const a = rnd() * Math.PI * 2;
      const r = 2.05 + (rnd() - 0.5) * 0.14;
      if (ringIdx === 0) {
        out[i * 3] = Math.cos(a) * r;
        out[i * 3 + 1] = Math.sin(a) * r * 0.45;
        out[i * 3 + 2] = Math.sin(a) * r * 0.88;
      } else if (ringIdx === 1) {
        out[i * 3] = Math.cos(a) * r * 0.72;
        out[i * 3 + 1] = Math.sin(a) * r;
        out[i * 3 + 2] = Math.cos(a) * r * 0.68;
      } else {
        out[i * 3] = Math.sin(a) * r;
        out[i * 3 + 1] = Math.cos(a) * r * 0.35;
        out[i * 3 + 2] = Math.cos(a) * r;
      }
    }
  }
  return out;
}

export function HomeServicesMorphDeck({
  onNavigate,
  activeIndex,
  onSelectIndex,
  serviceSlotRef,
}: HomeServicesMorphDeckProps) {
  const prefersReduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const inView = useInView(sectionRef, { once: false, amount: 0.25 });
  const [paused, setPaused] = useState(false);

  // Subtle auto-progression through the 5 Future pillars while in view (pauses on hover/focus)
  useEffect(() => {
    if (prefersReduced || !inView || paused) return;
    const timer = window.setInterval(() => {
      onSelectIndex((activeIndex + 1) % SERVICE_DECK.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [activeIndex, inView, paused, prefersReduced, onSelectIndex]);

  const activeItem = SERVICE_DECK[activeIndex] ?? SERVICE_DECK[0];

  return (
    <section
      ref={sectionRef}
      aria-label="How MindLyft AI Sees the Future"
      className="relative pt-16 pb-12 sm:pt-20 sm:pb-14 bg-transparent text-white overflow-hidden"
    >
      {/* Ambient Lavender Halo behind 3D Morph Slot */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-1/2 -translate-y-1/2 w-[540px] h-[540px] rounded-full blur-3xl opacity-25"
        style={{
          background:
            'radial-gradient(circle, rgba(90, 59, 140, 0.7) 0%, rgba(42, 30, 77, 0.3) 50%, transparent 75%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
        {/* Centered Animated Header Block */}
        <div className="max-w-3xl mx-auto text-center flex flex-col items-center mb-12 sm:mb-14">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 24, filter: 'blur(8px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center"
          >
            <div className="inline-flex items-center justify-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C9C2E3]/80 mb-3">
              <span className="w-2 h-2 rounded-full bg-[#8B7CC7] animate-pulse" />
              Vision &amp; Future Capabilities
            </div>
            <h2 className="font-display font-bold text-3xl sm:text-5xl tracking-tight leading-[1.12] text-white text-center">
              How MindLyft AI{' '}
              <span className="bg-gradient-to-r from-[#C9C2E3] via-[#8B7CC7] to-[#C9C2E3] bg-clip-text text-transparent animate-gradient-text">
                Sees the Future
              </span>
            </h2>
          </motion.div>

          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.75, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="mt-4 text-sm sm:text-base text-[#C9C2E3] max-w-xl leading-relaxed text-center"
          >
            Five foundational pillars uniting applied artificial intelligence, autonomous robotics,
            and cloud platforms into practical enterprise intelligence.
          </motion.p>
        </div>

        {/* Left Enlarged 3D Morphing Particle Diagram + Right Single Active Future Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left 3D Morph Sculpture Slot with Precision Orbital Reticle */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, scale: 0.94 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 relative h-[340px] sm:h-[420px] lg:h-[470px] flex items-center justify-center"
          >
            {/* Subtle orbital lab reticle behind the floating 3D sculpture */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <div className="w-[270px] h-[270px] sm:w-[340px] sm:h-[340px] rounded-full border border-dashed border-[#8B7CC7]/20 animate-orbit-slow" />
              <div className="absolute w-[205px] h-[205px] sm:w-[255px] sm:h-[255px] rounded-full border border-[#5A3B8C]/25" />
            </div>

            <div ref={serviceSlotRef} className="w-full h-full relative" />

            <div className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 text-center w-full px-4">
              <AnimatePresence mode="wait">
                <motion.span
                  key={activeItem.num}
                  initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.25 }}
                  className="inline-block font-mono-tabular text-[11px] uppercase tracking-[0.22em] text-[#C9C2E3]/90"
                >
                  {activeItem.title}
                </motion.span>
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Right Single Active Card Showcase */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.75, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocusCapture={() => setPaused(true)}
            onBlurCapture={() => setPaused(false)}
            className="lg:col-span-6 w-full max-w-lg mx-auto"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activeItem.num}
                initial={
                  prefersReduced
                    ? false
                    : { opacity: 0, y: 16, filter: 'blur(6px)' }
                }
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={
                  prefersReduced
                    ? undefined
                    : { opacity: 0, y: -14, filter: 'blur(6px)' }
                }
                transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => onNavigate(activeItem.route)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onNavigate(activeItem.route);
                  }
                }}
                className="relative rounded-2xl border border-[#8B7CC7]/75 bg-gradient-to-br from-[#2A1E4D]/95 via-[#5A3B8C]/45 to-[#140F2B]/95 p-6 sm:p-8 shadow-[0_24px_65px_-18px_rgba(90,59,140,0.7)] hover:border-[#C9C2E3]/70 transition-colors cursor-pointer overflow-hidden flex flex-col justify-between min-h-[340px]"
              >
                <div className="space-y-4">
                  <h3 className="font-display font-bold text-2xl sm:text-3xl text-white tracking-tight leading-snug">
                    {activeItem.title}
                  </h3>

                  <p className="text-base sm:text-[17px] font-medium text-[#E4DFF5] leading-relaxed">
                    {activeItem.summary}
                  </p>

                  <p className="text-sm sm:text-[15px] text-[#C9C2E3]/90 leading-relaxed">
                    {activeItem.description}
                  </p>
                </div>

                <div className="mt-6 pt-5 border-t border-white/15">
                  <p className="text-sm text-white/95 italic leading-relaxed">
                    &ldquo;{activeItem.visionNote}&rdquo;
                  </p>
                </div>

                {/* Animated auto-cycle progress strip */}
                {!prefersReduced && (
                  <div
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-white/10 overflow-hidden"
                  >
                    <motion.div
                      key={`bar-${activeIndex}-${paused ? 'p' : 'r'}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{
                        duration: paused ? 0.25 : 5.2,
                        ease: 'linear',
                      }}
                      style={{ transformOrigin: 'left center' }}
                      className="h-full w-full bg-gradient-to-r from-[#8B7CC7] via-[#C9C2E3] to-white"
                    />
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Clean Prev / Next Controls Below the Card (No Numbered Boxes) */}
            <div className="mt-5 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() =>
                  onSelectIndex((activeIndex - 1 + SERVICE_DECK.length) % SERVICE_DECK.length)
                }
                aria-label="Previous future capability"
                className="w-10 h-10 rounded-full bg-[#120E24]/90 border border-[#3A3A52]/80 text-[#C9C2E3] hover:text-white hover:border-[#8B7CC7] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onSelectIndex((activeIndex + 1) % SERVICE_DECK.length)}
                aria-label="Next future capability"
                className="w-10 h-10 rounded-full bg-[#120E24]/90 border border-[#3A3A52]/80 text-[#C9C2E3] hover:text-white hover:border-[#8B7CC7] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

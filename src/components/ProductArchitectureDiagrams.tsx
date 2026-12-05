import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Layers, Sparkles } from 'lucide-react';
import { PRODUCTS } from '../data/mindlyftData';

interface HubNode {
  slug: string;
  shortName: string;
  domain: string;
  highlightModule: string;
  x: number;
  y: number;
  accent: string;
}

const HUB_NODES: HubNode[] = [
  {
    slug: 'emellos',
    shortName: 'EMELLOS',
    domain: 'Workflows & Comms',
    highlightModule: 'Unified Digital Workflow Routing & AI Alerts',
    x: 195,
    y: 92,
    accent: '#8B5CF6',
  },
  {
    slug: 'hrms',
    shortName: 'HRMS',
    domain: 'People Operations',
    highlightModule: 'Employee Directory, Attendance & Shift Sync',
    x: 500,
    y: 66,
    accent: '#38BDF8',
  },
  {
    slug: 'crms',
    shortName: 'CRMS',
    domain: 'Customer Pipelines',
    highlightModule: 'Lead Capture, Timelines & Lifecycle Tracking',
    x: 805,
    y: 92,
    accent: '#6366F1',
  },
  {
    slug: 'erp',
    shortName: 'ERP',
    domain: 'Resource Planning',
    highlightModule: 'Operations, Inventory & Vendor Ledger',
    x: 195,
    y: 298,
    accent: '#3B82F6',
  },
  {
    slug: 'department-monitoring-system',
    shortName: 'Dept Monitor',
    domain: 'Unit Telemetry',
    highlightModule: 'Cross-Department Milestone & Velocity Matrix',
    x: 500,
    y: 324,
    accent: '#10B981',
  },
  {
    slug: 'sales-tracker',
    shortName: 'Sales Tracker',
    domain: 'Revenue Analytics',
    highlightModule: 'Pipeline Attribution & Revenue Forecast Views',
    x: 805,
    y: 298,
    accent: '#EC4899',
  },
];

interface MindLyftProductHubVisualProps {
  onSelectProduct: (slug: string) => void;
  onOpenDetail: (slug: string) => void;
}

/* ============================================================================
   1. HERO FUTURISTIC ECOSYSTEM HUB — Interactive 6-Product MindLyft Neural Core
   ============================================================================ */
export function MindLyftProductHubVisual({
  onSelectProduct,
  onOpenDetail,
}: MindLyftProductHubVisualProps) {
  const prefersReduced = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [paused, setPaused] = useState<boolean>(false);

  useEffect(() => {
    if (prefersReduced || paused) return;
    const id = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % HUB_NODES.length);
    }, 3400);
    return () => window.clearInterval(id);
  }, [prefersReduced, paused]);

  const activeNode = HUB_NODES[activeIdx];
  const activeProduct = PRODUCTS.find((p) => p.slug === activeNode.slug) ?? PRODUCTS[0];

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative rounded-3xl border border-[#447FE7]/30 bg-gradient-to-b from-[#131629]/95 via-[#0E1120]/98 to-[#0B0D16] p-5 sm:p-8 shadow-[0_32px_100px_-20px_rgba(95,55,215,0.45)] overflow-hidden"
    >
      {/* Top Holographic Laser Hairline */}
      <div
        aria-hidden="true"
        className="absolute top-0 inset-x-12 h-[1.5px] bg-gradient-to-r from-transparent via-[#38BDF8]/80 to-transparent"
      />

      {/* Subtle Ambient Aura Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[540px] h-[240px] rounded-full blur-3xl opacity-25"
        style={{ background: 'radial-gradient(circle, #5F37D7 0%, #38BDF8 55%, transparent 75%)' }}
      />

      {/* Futuristic Architectural Lattice SVG Stage */}
      <div className="relative z-10 w-full overflow-x-auto">
        <div className="min-w-[660px]">
          <svg viewBox="0 0 1000 390" className="w-full h-auto">
            <defs>
              <linearGradient id="mlHubCenterGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#5F37D7" />
                <stop offset="55%" stopColor="#447FE7" />
                <stop offset="100%" stopColor="#38BDF8" />
              </linearGradient>
              <radialGradient id="mlStageGridGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#447FE7" stopOpacity="0.22" />
                <stop offset="70%" stopColor="#5F37D7" stopOpacity="0.06" />
                <stop offset="100%" stopColor="#0B0D16" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Perspective Geometric Orbit Rings */}
            <circle cx="500" cy="195" r="245" fill="url(#mlStageGridGlow)" />
            <ellipse
              cx="500"
              cy="195"
              rx="365"
              ry="148"
              fill="none"
              stroke="rgba(148, 163, 184, 0.14)"
              strokeDasharray="5 7"
            />
            <ellipse
              cx="500"
              cy="195"
              rx="225"
              ry="96"
              fill="none"
              stroke="rgba(56, 189, 248, 0.18)"
              strokeWidth="1.2"
            />

            {/* Animated Signal Conduits Connecting All 6 Products to MindLyft Core */}
            {HUB_NODES.map((node, idx) => {
              const isSelected = idx === activeIdx;
              const ctrlX = node.x === 500 ? 500 : (node.x + 500) / 2;
              const ctrlY = node.y < 195 ? 162 : 228;
              const pathD = `M ${node.x} ${node.y} Q ${ctrlX} ${ctrlY}, 500 195`;

              return (
                <g key={`hub-link-${node.slug}`}>
                  <path
                    d={pathD}
                    fill="none"
                    stroke={isSelected ? node.accent : 'rgba(148, 163, 184, 0.22)'}
                    strokeWidth={isSelected ? 2.6 : 1.3}
                    className="transition-all duration-300"
                  />
                  {!prefersReduced && (
                    <circle r={isSelected ? 4.4 : 2.5} fill={isSelected ? '#FFFFFF' : node.accent}>
                      <animateMotion
                        dur={isSelected ? '1.7s' : '3.4s'}
                        begin={`${idx * 0.4}s`}
                        repeatCount="indefinite"
                        path={pathD}
                      />
                    </circle>
                  )}
                </g>
              );
            })}

            {/* Central MindLyft Unified Product Core */}
            <g transform="translate(500, 195)">
              <motion.circle
                r="68"
                fill="none"
                stroke="#38BDF8"
                strokeOpacity="0.32"
                strokeWidth="1.3"
                animate={
                  prefersReduced
                    ? undefined
                    : { scale: [0.95, 1.07, 0.95], opacity: [0.3, 0.65, 0.3] }
                }
                transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
              />
              <circle r="54" fill="#121733" stroke="url(#mlHubCenterGrad)" strokeWidth="2.4" />
              <text
                x="0"
                y="-5"
                textAnchor="middle"
                fill="#FFFFFF"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontWeight="800"
                fontSize="15"
              >
                MindLyft AI
              </text>
              <text
                x="0"
                y="14"
                textAnchor="middle"
                fill="#7DD3FC"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="600"
                fontSize="10"
              >
                UNIFIED CORE
              </text>
            </g>

            {/* 6 Interactive Product Platform Nodes */}
            {HUB_NODES.map((node, idx) => {
              const isSelected = idx === activeIdx;
              return (
                <g
                  key={node.slug}
                  transform={`translate(${node.x}, ${node.y})`}
                  onClick={() => setActiveIdx(idx)}
                  onMouseEnter={() => setActiveIdx(idx)}
                  className="cursor-pointer"
                >
                  <rect
                    x="-104"
                    y="-32"
                    width="208"
                    height="64"
                    rx="14"
                    fill={isSelected ? '#191E3F' : '#151824'}
                    stroke={isSelected ? node.accent : 'rgba(255,255,255,0.16)'}
                    strokeWidth={isSelected ? 2 : 1.2}
                  />
                  <circle cx="-80" cy="0" r="14" fill="rgba(255,255,255,0.06)" stroke={node.accent} strokeWidth="1.2" />
                  <text
                    x="-80"
                    y="4"
                    textAnchor="middle"
                    fill="#E2E8F0"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="700"
                    fontSize="11"
                  >
                    0{idx + 1}
                  </text>
                  <text
                    x="-54"
                    y="-4"
                    fill="#FFFFFF"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                    fontWeight="700"
                    fontSize="14.5"
                  >
                    {node.shortName}
                  </text>
                  <text
                    x="-54"
                    y="15"
                    fill="#94A3B8"
                    fontFamily="Manrope, sans-serif"
                    fontWeight="600"
                    fontSize="11"
                  >
                    {node.domain}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Interactive Selected Product Brief Strip Inside Futuristic Container */}
      <div className="relative z-10 mt-4 pt-5 border-t border-white/10">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeNode.slug}
            initial={prefersReduced ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
            className="flex flex-col lg:flex-row lg:items-center justify-between gap-5"
          >
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#98BAFF] mb-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#38BDF8]" />
                <span className="font-semibold text-white">{activeProduct.name}</span>
                <span aria-hidden="true">·</span>
                <span>{activeNode.highlightModule}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#38BDF8]">{activeProduct.status}</span>
              </div>
              <p className="text-sm text-[#C4CBD8] leading-relaxed">
                {activeProduct.shortDescription}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onSelectProduct(activeNode.slug)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white border border-white/20 bg-white/[0.06] hover:border-[#38BDF8] hover:bg-white/12 transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5 text-[#38BDF8]" />
                <span>Jump to Visual Breakdown</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenDetail(activeNode.slug)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-white text-[#0B0F26] hover:bg-[#E2E8F0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>View {activeNode.shortName} Spec</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ============================================================================
   2. EMELLOS DIAGRAM — Orbital Context Mesh & PCB Traces (Matches Video 00:09)
   ============================================================================ */
export function ProductEmellosDiagram() {
  const prefersReduced = useReducedMotion();

  const circuitPaths = [
    { d: 'M 192 222 L 192 276 L 86 276', color: '#EC4899' },
    { d: 'M 212 222 L 212 292 L 56 292', color: '#8B5CF6' },
    { d: 'M 232 222 L 232 308 L 36 308', color: '#06B6D4' },
    { d: 'M 268 222 L 268 308 L 464 308', color: '#10B981' },
    { d: 'M 288 222 L 288 292 L 444 292', color: '#F59E0B' },
    { d: 'M 308 222 L 308 276 L 414 276', color: '#3B82F6' },
  ];

  const ringNodes = [
    { x: 250, y: 74, code: 'WF' },
    { x: 300, y: 92, code: 'AI' },
    { x: 308, y: 144, code: 'TX' },
    { x: 250, y: 162, code: 'KPI' },
    { x: 192, y: 144, code: 'API' },
    { x: 200, y: 92, code: 'LOG' },
  ];

  return (
    <div className="relative rounded-2xl border border-white/10 bg-[#14161B] p-4 sm:p-6 overflow-hidden">
      <div className="text-center text-sm font-semibold text-[#34D399] mb-2">
        Unified workflow graph
      </div>
      <svg viewBox="0 0 500 330" className="w-full h-auto">
        {/* Radial Dotted Rings */}
        <circle cx="250" cy="116" r="76" fill="none" stroke="rgba(255,255,255,0.08)" strokeDasharray="3 5" />
        <circle cx="250" cy="116" r="54" fill="none" stroke="rgba(255,255,255,0.12)" strokeDasharray="2 4" />
        <motion.path
          d="M 184 96 A 70 70 0 0 1 316 96"
          fill="none"
          stroke="#10B981"
          strokeWidth="2.5"
          strokeLinecap="round"
          animate={prefersReduced ? undefined : { opacity: [0.45, 1, 0.45] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Links from center hub to orbital nodes */}
        {ringNodes.map((n, i) => (
          <g key={`em-node-${i}`}>
            <line x1="250" y1="116" x2={n.x} y2={n.y} stroke="rgba(148,163,184,0.28)" strokeWidth="1.2" />
            <circle cx={n.x} cy={n.y} r="11" fill="#1C222D" stroke="#38BDF8" strokeWidth="1.2" />
            <text
              x={n.x}
              y={n.y + 3}
              textAnchor="middle"
              fill="#CBD5E1"
              fontFamily="JetBrains Mono, monospace"
              fontWeight="700"
              fontSize="7.5"
            >
              {n.code}
            </text>
          </g>
        ))}

        {/* Central glowing hub */}
        <circle cx="250" cy="116" r="19" fill="#112A2E" stroke="#34D399" strokeWidth="2" />
        <circle cx="250" cy="116" r="7" fill="#34D399" />

        {/* Central Pill Label */}
        <rect x="148" y="182" width="204" height="40" rx="8" fill="#1C2028" stroke="rgba(255,255,255,0.16)" strokeWidth="1.2" />
        <text
          x="250"
          y="207"
          textAnchor="middle"
          fill="#FFFFFF"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontWeight="700"
          fontSize="14"
        >
          EMELLOS Core Graph
        </text>

        {/* Multi-color Animated PCB Circuit Paths */}
        {circuitPaths.map((cp, idx) => (
          <g key={`em-pcb-${idx}`}>
            <path d={cp.d} fill="none" stroke={cp.color} strokeWidth="2" strokeOpacity="0.65" />
            {!prefersReduced && (
              <circle r="3.2" fill={cp.color}>
                <animateMotion dur="2.4s" begin={`${idx * 0.35}s`} repeatCount="indefinite" path={cp.d} />
              </circle>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}

/* ============================================================================
   3. HRMS DIAGRAM — Continuous Intelligence Radar (Matches Video 00:13)
   ============================================================================ */
export function ProductHrmsDiagram() {
  const prefersReduced = useReducedMotion();

  const leftSignals = [
    { label: 'Employee Onboarding', y: 92, color: '#38BDF8' },
    { label: 'Attendance & Shifts', y: 158, color: '#818CF8' },
    { label: 'Leave & Compliance', y: 224, color: '#34D399' },
  ];

  return (
    <div className="relative rounded-2xl border border-white/10 bg-[#14161B] p-4 sm:p-6 overflow-hidden">
      <div className="text-center text-sm font-semibold text-white/90 mb-2">
        What synchronized across people operations?
      </div>
      <svg viewBox="0 0 540 300" className="w-full h-auto">
        <defs>
          <radialGradient id="hrmsPulseGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.5" />
            <stop offset="55%" stopColor="#3B82F6" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Left Signal Chips + Traces to Center Radar */}
        {leftSignals.map((sig, idx) => {
          const pathD = `M 178 ${sig.y} C 230 ${sig.y}, 248 158, 300 158`;
          return (
            <g key={sig.label}>
              <rect
                x="24"
                y={sig.y - 18}
                width="154"
                height="36"
                rx="8"
                fill="#1D222D"
                stroke="rgba(255,255,255,0.14)"
                strokeWidth="1.2"
              />
              <circle cx="40" cy={sig.y} r="3.5" fill={sig.color} />
              <text
                x="52"
                y={sig.y + 4}
                fill="#E2E8F0"
                fontFamily="Manrope, sans-serif"
                fontWeight="600"
                fontSize="11.5"
              >
                {sig.label}
              </text>
              <path d={pathD} fill="none" stroke="rgba(56, 189, 248, 0.35)" strokeWidth="1.6" />
              {!prefersReduced && (
                <circle r="3.2" fill={sig.color}>
                  <animateMotion dur="2.2s" begin={`${idx * 0.5}s`} repeatCount="indefinite" path={pathD} />
                </circle>
              )}
            </g>
          );
        })}

        {/* Concentric Pulsing Radar Hub */}
        <g transform="translate(300, 158)">
          <circle r="64" fill="url(#hrmsPulseGlow)" />
          <motion.circle
            r="52"
            fill="none"
            stroke="#38BDF8"
            strokeOpacity="0.3"
            strokeWidth="1.4"
            animate={prefersReduced ? undefined : { scale: [0.88, 1.08, 0.88], opacity: [0.25, 0.65, 0.25] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          />
          <circle r="36" fill="none" stroke="#3B82F6" strokeOpacity="0.55" strokeWidth="1.6" />
          <circle r="18" fill="#0EA5E9" fillOpacity="0.24" stroke="#38BDF8" strokeWidth="2" />
          <circle r="6" fill="#38BDF8" />
        </g>

        {/* Output Conduit to Unified HR Model */}
        <line x1="364" y1="158" x2="404" y2="158" stroke="#38BDF8" strokeWidth="2" />
        {!prefersReduced && (
          <circle r="3" fill="#FFFFFF">
            <animateMotion dur="1.5s" repeatCount="indefinite" path="M 364 158 L 404 158" />
          </circle>
        )}
        <rect x="404" y="138" width="118" height="40" rx="8" fill="#1D222D" stroke="#38BDF8" strokeOpacity="0.45" strokeWidth="1.3" />
        <text
          x="463"
          y="162"
          textAnchor="middle"
          fill="#FFFFFF"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontWeight="700"
          fontSize="12"
        >
          HRMS Profiles
        </text>
      </svg>
    </div>
  );
}

/* ============================================================================
   4. CRMS DIAGRAM — Agentic Orchestration Branching Tree (Matches Video 00:19)
   ============================================================================ */
export function ProductCrmsDiagram() {
  const prefersReduced = useReducedMotion();

  const modules = [
    { label: 'Lead Capture & Scoring', y: 74, color: '#38BDF8' },
    { label: 'Interaction Timelines', y: 132, color: '#818CF8' },
    { label: 'Account Health Tracking', y: 190, color: '#34D399' },
    { label: 'Automated Follow-Ups', y: 248, color: '#F472B6' },
  ];

  return (
    <div className="relative rounded-2xl border border-white/10 bg-[#14161B] p-4 sm:p-6 overflow-hidden">
      <svg viewBox="0 0 540 316" className="w-full h-auto">
        {/* Magenta Outer Embedded Orchestration Box */}
        <rect
          x="198"
          y="20"
          width="320"
          height="274"
          rx="16"
          fill="rgba(236, 72, 153, 0.03)"
          stroke="rgba(236, 72, 153, 0.4)"
          strokeWidth="1.2"
        />
        <text
          x="358"
          y="44"
          textAnchor="middle"
          fill="#F472B6"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontWeight="600"
          fontSize="12"
        >
          Customer Pipeline Orchestration
        </text>

        {/* Left Glowing Circular Hub */}
        <g transform="translate(88, 160)">
          <circle r="44" fill="rgba(56, 189, 248, 0.08)" stroke="rgba(56, 189, 248, 0.35)" strokeWidth="1.5" />
          <circle r="28" fill="#172030" stroke="#38BDF8" strokeWidth="2" />
          <path d="M -10 -4 L 0 -11 L 10 -4 M -10 5 L 0 12 L 10 5" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
          <text
            x="0"
            y="64"
            textAnchor="middle"
            fill="#94A3B8"
            fontFamily="Manrope, sans-serif"
            fontWeight="600"
            fontSize="11.5"
          >
            CRMS Orchestrator
          </text>
        </g>

        {/* Branching Curved Paths & 4 Stacked Nodes */}
        {modules.map((mod, idx) => {
          const pathD = `M 132 160 C 178 160, 182 ${mod.y}, 228 ${mod.y}`;
          return (
            <g key={mod.label}>
              <path d={pathD} fill="none" stroke={mod.color} strokeOpacity="0.45" strokeWidth="1.8" />
              {!prefersReduced && (
                <circle r="3.2" fill={mod.color}>
                  <animateMotion dur="2.1s" begin={`${idx * 0.4}s`} repeatCount="indefinite" path={pathD} />
                </circle>
              )}
              <rect
                x="228"
                y={mod.y - 20}
                width="266"
                height="40"
                rx="9"
                fill="#1B202C"
                stroke="rgba(255,255,255,0.14)"
                strokeWidth="1.2"
              />
              <circle cx="250" cy={mod.y} r="10" fill="rgba(56, 189, 248, 0.14)" stroke={mod.color} strokeWidth="1.2" />
              <text
                x="272"
                y={mod.y + 4}
                fill="#F8FAFC"
                fontFamily="Manrope, sans-serif"
                fontWeight="600"
                fontSize="13"
              >
                {mod.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ============================================================================
   5. ERP DIAGRAM — Closed-Loop Horizontal Governance Flow (Matches Video 00:24)
   ============================================================================ */
export function ProductErpDiagram() {
  const prefersReduced = useReducedMotion();

  const stages = [
    { label: 'Procurement', x: 96 },
    { label: 'Inventory Sync', x: 202 },
    { label: 'Resource Ledger', x: 308 },
    { label: 'Executive Audit', x: 414 },
  ];

  const traits = ['Centralised', 'Integrated', 'Secure', 'Explainable', 'Auditable'];

  return (
    <div className="relative rounded-2xl border border-white/10 bg-[#14161B] p-4 sm:p-6 overflow-hidden">
      <div className="text-center text-sm font-semibold text-white mb-2">
        Governance built into <span className="text-[#F472B6]">every resource cycle</span>
      </div>
      <svg viewBox="0 0 510 270" className="w-full h-auto">
        <rect
          x="22"
          y="22"
          width="466"
          height="148"
          rx="14"
          fill="rgba(236, 72, 153, 0.03)"
          stroke="rgba(236, 72, 153, 0.42)"
          strokeWidth="1.2"
        />

        {/* Directional Traces Between Stage Circles */}
        <line x1="96" y1="86" x2="414" y2="86" stroke="rgba(56, 189, 248, 0.35)" strokeWidth="2" />
        {!prefersReduced && (
          <circle r="4" fill="#38BDF8">
            <animateMotion dur="2.8s" repeatCount="indefinite" path="M 96 86 L 414 86" />
          </circle>
        )}

        {stages.map((st, idx) => (
          <g key={st.label} transform={`translate(${st.x}, 86)`}>
            <circle r="24" fill="#182132" stroke="#38BDF8" strokeWidth="1.8" />
            <text
              x="0"
              y="4"
              textAnchor="middle"
              fill="#38BDF8"
              fontFamily="JetBrains Mono, monospace"
              fontWeight="700"
              fontSize="12"
            >
              0{idx + 1}
            </text>
            <text
              x="0"
              y="44"
              textAnchor="middle"
              fill="#E2E8F0"
              fontFamily="Manrope, sans-serif"
              fontWeight="600"
              fontSize="11"
            >
              {st.label}
            </text>
          </g>
        ))}

        {/* Bottom 5 Architectural Guarantees Strip */}
        {traits.map((t, i) => {
          const bx = 22 + i * 95;
          return (
            <g key={t}>
              <rect
                x={bx}
                y="196"
                width="86"
                height="40"
                rx="9"
                fill="#1D2028"
                stroke="rgba(255,255,255,0.14)"
                strokeWidth="1.2"
              />
              <text
                x={bx + 43}
                y="220"
                textAnchor="middle"
                fill="#F472B6"
                fontFamily="Manrope, sans-serif"
                fontWeight="600"
                fontSize="11.5"
              >
                {t}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ============================================================================
   6. DEPARTMENT MONITORING — Multi-Unit Convergence Grid (Matches Video 00:29)
   ============================================================================ */
export function ProductDeptMonitorDiagram() {
  const prefersReduced = useReducedMotion();

  const units = [
    { label: 'Engineering', x: 70 },
    { label: 'Operations', x: 205 },
    { label: 'Revenue & Support', x: 340 },
  ];

  return (
    <div className="relative rounded-2xl border border-white/10 bg-[#14161B] p-4 sm:p-6 overflow-hidden">
      <svg viewBox="0 0 530 305" className="w-full h-auto">
        {/* 3 Tall Translucent Department Matrix Columns */}
        {units.map((u, uIdx) => {
          const cx = u.x + 60;
          const beamPath = `M ${cx} 178 C ${cx} 214, 265 200, 265 232`;
          return (
            <g key={u.label}>
              <rect
                x={u.x}
                y="24"
                width="120"
                height="154"
                rx="10"
                fill="#191D26"
                stroke="rgba(255,255,255,0.13)"
                strokeWidth="1.2"
              />
              {/* Subtle Activity Dot Grid Inside Column */}
              {[0, 1, 2, 3].map((row) =>
                [0, 1, 2, 3, 4].map((col) => (
                  <circle
                    key={`d-${uIdx}-${row}-${col}`}
                    cx={u.x + 22 + col * 19}
                    cy={46 + row * 20}
                    r="2"
                    fill={(row + col + uIdx) % 3 === 0 ? '#38BDF8' : 'rgba(255,255,255,0.18)'}
                  />
                ))
              )}
              <circle cx={u.x + 22} cy="150" r="8" fill="rgba(56, 189, 248, 0.16)" stroke="#38BDF8" strokeWidth="1" />
              <text
                x={u.x + 36}
                y="154"
                fill="#F8FAFC"
                fontFamily="Manrope, sans-serif"
                fontWeight="600"
                fontSize="10.5"
              >
                {u.label}
              </text>

              {/* Animated Trace Down to Central Monitoring Pill */}
              <path d={beamPath} fill="none" stroke="rgba(56, 189, 248, 0.45)" strokeWidth="2" />
              {!prefersReduced && (
                <circle r="3.4" fill="#38BDF8">
                  <animateMotion dur="2s" begin={`${uIdx * 0.45}s`} repeatCount="indefinite" path={beamPath} />
                </circle>
              )}
            </g>
          );
        })}

        {/* Bottom Convergence Pill */}
        <rect
          x="105"
          y="232"
          width="320"
          height="50"
          rx="25"
          fill="#10213A"
          stroke="#38BDF8"
          strokeWidth="1.8"
        />
        <text
          x="265"
          y="262"
          textAnchor="middle"
          fill="#FFFFFF"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontWeight="700"
          fontSize="15"
        >
          Department Monitoring Core
        </text>
      </svg>
    </div>
  );
}

/* ============================================================================
   7. SALES TRACKER DIAGRAM — Revenue Signal & Pipeline Trajectory
   ============================================================================ */
export function ProductSalesTrackerDiagram() {
  const prefersReduced = useReducedMotion();
  const curvePath = 'M 46 218 C 125 212, 160 156, 232 162 C 304 168, 344 96, 464 68';

  return (
    <div className="relative rounded-2xl border border-white/10 bg-[#14161B] p-4 sm:p-6 overflow-hidden">
      <div className="text-center text-sm font-semibold text-[#38BDF8] mb-2">
        Pipeline attribution &amp; revenue forecast stream
      </div>
      <svg viewBox="0 0 510 275" className="w-full h-auto">
        <defs>
          <linearGradient id="salesAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Horizontal Reference Rules */}
        {[68, 118, 168, 218].map((yPos) => (
          <line key={yPos} x1="40" y1={yPos} x2="470" y2={yPos} stroke="rgba(255,255,255,0.07)" strokeWidth="1" strokeDasharray="4 5" />
        ))}

        {/* Forecast Fill Area */}
        <path
          d={`${curvePath} L 464 234 L 46 234 Z`}
          fill="url(#salesAreaGrad)"
        />

        {/* Animated Velocity Signal Curve */}
        <motion.path
          d={curvePath}
          fill="none"
          stroke="#38BDF8"
          strokeWidth="3"
          strokeLinecap="round"
          initial={prefersReduced ? false : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        />

        {!prefersReduced && (
          <circle r="5" fill="#FFFFFF">
            <animateMotion dur="2.6s" repeatCount="indefinite" path={curvePath} />
          </circle>
        )}

        {/* Stage Milestone Nodes Along Trajectory */}
        {[
          { x: 46, y: 218, label: 'Inbound' },
          { x: 232, y: 162, label: 'Qualified' },
          { x: 356, y: 112, label: 'Proposal' },
          { x: 464, y: 68, label: 'Forecast' },
        ].map((pt) => (
          <g key={pt.label} transform={`translate(${pt.x}, ${pt.y})`}>
            <circle r="7" fill="#14161B" stroke="#38BDF8" strokeWidth="2.5" />
            <text
              x="0"
              y="26"
              textAnchor="middle"
              fill="#E2E8F0"
              fontFamily="Manrope, sans-serif"
              fontWeight="600"
              fontSize="11"
            >
              {pt.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

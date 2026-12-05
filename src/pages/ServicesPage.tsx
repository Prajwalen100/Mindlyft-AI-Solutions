import { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Bot,
  CheckCircle2,
  Code2,
  Compass,
  Cpu,
  Database,
  Globe,
  MessageSquare,
  Rocket,
  Share2,
  Smartphone,
  Sparkles,
  Users,
  Workflow,
} from 'lucide-react';
import { SectionKicker, SmartImage } from '../components/MotionPrimitives';
import { ServicesParticleHero } from '../components/ServicesParticleHero';
import { SERVICES } from '../data/mindlyftData';
import deliveryAuditImg from '../assets/images/delivery_audit_radar_1796290685645.jpg';
import deliveryArchImg from '../assets/images/delivery_architecture_grid_1796290685626.jpg';
import deliveryEngImg from '../assets/images/delivery_engineering_core_1796290687508.jpg';
import deliveryGovImg from '../assets/images/delivery_governance_loop_1796290687196.jpg';

interface ServicesPageProps {
  onNavigate: (path: string) => void;
  onOpenCollab: (topic?: string) => void;
}

interface ServiceIconStyle {
  icon: typeof Compass;
  glow: string;
  accentText: string;
  ringBg: string;
}

const SERVICE_VISUALS: Record<string, ServiceIconStyle> = {
  'ai-strategy': {
    icon: Compass,
    glow: 'from-[#8B5CF6]/25 to-[#5F37D7]/12',
    accentText: 'text-[#C4B5FD]',
    ringBg: 'border-[#8B5CF6]/40 bg-[#8B5CF6]/15',
  },
  'agentic-ai': {
    icon: Bot,
    glow: 'from-[#447FE7]/25 to-[#38BDF8]/12',
    accentText: 'text-[#93C5FD]',
    ringBg: 'border-[#447FE7]/40 bg-[#447FE7]/15',
  },
  'ai-automation-rpa': {
    icon: Workflow,
    glow: 'from-[#10B981]/25 to-[#06B6D4]/12',
    accentText: 'text-[#6EE7B7]',
    ringBg: 'border-[#10B981]/40 bg-[#10B981]/15',
  },
  'ai-chatbots': {
    icon: MessageSquare,
    glow: 'from-[#EC4899]/25 to-[#8B5CF6]/12',
    accentText: 'text-[#F9A8D4]',
    ringBg: 'border-[#EC4899]/40 bg-[#EC4899]/15',
  },
  'custom-ai': {
    icon: Code2,
    glow: 'from-[#6366F1]/25 to-[#447FE7]/12',
    accentText: 'text-[#A5B4FC]',
    ringBg: 'border-[#6366F1]/40 bg-[#6366F1]/15',
  },
  'slm-llm': {
    icon: Sparkles,
    glow: 'from-[#A855F7]/25 to-[#5F37D7]/12',
    accentText: 'text-[#D8B4FE]',
    ringBg: 'border-[#A855F7]/40 bg-[#A855F7]/15',
  },
  'rag-enterprise-ai': {
    icon: Database,
    glow: 'from-[#06B6D4]/25 to-[#38BDF8]/12',
    accentText: 'text-[#67E8F9]',
    ringBg: 'border-[#06B6D4]/40 bg-[#06B6D4]/15',
  },
  'ai-analytics': {
    icon: BarChart3,
    glow: 'from-[#F59E0B]/25 to-[#F97316]/12',
    accentText: 'text-[#FCD34D]',
    ringBg: 'border-[#F59E0B]/40 bg-[#F59E0B]/15',
  },
  'ai-integration-engineering': {
    icon: Share2,
    glow: 'from-[#3B82F6]/25 to-[#6366F1]/12',
    accentText: 'text-[#93C5FD]',
    ringBg: 'border-[#3B82F6]/40 bg-[#3B82F6]/15',
  },
  'ai-outsourcing-teams': {
    icon: Users,
    glow: 'from-[#10B981]/25 to-[#34D399]/12',
    accentText: 'text-[#6EE7B7]',
    ringBg: 'border-[#10B981]/40 bg-[#10B981]/15',
  },
  'website-development': {
    icon: Globe,
    glow: 'from-[#38BDF8]/25 to-[#447FE7]/12',
    accentText: 'text-[#7DD3FC]',
    ringBg: 'border-[#38BDF8]/40 bg-[#38BDF8]/15',
  },
  'app-development': {
    icon: Smartphone,
    glow: 'from-[#EC4899]/25 to-[#6366F1]/12',
    accentText: 'text-[#F9A8D4]',
    ringBg: 'border-[#EC4899]/40 bg-[#EC4899]/15',
  },
};

const DELIVERY_PHASES = [
  {
    step: '01',
    phaseLabel: '01 · Readiness & Audit',
    title: 'Discover & Quantify',
    detail:
      'Always-on mapping of operational bottlenecks, enterprise data sources, security boundaries, and measurable ROI milestones.',
    example:
      'Example: Identify manual approval delays across ERP and CRM queues before scoping model automation.',
    image: deliveryAuditImg,
    alt: 'Futuristic intersecting purple and blue isometric radar planes representing AI readiness and operational audit',
  },
  {
    step: '02',
    phaseLabel: '02 · Architecture & Prototype',
    title: 'Architect & Validate',
    detail:
      'Structured system design, retrieval indexing, tool orchestration, and policy-aware guardrails validated via a live sandbox PoC.',
    example:
      'Example: Benchmark private RAG citation accuracy and response latency against real company knowledge bases.',
    image: deliveryArchImg,
    alt: 'Futuristic purple and cobalt honeycomb cube lattice representing modular AI system architecture',
  },
  {
    step: '03',
    phaseLabel: '03 · Production Engineering',
    title: 'Engineer & Ship',
    detail:
      'Execute production deployment across resilient APIs, deterministic workflows, web consoles, and mobile interfaces with full audit trails.',
    example:
      'Example: Route autonomous triage directly into live Slack, CRM, and billing pipelines with human approval checkpoints.',
    image: deliveryEngImg,
    alt: 'Three suspended purple, blue, and silver precision monolith blocks representing full-stack AI production engineering',
  },
  {
    step: '04',
    phaseLabel: '04 · Governance & Scale',
    title: 'Govern & Optimize',
    detail:
      'Continuous model observability, role-based access enforcement, drift alerts, and SLA-backed performance tuning in production.',
    example:
      'Example: Track resolution throughput and token efficiency automatically across regional teams and workloads.',
    image: deliveryGovImg,
    alt: 'Interlocking violet and sapphire orbital telemetry rings representing enterprise AI governance',
  },
];

const DELIVERY_STANDARDS = [
  {
    title: 'Built once, deployed across systems',
    desc: 'Modular agent workflows and private model adapters integrate cleanly across your CRM, ERP, Slack, and internal databases.',
  },
  {
    title: 'Predictable security & enterprise control',
    desc: 'Role-scoped data isolation, deterministic approval steps, and full execution traceability ensure safe AI at scale.',
  },
];

const PROVEN_VERTICALS = [
  {
    title: 'Enterprise Operations & Finance',
    desc: 'Autonomous document triage, compliance verification, and exception routing with deterministic audit logs.',
  },
  {
    title: 'Industrial & Asset Telemetry',
    desc: 'Sensor anomaly detection connected to root-cause reasoning and automated maintenance work-order creation.',
  },
  {
    title: 'Revenue & Commerce Intelligence',
    desc: 'Real-time pipeline forecasting, dynamic pricing checks, and omnichannel customer resolution inside existing tools.',
  },
];

export function ServicesPage({ onNavigate, onOpenCollab }: ServicesPageProps) {
  const [selectedServiceId, setSelectedServiceId] = useState<string>(SERVICES[0].id);

  return (
    <div className="bg-[#050712] text-white overflow-x-clip">
      {/* 1. INTERACTIVE 3D LINE-ART PARTICLE SERVICES HERO */}
      <ServicesParticleHero
        onSelectService={setSelectedServiceId}
        onTalkToUs={() => onOpenCollab('AI & Engineering Services')}
      />

      {/* 2. FUTURISTIC 12-SERVICE ARCHITECTURE DIRECTORY */}
      <section
        id="services-showcase"
        className="scroll-mt-20 relative py-16 sm:py-24 bg-[#070914] text-white"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-3xl mx-auto text-center pb-10 mb-12 border-b border-white/10">
            <SectionKicker dark align="center" className="mb-3">
              Service Capabilities
            </SectionKicker>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white tracking-tight text-balance mb-3">
              Enterprise AI &amp; Engineering Services
            </h2>
            <p className="text-sm sm:text-base text-[#A3AAB8] leading-relaxed">
              Explore all twelve specialized practices across strategy, autonomous agents, private
              models, data engineering, and software delivery.
            </p>
          </div>

          {/* 3-Column Futuristic Architectural Grid Showing All 12 Proper Services */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SERVICES.map((service) => {
              const visual = SERVICE_VISUALS[service.id] ?? {
                icon: Cpu,
                glow: 'from-[#5F37D7]/25 to-[#447FE7]/12',
                accentText: 'text-[#98BAFF]',
                ringBg: 'border-[#447FE7]/40 bg-[#447FE7]/15',
              };
              const Icon = visual.icon;
              const serviceNum = SERVICES.findIndex((s) => s.id === service.id) + 1;
              const formattedNum = serviceNum < 10 ? `0${serviceNum}` : `${serviceNum}`;
              const isHighlighted = selectedServiceId === service.id;

              return (
                <div
                  key={service.id}
                  id={service.id}
                  onMouseEnter={() => setSelectedServiceId(service.id)}
                  className={`scroll-mt-24 group relative rounded-3xl border p-7 transition-colors flex flex-col justify-between overflow-hidden ${
                    isHighlighted
                      ? 'bg-gradient-to-b from-[#111738] to-[#090D1F] border-[#447FE7]/60 shadow-[0_24px_64px_-20px_rgba(68,127,231,0.38)]'
                      : 'bg-gradient-to-b from-[#0D1229] to-[#080B19] border-white/10 hover:border-[#447FE7]/45'
                  }`}
                >
                  {/* Top Crisp Specular Highlight Line */}
                  <div
                    aria-hidden="true"
                    className={`absolute top-0 inset-x-8 h-[1px] bg-gradient-to-r from-transparent ${
                      isHighlighted
                        ? 'via-[#7DD3FC]/85'
                        : 'via-white/15 group-hover:via-[#447FE7]/65'
                    } to-transparent transition-colors`}
                  />

                  {/* Soft Corner Glow */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute -top-14 -right-14 w-40 h-40 rounded-full bg-gradient-to-br ${visual.glow} blur-2xl opacity-45 group-hover:opacity-85 transition-opacity`}
                  />

                  <div className="relative z-10">
                    <div className="flex items-center justify-between gap-3 mb-5">
                      <div
                        className={`w-12 h-12 rounded-2xl border ${visual.ringBg} ${visual.accentText} flex items-center justify-center shrink-0`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="text-xs font-medium text-[#8C98BD] text-right">
                        <span className="font-mono-tabular font-semibold text-[#7DD3FC]">
                          {formattedNum}
                        </span>{' '}
                        <span aria-hidden="true">·</span> <span>{service.category}</span>
                      </div>
                    </div>

                    <h3 className="font-display font-bold text-xl text-white tracking-tight mb-2.5">
                      {service.title}
                    </h3>
                    <p className="text-sm text-[#B9C2DF] leading-relaxed mb-5">
                      {service.description}
                    </p>

                    <div className="pt-4 border-t border-white/10">
                      <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7DD3FC]/90 mb-2.5">
                        Key Deliverables
                      </div>
                      <ul className="space-y-2 text-xs text-[#CBD5F0]">
                        {service.capabilities.map((cap) => (
                          <li key={cap} className="flex items-start gap-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#447FE7] shrink-0 mt-0.5" />
                            <span>{cap}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {service.benefits[0] && (
                      <div className="mt-4 pt-3 border-t border-white/[0.07] text-xs font-medium text-[#98BAFF]">
                        Outcome: {service.benefits[0]}
                      </div>
                    )}
                  </div>

                  <div className="relative z-10 mt-6 pt-4 border-t border-white/10 flex items-center justify-start">
                    <button
                      type="button"
                      onClick={() => onOpenCollab(service.title)}
                      className="btn-shimmer inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold text-white bg-gradient-to-r from-[#5F37D7] to-[#447FE7] hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Start Project</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. FUTURISTIC VERTICAL-AXIS ALTERNATING DELIVERY SHOWCASE (STATIC, ZERO ANIMATION) */}
      <section className="py-20 sm:py-28 bg-[#080B14] text-white border-y border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-3xl mx-auto text-center mb-16 sm:mb-20">
            <SectionKicker dark align="center" className="mb-4">
              How We Deliver
            </SectionKicker>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-[42px] leading-[1.12] text-white tracking-tight text-balance mb-4">
              Every engagement follows a disciplined engineering pattern for reliability and scale.
            </h2>
            <p className="text-base text-[#A3AAB8] leading-relaxed">
              Four structured stages take your organization from initial readiness audit to
              governed production AI without operational guesswork.
            </p>
          </div>

          {/* Alternating 2-Column Split Divided by Center Vertical Axis */}
          <div className="relative max-w-6xl mx-auto border-t border-white/10">
            <div
              aria-hidden="true"
              className="hidden lg:block pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-px bg-white/15"
            />

            {DELIVERY_PHASES.map((phase, index) => {
              const textLeft = index % 2 === 0;
              return (
                <div
                  key={phase.step}
                  className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-0 items-center py-12 lg:py-16 border-b border-white/10"
                >
                  {/* Copy Side */}
                  <div
                    className={`${
                      textLeft
                        ? 'lg:order-1 lg:pr-14'
                        : 'lg:order-2 lg:pl-14'
                    }`}
                  >
                    <p className="font-mono-tabular text-xs font-semibold uppercase tracking-[0.16em] text-[#7DD3FC] mb-3">
                      {phase.phaseLabel}
                    </p>
                    <h3 className="font-display font-bold text-2xl sm:text-3xl text-white tracking-tight mb-4">
                      {phase.title}
                    </h3>
                    <p className="text-base text-[#D0D7EA] leading-relaxed mb-4">
                      {phase.detail}
                    </p>
                    <p className="text-sm text-[#8F99B5] leading-relaxed">
                      {phase.example}
                    </p>
                  </div>

                  {/* Futuristic Generated 3D Graphic Side */}
                  <div
                    className={`${
                      textLeft
                        ? 'lg:order-2 lg:pl-14'
                        : 'lg:order-1 lg:pr-14'
                    }`}
                  >
                    <div className="aspect-[4/3] w-full max-w-[440px] mx-auto rounded-2xl overflow-hidden border border-white/10 bg-[#080B14] shadow-[0_24px_60px_-24px_rgba(68,127,231,0.3)]">
                      <SmartImage
                        src={phase.image}
                        alt={phase.alt}
                        fallbackTitle={phase.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Centered Continuous Loop Statement */}
          <div className="max-w-3xl mx-auto text-center py-16 sm:py-20">
            <p className="font-display font-medium text-xl sm:text-2xl text-white/90 leading-relaxed text-balance">
              MindLyft engineering teams operate in a continuous discover-architect-ship-govern
              cycle, using production feedback to sharpen accuracy and business velocity over time.
            </p>
          </div>

          {/* Architectural Differentiators Split */}
          <div className="max-w-5xl mx-auto pt-4 pb-16 border-b border-white/10">
            <h3 className="font-display font-bold text-2xl sm:text-3xl text-white text-center tracking-tight mb-10">
              Why MindLyft Delivery Is Different
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {DELIVERY_STANDARDS.map((item) => (
                <div
                  key={item.title}
                  className="group relative rounded-2xl border border-white/10 bg-[#0E1222] hover:bg-gradient-to-br hover:from-[#151B3A] hover:to-[#0B1024] hover:border-[#63A2FF]/60 hover:-translate-y-1.5 hover:shadow-[0_22px_48px_-16px_rgba(68,127,231,0.42)] transition-all duration-300 p-7 sm:p-8 overflow-hidden"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 inset-x-8 h-[1px] bg-gradient-to-r from-transparent via-[#7DD3FC]/0 group-hover:via-[#7DD3FC]/80 to-transparent transition-all duration-300"
                  />
                  <h4 className="font-display font-bold text-lg text-white group-hover:text-[#98BAFF] transition-colors mb-2.5">
                    {item.title}
                  </h4>
                  <p className="text-sm text-[#A9B4D0] group-hover:text-[#DCE4FF] transition-colors leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Proven in the Field Vertical AI Outcomes */}
          <div className="max-w-6xl mx-auto pt-16">
            <h3 className="font-display font-bold text-2xl sm:text-3xl text-white tracking-tight mb-8">
              Proven in the field—powering real-world AI
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {PROVEN_VERTICALS.map((item) => (
                <div
                  key={item.title}
                  className="group relative rounded-2xl border border-white/10 bg-[#0E1222] hover:bg-gradient-to-br hover:from-[#151B3A] hover:to-[#0B1024] hover:border-[#8D6BFF]/60 hover:-translate-y-1.5 hover:shadow-[0_22px_48px_-16px_rgba(95,55,215,0.45)] transition-all duration-300 p-6 sm:p-7 overflow-hidden"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 inset-x-6 h-[1px] bg-gradient-to-r from-transparent via-[#A78BFA]/0 group-hover:via-[#A78BFA]/85 to-transparent transition-all duration-300"
                  />
                  <div className="flex items-start gap-3 mb-3">
                    <span
                      aria-hidden="true"
                      className="mt-1.5 w-2.5 h-2.5 rounded-[2px] bg-[#8D6BFF] group-hover:bg-[#6EE7FF] group-hover:shadow-[0_0_10px_rgba(110,231,255,0.8)] transition-all shrink-0"
                    />
                    <h4 className="font-display font-bold text-lg text-white group-hover:text-[#C4B5FD] transition-colors leading-snug">
                      {item.title}
                    </h4>
                  </div>
                  <p className="text-sm text-[#A9B4D0] group-hover:text-[#DCE4FF] transition-colors leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. STATIC FUTURISTIC CALL TO ACTION */}
      <section className="py-20 sm:py-24 bg-[#050713] text-white border-t border-white/10">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <div className="relative rounded-3xl border border-[#447FE7]/30 bg-gradient-to-br from-[#101638] via-[#0A0E24] to-[#060916] p-8 sm:p-14 text-center shadow-[0_32px_90px_-24px_rgba(68,127,231,0.35)] overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(60% 60% at 50% 0%, rgba(95, 55, 215, 0.25) 0%, rgba(68, 127, 231, 0.08) 50%, transparent 80%)',
              }}
            />

            <div className="relative z-10 max-w-2xl mx-auto">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#5F37D7] to-[#447FE7] text-white flex items-center justify-center mx-auto mb-6 shadow-lg shadow-[#5F37D7]/35">
                <Rocket className="w-6 h-6" />
              </div>

              <h2 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-[42px] leading-tight text-white mb-4">
                Ready to Put AI to Work{' '}
                <span className="bg-gradient-to-r from-[#8D6BFF] via-[#447FE7] to-[#38BDF8] bg-clip-text text-transparent">
                  Inside Your Organization?
                </span>
              </h2>

              <p className="text-base sm:text-lg text-[#B5BED2] leading-relaxed mb-8">
                Connect with our engineering team in Pune to scope an AI strategy audit, custom
                agent workflow, or dedicated development squad.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => onOpenCollab('Engineering Service Consultation')}
                  className="btn-shimmer inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm sm:text-base font-semibold text-white bg-gradient-to-r from-[#5F37D7] to-[#447FE7] shadow-lg shadow-[#5F37D7]/30 hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Schedule a Consultation</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/products')}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm sm:text-base font-semibold text-white border border-white/20 bg-white/[0.06] hover:bg-white/14 transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Explore Product Suite</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

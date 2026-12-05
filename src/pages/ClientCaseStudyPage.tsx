import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Layers,
  Quote,
  TrendingUp,
} from 'lucide-react';
import { SectionKicker, SmartImage } from '../components/MotionPrimitives';
import { PORTFOLIO_CLIENTS } from '../data/mindlyftData';

interface ClientCaseStudyPageProps {
  slug: string;
  onNavigate: (path: string) => void;
  onOpenCollab: (topic?: string) => void;
}

export function ClientCaseStudyPage({
  slug,
  onNavigate,
  onOpenCollab,
}: ClientCaseStudyPageProps) {
  const client =
    PORTFOLIO_CLIENTS.find((c) => c.slug === slug) ?? PORTFOLIO_CLIENTS[0];
  const relatedClients = PORTFOLIO_CLIENTS.filter((c) => c.slug !== client.slug).slice(0, 3);

  return (
    <div className="bg-[#050713] text-white overflow-x-clip">
      {/* 1. CASE STUDY HERO (NO WHITE LOGO BOX) */}
      <section className="relative pt-28 pb-16 sm:pt-32 sm:pb-20 bg-[#050713] border-b border-white/10 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.4) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(64% 68% at 76% 42%, rgba(68, 127, 231, 0.24) 0%, rgba(95, 55, 215, 0.16) 46%, rgba(5, 7, 19, 0) 82%)',
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
          <button
            type="button"
            onClick={() => onNavigate('/portfolio#our-clients')}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#98BAFF] hover:text-white mb-7 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Portfolio &amp; Clients</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Title, Narrative & CTAs */}
            <div className="lg:col-span-6">
              <SectionKicker dark className="mb-4">
                Case Study {client.index} · {client.sector}
              </SectionKicker>

              <h1 className="font-display font-extrabold text-3xl sm:text-5xl lg:text-[3.25rem] leading-[1.06] tracking-tight text-white mb-4">
                {client.name}
              </h1>

              <p className="font-display font-bold text-lg sm:text-2xl text-[#98BAFF] leading-snug mb-4">
                {client.headline}
              </p>

              <p className="text-sm sm:text-base text-[#C4CDE6] leading-relaxed mb-5">
                {client.shortSummary}
              </p>

              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#8F9BB8] mb-8">
                <span className="font-medium text-white/85">{client.timeline}</span>
                <span aria-hidden="true">·</span>
                <span>{client.engagementType}</span>
              </div>

              <div className="flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onOpenCollab(`Similar Project: ${client.name}`)}
                  className="btn-shimmer inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-[#5F37D7] to-[#447FE7] shadow-[0_0_28px_-4px_rgba(95,55,215,0.75)] hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Build a Similar Solution</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/services')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm font-semibold text-white border border-white/20 bg-white/[0.06] hover:bg-white/12 transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Explore Capabilities
                </button>
              </div>
            </div>

            {/* Right Bespoke Futuristic Case Visual */}
            <div className="lg:col-span-6">
              <div className="group relative rounded-3xl overflow-hidden border border-[#63A2FF]/35 bg-[#080C20] aspect-[4/3] shadow-[0_28px_80px_-20px_rgba(68,127,231,0.42)]">
                <SmartImage
                  src={client.image}
                  alt={`${client.name} — ${client.headline}`}
                  fallbackTitle={client.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050713]/90 via-[#050713]/15 to-transparent"
                />
                <div className="absolute inset-x-5 bottom-4 flex items-center justify-between gap-4 text-xs text-white/90">
                  <span className="font-semibold text-[#C8D6F8]">{client.engagementType}</span>
                  <span className="font-mono-tabular font-bold text-[#6EE7FF]">
                    {client.impactMetric} · {client.impactLabel}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Quantified Hero KPI Banner */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-4">
            {client.outcomes.map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-white/12 bg-white/[0.03] hover:bg-white/[0.05] hover:border-[#447FE7]/45 transition-all px-6 py-5"
              >
                <div className="font-mono-tabular font-extrabold text-2xl sm:text-3xl text-[#6EE7FF] tracking-tight">
                  {item.metric}
                </div>
                <div className="font-display font-bold text-base text-white mt-1">
                  {item.label}
                </div>
                <p className="text-xs sm:text-sm text-[#9CA8C7] mt-1.5 leading-relaxed">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. THE CHALLENGE VS. ENGINEERED AI SOLUTION */}
      <section className="py-16 sm:py-24 bg-[#070914] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-16">
            {/* Challenge Breakdown */}
            <div className="lg:col-span-5 rounded-3xl border border-white/12 bg-[#0B1024] p-7 sm:p-9 flex flex-col justify-between">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#FBBF24] mb-3">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>The Challenge</span>
                </div>
                <h2 className="font-display font-bold text-2xl sm:text-[1.65rem] text-white mb-4">
                  Operational Bottlenecks Before AI
                </h2>
                <p className="text-sm sm:text-base text-[#BCC5DF] leading-relaxed mb-7">
                  {client.challenge}
                </p>

                <div className="space-y-3.5 pt-5 border-t border-white/10">
                  {client.challengePoints.map((point, idx) => (
                    <div key={point} className="flex items-start gap-3">
                      <span className="font-mono-tabular text-xs font-bold text-[#98BAFF] mt-0.5 shrink-0">
                        0{idx + 1}
                      </span>
                      <span className="text-sm text-[#D1D8EC] leading-relaxed">{point}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Engineered AI Solution & Modules */}
            <div className="lg:col-span-7 rounded-3xl border border-[#447FE7]/40 bg-gradient-to-br from-[#0F1638] to-[#080C20] p-7 sm:p-9 shadow-[0_24px_60px_-24px_rgba(68,127,231,0.38)] flex flex-col justify-between">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#6EE7FF] mb-3">
                  <Cpu className="w-4 h-4 shrink-0" />
                  <span>MindLyft AI Architecture</span>
                </div>
                <h2 className="font-display font-bold text-2xl sm:text-[1.65rem] text-white mb-4">
                  Engineered Production Solution
                </h2>
                <p className="text-sm sm:text-base text-[#D6DDF0] leading-relaxed mb-7">
                  {client.architectureSummary}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                  {client.solutionFeatures.map((feat) => (
                    <div
                      key={feat.title}
                      className="rounded-2xl border border-white/12 bg-white/[0.04] p-4 hover:border-[#6EE7FF]/45 transition-colors"
                    >
                      <div className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-[#6EE7FF] shrink-0 mt-0.5" />
                        <div>
                          <h3 className="font-display font-bold text-sm text-white">
                            {feat.title}
                          </h3>
                          <p className="text-xs text-[#AEB9D8] mt-1 leading-relaxed">
                            {feat.detail}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-white/12 flex flex-wrap items-center gap-2 text-xs text-[#7DD3FC]">
                <Layers className="w-4 h-4 shrink-0" />
                <span className="font-semibold text-white/90 mr-1">Deployed Stack:</span>
                <span>{client.stack.join(' · ')}</span>
              </div>
            </div>
          </div>

          {/* 3. BEFORE VS. AFTER TRANSFORMATION MATRIX */}
          <div className="mb-16 rounded-3xl border border-[#447FE7]/30 bg-gradient-to-r from-[#0B1024] via-[#10183A] to-[#0B1024] p-7 sm:p-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#7DD3FC] mb-2">
                  <TrendingUp className="w-4 h-4 shrink-0" />
                  <span>Before &amp; After Impact</span>
                </div>
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white tracking-tight">
                  Measurable Operational Shift for {client.name}
                </h2>
              </div>
              <span className="text-xs font-medium text-[#9BA7C7]">
                Verified production benchmarks
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {client.beforeAfter.map((row) => (
                <div
                  key={row.metric}
                  className="rounded-2xl border border-white/12 bg-[#060916]/85 p-5 sm:p-6 flex flex-col justify-between"
                >
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#98BAFF] mb-4">
                    {row.metric}
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3 text-sm pb-2.5 border-b border-white/10">
                      <span className="text-[#8E99B8]">Before</span>
                      <span className="font-mono-tabular font-medium text-[#C2CAE0]">
                        {row.before}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3 text-sm pt-0.5">
                      <span className="font-semibold text-[#6EE7FF]">With AI</span>
                      <span className="font-mono-tabular font-extrabold text-base sm:text-lg text-white">
                        {row.after}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 4. EXECUTION BLUEPRINT + CLIENT QUOTE */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 rounded-3xl border border-white/12 bg-[#0B1024] p-7 sm:p-9">
              <SectionKicker dark className="mb-3">
                Execution Blueprint
              </SectionKicker>
              <h2 className="font-display font-bold text-2xl text-white mb-6">
                How We Delivered in {client.timeline.split('·')[0].trim()}
              </h2>

              <div className="space-y-5">
                {client.executionSteps.map((step) => (
                  <div
                    key={step.step}
                    className="flex items-start gap-4 pb-5 border-b border-white/[0.08] last:border-b-0 last:pb-0"
                  >
                    <div className="font-mono-tabular text-xs font-bold text-[#6EE7FF] bg-[#447FE7]/15 border border-[#447FE7]/35 rounded-xl px-3 py-2 shrink-0">
                      {step.step}
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-base sm:text-lg text-white">
                        {step.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#A9B5D6] mt-1 leading-relaxed">
                        {step.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 rounded-3xl border border-[#5F37D7]/45 bg-gradient-to-br from-[#16124A] via-[#10163B] to-[#080C22] p-7 sm:p-9 flex flex-col justify-between shadow-[0_24px_60px_-24px_rgba(95,55,215,0.45)]">
              <div>
                <Quote className="w-8 h-8 text-[#7DD3FC]/75 mb-5" />
                <p className="text-base sm:text-lg text-white leading-relaxed font-medium mb-7">
                  &ldquo;{client.clientQuote.quote}&rdquo;
                </p>
              </div>

              <div>
                <div className="pt-5 border-t border-white/12 mb-6">
                  <div className="font-display font-bold text-base text-white">
                    {client.clientQuote.author}
                  </div>
                  <div className="text-xs text-[#98BAFF] mt-0.5">{client.clientQuote.role}</div>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenCollab(`Consult on ${client.sector} AI`)}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-sm font-semibold text-white border border-white/25 bg-white/[0.08] hover:bg-white/[0.15] transition-all whitespace-nowrap cursor-pointer"
                >
                  <span>Discuss a Similar Deployment</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. EXPLORE MORE CASE STUDIES */}
      <section className="py-16 bg-[#050713]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <SectionKicker dark className="mb-2">
                More Case Studies
              </SectionKicker>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
                Explore Other Client Deployments
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/portfolio#our-clients')}
              className="text-sm font-semibold text-[#7DD3FC] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              View All {PORTFOLIO_CLIENTS.length} Clients →
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedClients.map((other) => (
              <button
                key={other.slug}
                type="button"
                onClick={() => onNavigate(`/case-studies/${other.slug}`)}
                className="group text-left rounded-2xl border border-white/10 bg-[#0B1024] hover:border-[#447FE7]/55 hover:-translate-y-1 overflow-hidden transition-all cursor-pointer flex flex-col"
              >
                <div className="aspect-[16/9] w-full overflow-hidden bg-[#080B1A] relative">
                  <SmartImage
                    src={other.image}
                    alt={other.name}
                    fallbackTitle={other.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#0B1024] via-transparent to-transparent"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-xs font-medium text-[#7DD3FC] mb-1">
                      {other.index} · {other.sector}
                    </div>
                    <h3 className="font-display font-bold text-lg text-white mb-1.5">
                      {other.name}
                    </h3>
                    <p className="text-xs text-[#98A4C4] line-clamp-2">{other.headline}</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs font-semibold text-[#98BAFF] group-hover:text-white">
                    <span className="font-mono-tabular">
                      {other.impactMetric} · {other.impactLabel}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

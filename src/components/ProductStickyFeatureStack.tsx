import { ArrowRight, Check, CheckCircle2, GitBranch, Send, ShieldCheck, Sparkles, TrendingUp } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { SectionKicker } from './MotionPrimitives';
import type { ProductExperience, ProductFeatureCardItem } from '../data/productExperiences';

interface ProductStickyFeatureStackProps {
  experience: ProductExperience;
  onExplore: (feature: ProductFeatureCardItem) => void;
}

function FeatureVisualStage({ item }: { item: ProductFeatureCardItem }) {
  const { visualType, visualData } = item;

  return (
    <div className="relative rounded-2xl overflow-hidden min-h-[340px] sm:min-h-[380px] p-5 sm:p-7 flex flex-col justify-center bg-gradient-to-br from-[#2B155F] via-[#5F37D7] to-[#8B5CF6] shadow-inner">
      {/* Subtle architectural line grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />

      {/* Luminous corner accent glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-20 w-64 h-64 rounded-full bg-[#C4B5FD]/25 blur-3xl"
      />

      {/* 1. GUIDED INTAKE VISUAL */}
      {visualType === 'intake' && (
        <div className="relative z-10 w-full max-w-md mx-auto space-y-3">
          {/* Prompt Bubble */}
          <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-white/95 px-4 py-2.5 shadow-lg text-xs font-semibold text-[#0B0F26]">
            {visualData.headerLabel}
          </div>

          {/* Interactive Intake Card */}
          <div className="rounded-2xl bg-white/95 backdrop-blur-md p-4 shadow-xl border border-white">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#447FE7] mb-3">
              <Sparkles className="w-3.5 h-3.5 text-[#5F37D7]" />
              <span>{visualData.panelLabel ?? 'Smart Guided Intake'}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-3">
              {visualData.cards.slice(0, 2).map((card, i) => (
                <div
                  key={card.title}
                  className={`rounded-xl border p-3 ${
                    i === 0
                      ? 'border-[#447FE7]/40 bg-[#F4F8FF]'
                      : 'border-[#0B0F26]/10 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-display font-bold text-xs text-[#0B0F26] truncate">
                      {card.title}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#525B7A] leading-snug mb-1.5">
                    {card.subtitle}
                  </p>
                  {card.badge && (
                    <span className="font-mono-tabular text-[10px] font-semibold text-[#5F37D7]">
                      {card.badge}
                    </span>
                  )}
                </div>
              ))}
            </div>

            {/* Bottom Prompt Input Bar */}
            <div className="flex items-center justify-between gap-2 rounded-xl bg-[#F7F8FC] border border-[#0B0F26]/10 px-3 py-2">
              <span className="text-[11px] text-[#525B7A] truncate">
                {visualData.promptText}
              </span>
              <span className="w-7 h-7 rounded-lg bg-gradient-to-r from-[#5F37D7] to-[#447FE7] text-white flex items-center justify-center shrink-0">
                <Send className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 2. CENTRALISED TRACKER VISUAL */}
      {visualType === 'tracker' && (
        <div className="relative z-10 w-full max-w-md mx-auto">
          <div className="rounded-2xl bg-white p-4 sm:p-5 shadow-2xl border border-white">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-bold text-[#0B0F26]">
                {visualData.headerLabel}
              </span>
              <span className="font-mono-tabular text-[11px] font-semibold text-[#447FE7]">
                {visualData.statusLabel ?? 'Live Sync'}
              </span>
            </div>

            <div className="space-y-2 mb-3.5">
              {visualData.cards.slice(0, 3).map((card, i) => (
                <div
                  key={card.title}
                  className={`rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-3 ${
                    i === 0
                      ? 'border-[#447FE7] bg-[#F4F8FF]'
                      : 'border-[#0B0F26]/10 bg-[#FAFBFF]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-display font-bold text-xs text-[#0B0F26] truncate">
                      {card.title}
                    </div>
                    <div className="text-[11px] text-[#525B7A] truncate mt-0.5">
                      {card.subtitle}
                    </div>
                  </div>
                  {card.badge && (
                    <span className="font-mono-tabular text-[11px] font-semibold text-[#5F37D7] shrink-0">
                      {card.badge}
                    </span>
                  )}
                </div>
              ))}
            </div>

            {visualData.metrics && (
              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#0B0F26]/10">
                {visualData.metrics.slice(0, 3).map((m) => (
                  <div key={m.label}>
                    <div className="font-mono-tabular font-extrabold text-sm text-[#0B0F26]">
                      {m.value}
                    </div>
                    <div className="text-[10px] text-[#525B7A]">{m.label}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {visualData.actionLabel && (
            <div className="mt-3 flex justify-end">
              <div className="inline-flex items-center gap-2 rounded-xl bg-[#0B0F26] text-white px-4 py-2 text-xs font-semibold shadow-xl border border-white/20">
                <span>{visualData.actionLabel}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#7DD3FC]" />
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. GUARDRAILS & VERIFICATION VISUAL */}
      {visualType === 'guardrails' && (
        <div className="relative z-10 w-full max-w-md mx-auto space-y-3">
          <div className="rounded-2xl bg-white p-4 shadow-xl border border-white">
            <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-[#0B0F26]/10">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#447FE7]" />
                <span className="font-display font-bold text-xs text-[#0B0F26]">
                  {visualData.headerLabel}
                </span>
              </div>
              <span className="font-mono-tabular text-[10px] font-semibold text-[#5F37D7]">
                {visualData.statusLabel ?? 'Policy Active'}
              </span>
            </div>

            <div className="space-y-2">
              {visualData.cards.slice(0, 3).map((row) => (
                <div
                  key={row.title}
                  className="flex items-center justify-between gap-3 rounded-lg bg-[#F7F8FC] px-3 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-[#0B0F26] truncate">{row.title}</div>
                    <div className="text-[11px] text-[#525B7A] truncate">{row.subtitle}</div>
                  </div>
                  {row.badge && (
                    <span className="font-mono-tabular text-[11px] font-bold text-[#1D4ED8] shrink-0">
                      {row.badge}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {visualData.flowSteps && (
            <div className="rounded-2xl bg-white/95 backdrop-blur-md p-3.5 shadow-xl border border-white">
              <div className="text-[11px] font-bold text-[#0B0F26] mb-2">
                {visualData.processLabel ?? '3-Stage Verification Check'}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {visualData.flowSteps.slice(0, 3).map((step) => (
                  <div
                    key={step.role}
                    className="rounded-xl bg-[#F4F8FF] border border-[#447FE7]/25 p-2.5 text-center"
                  >
                    <div className="w-5 h-5 rounded-full bg-[#447FE7] text-white flex items-center justify-center mx-auto mb-1.5">
                      <Check className="w-3 h-3" />
                    </div>
                    <div className="font-display font-bold text-[11px] text-[#0B0F26]">
                      {step.role}
                    </div>
                    <div className="text-[10px] text-[#525B7A] truncate mt-0.5">
                      {step.owner}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. INTELLIGENT ROUTING GRAPH VISUAL */}
      {visualType === 'routing' && (
        <div className="relative z-10 w-full max-w-md mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
            {/* Trigger Node */}
            <div className="sm:col-span-5 rounded-2xl bg-[#0B0F26] text-white p-4 shadow-xl border border-white/20">
              <div className="flex items-center gap-2 text-[11px] font-semibold text-[#7DD3FC] mb-1.5">
                <GitBranch className="w-3.5 h-3.5" />
                <span>{visualData.triggerLabel ?? 'Trigger Rule'}</span>
              </div>
              <div className="font-display font-bold text-sm text-white mb-1">
                {visualData.headerLabel}
              </div>
              <p className="text-[11px] text-[#B9C2DF] leading-snug">
                {visualData.promptText}
              </p>
            </div>

            {/* Branching Targets */}
            <div className="sm:col-span-7 space-y-2.5">
              {(visualData.flowSteps ?? []).slice(0, 3).map((step) => (
                <div
                  key={step.role}
                  className="rounded-xl bg-white px-3.5 py-2.5 shadow-lg border border-white flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="font-display font-bold text-xs text-[#0B0F26] truncate">
                      {step.role} · {step.owner}
                    </div>
                    <div className="text-[10px] text-[#525B7A] truncate mt-0.5">
                      {step.rule}
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono-tabular text-[10px] font-bold text-[#447FE7] shrink-0">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>{step.status}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 5. BUILT-IN ANALYTICS VISUAL */}
      {visualType === 'analytics' && (
        <div className="relative z-10 w-full max-w-md mx-auto">
          {visualData.actionLabel && (
            <div className="flex justify-end mb-2.5">
              <div className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B0F26] text-white px-3.5 py-1.5 text-[11px] font-semibold shadow-lg border border-white/20">
                <TrendingUp className="w-3.5 h-3.5 text-[#7DD3FC]" />
                <span>{visualData.actionLabel}</span>
              </div>
            </div>
          )}

          <div className="rounded-2xl bg-white p-4 sm:p-5 shadow-2xl border border-white">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="font-display font-bold text-xs text-[#0B0F26]">
                {visualData.headerLabel}
              </span>
              <span className="font-mono-tabular text-[11px] font-semibold text-[#5F37D7]">
                {visualData.statusLabel ?? 'Live Telemetry'}
              </span>
            </div>

            {visualData.showTrendChart !== false && (
              <div className="rounded-xl bg-[#F7F8FC] border border-[#0B0F26]/8 p-3 mb-3">
                <svg viewBox="0 0 280 76" className="w-full h-16" aria-hidden="true">
                  <defs>
                    <linearGradient id="ml-bar-grad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#5F37D7" />
                      <stop offset="100%" stopColor="#447FE7" />
                    </linearGradient>
                  </defs>
                  {[30, 44, 38, 56, 48, 66, 62, 72].map((h, i) => (
                    <rect
                      key={i}
                      x={10 + i * 34}
                      y={72 - h}
                      width="18"
                      height={h}
                      rx="4"
                      fill="url(#ml-bar-grad)"
                      opacity={0.45 + i * 0.07}
                    />
                  ))}
                  <path
                    d="M19 46 L53 32 L87 38 L121 20 L155 26 L189 12 L223 16 L257 6"
                    fill="none"
                    stroke="#0B0F26"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            )}

            {visualData.metrics && (
              <div className="grid grid-cols-2 gap-2.5 mb-3">
                {visualData.metrics.slice(0, 2).map((m) => (
                  <div
                    key={m.label}
                    className="rounded-xl bg-[#F4F8FF] border border-[#447FE7]/20 px-3 py-2"
                  >
                    <div className="font-mono-tabular font-extrabold text-base text-[#0B0F26]">
                      {m.value}
                    </div>
                    <div className="text-[11px] text-[#525B7A]">{m.label}</div>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-1.5">
              {visualData.cards.slice(0, 2).map((c) => (
                <div
                  key={c.title}
                  className="flex items-center justify-between gap-2 text-xs px-2.5 py-1.5 rounded-lg bg-[#FAFBFF] border border-[#0B0F26]/8"
                >
                  <div className="min-w-0">
                    <span className="font-semibold text-[#0B0F26]">{c.title}</span>
                    <span className="text-[#525B7A] ml-1.5 text-[11px]">· {c.subtitle}</span>
                  </div>
                  {c.badge && (
                    <span className="font-mono-tabular text-[11px] font-bold text-[#447FE7] shrink-0">
                      {c.badge}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function ProductStickyFeatureStack({
  experience,
  onExplore,
}: ProductStickyFeatureStackProps) {
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="product-features"
      className="scroll-mt-20 py-16 sm:py-24 bg-[#F7F8FC] text-[#0B0F26] border-y border-[#0B0F26]/8"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-12 sm:mb-14">
          <SectionKicker className="mb-3">
            {experience.slug === 'emellos'
              ? 'Email Campaign Features'
              : experience.slug === 'crms'
                ? 'Education CRM Features'
                : experience.slug === 'erp'
                  ? 'Institute ERP Features'
                    : experience.slug === 'department-monitoring-system'
                      ? 'Department Monitoring Features'
                : 'Application Features'}
          </SectionKicker>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#0B0F26] tracking-tight mb-3">
            {experience.slug === 'emellos'
              ? 'Create, Send, and Measure Campaigns'
              : experience.slug === 'crms'
                ? 'Capture, Assign, and Follow Up'
                : experience.slug === 'erp'
                  ? 'Manage Students, Fees, Courses, and Attendance'
                    : experience.slug === 'department-monitoring-system'
                      ? 'Track Departments, Tasks, and Performance'
              : `Built For How Teams Operate in ${experience.displayTitle}`}
          </h2>
          <p className="text-sm sm:text-base text-[#525B7A] leading-relaxed">
            {experience.slug === 'emellos'
              ? 'Explore the tools for designing newsletters, managing subscribers, delivering campaigns, and reviewing results.'
              : experience.slug === 'crms'
                ? 'Explore the admissions tools for capturing enquiries, assigning leads, following up, and reaching prospective students.'
                : experience.slug === 'erp'
                  ? 'Explore institute workflows for student management, fees, courses, batches, attendance, and Super Admin.'
                    : experience.slug === 'department-monitoring-system'
                      ? 'Explore the shared dashboard, task and project tracking, team KPIs, reports, alerts, and role-based access.'
              : `Explore the core capabilities inside ${experience.displayTitle} designed to eliminate manual chasing and keep every team aligned.`}
          </p>
        </div>

        {/* Sticky Stacking Cards Deck */}
        <div className="relative space-y-8 lg:space-y-10 pb-8">
          {experience.featureStack.map((item, idx) => {
            const textOnLeft = idx % 2 === 0;
            const stickyTopPx = 92 + idx * 14;

            return (
              <article
                key={item.id}
                style={prefersReduced ? undefined : { top: `${stickyTopPx}px`, zIndex: 10 + idx }}
                className={`${
                  prefersReduced ? 'relative' : 'lg:sticky'
                } rounded-3xl bg-white border border-[#0B0F26]/10 p-6 sm:p-8 lg:p-10 shadow-[0_-16px_42px_-18px_rgba(11,15,38,0.16),0_24px_54px_-18px_rgba(11,15,38,0.12)] transition-shadow`}
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                  {/* Editorial Copy Column */}
                  <div
                    className={`lg:col-span-6 ${
                      textOnLeft ? 'lg:order-1' : 'lg:order-2'
                    } sm:px-2`}
                  >
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#5F37D7] mb-3">
                      <span className="font-mono-tabular">0{idx + 1}</span>
                      <span aria-hidden="true">·</span>
                      <span>{experience.displayTitle} Feature</span>
                    </div>

                    <h3 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-[34px] leading-[1.14] tracking-tight text-[#0B0F26] mb-4">
                      {item.title}
                    </h3>

                    <p className="text-sm sm:text-base text-[#4B5572] leading-relaxed mb-7 max-w-xl">
                      {item.description}
                    </p>

                    <button
                      type="button"
                      onClick={() => onExplore(item)}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#5F37D7] to-[#447FE7] hover:brightness-110 transition-all shadow-sm whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>{item.ctaLabel}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Interactive UI Preview Stage */}
                  <div
                    className={`lg:col-span-6 ${
                      textOnLeft ? 'lg:order-2' : 'lg:order-1'
                    }`}
                  >
                    <FeatureVisualStage item={item} />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

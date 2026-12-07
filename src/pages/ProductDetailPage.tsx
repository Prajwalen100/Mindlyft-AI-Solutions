import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Lock,
  Minus,
  Pause,
  Play,
  Plus,
  Server,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { SectionKicker } from '../components/MotionPrimitives';
import { ProductStickyFeatureStack } from '../components/ProductStickyFeatureStack';
import { WorkflowControlStage } from '../components/WorkflowControlStage';
import { PRODUCT_EXPERIENCES } from '../data/productExperiences';
import { PRODUCTS } from '../data/mindlyftData';

interface ProductDetailPageProps {
  slug: string;
  onNavigate: (path: string) => void;
  onOpenCollab: (topic?: string) => void;
}

export function ProductDetailPage({
  slug,
  onNavigate,
  onOpenCollab,
}: ProductDetailPageProps) {
  const prefersReduced = useReducedMotion();
  const product = PRODUCTS.find((p) => p.slug === slug) || PRODUCTS[0];
  const experience = PRODUCT_EXPERIENCES[product.slug] ?? PRODUCT_EXPERIENCES.emellos;
  const isEmellos = experience.slug === 'emellos';
  const isCrms = experience.slug === 'crms';
  const isErp = experience.slug === 'erp';
  const isDepartmentMonitoring = experience.slug === 'department-monitoring-system';
  const otherProducts = PRODUCTS.filter((p) => p.slug !== product.slug);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoPlaying, setVideoPlaying] = useState<boolean>(!prefersReduced);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('annual');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // 10-Day Premium Trial / 15-Min Demo Request Form State
  const [fullName, setFullName] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [company, setCompany] = useState('');
  const [teamSize, setTeamSize] = useState('11–50');
  const [formError, setFormError] = useState('');
  const [trialSubmitted, setTrialSubmitted] = useState(false);

  // Reset interactive states when navigating between products
  useEffect(() => {
    setOpenFaqIdx(0);
    setTrialSubmitted(false);
    setFormError('');
  }, [product.slug]);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (prefersReduced) {
      vid.pause();
      setVideoPlaying(false);
    } else {
      vid.play().then(() => setVideoPlaying(true)).catch(() => setVideoPlaying(false));
    }
  }, [prefersReduced, product.slug]);

  const toggleVideoPlayback = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().then(() => setVideoPlaying(true)).catch(() => {});
    } else {
      vid.pause();
      setVideoPlaying(false);
    }
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
    }
  };

  const handleTrialSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!fullName.trim() || !workEmail.trim() || !company.trim()) {
      setFormError('Please fill in your full name, work email, and organization.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(workEmail.trim())) {
      setFormError('Please enter a valid work email address.');
      return;
    }
    setTrialSubmitted(true);
  };

  return (
    <div className="bg-[#03040D] text-white overflow-x-clip">
      {/* 1. FUTURISTIC DARK HERO: PRODUCT INFO LEFT + PLAYING PRODUCT VIDEO RIGHT */}
      <section className="relative pt-28 pb-16 sm:pt-32 sm:pb-20 bg-[#03040D] text-white border-b border-white/10 overflow-hidden">
        {/* Ambient Violet & Cobalt Radial Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(64% 68% at 72% 45%, rgba(139, 92, 246, 0.2) 0%, rgba(95, 55, 215, 0.14) 48%, rgba(3, 4, 13, 0) 80%)',
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
          <button
            type="button"
            onClick={() => onNavigate('/products')}
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#C4B5FD] hover:text-white mb-7 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Products</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Side: Product Summary, KPI Strip & Trial CTA */}
            <div className="lg:col-span-6">
              <SectionKicker dark className="mb-4">
                {product.category}
              </SectionKicker>

              <h1 className="font-display font-extrabold text-[clamp(2.4rem,4.5vw,3.75rem)] leading-[1.06] tracking-[-0.03em] text-white mb-4">
                {experience.displayTitle}
              </h1>

              <p className="text-base sm:text-lg font-medium text-[#D6DDF0] leading-relaxed mb-3">
                {experience.tagline}
              </p>

              <p className="text-sm sm:text-base text-[#98A4C4] leading-relaxed mb-7">
                {product.longDescription}
              </p>

              {/* Compact Metrics Strip */}
              <div className="grid grid-cols-3 gap-3 py-4 px-4 rounded-2xl bg-white/[0.04] border border-white/10 mb-8">
                <div>
                  <div className="font-mono-tabular font-bold text-sm sm:text-base text-[#C4B5FD]">
                    10 Days Free
                  </div>
                  <div className="text-[11px] sm:text-xs text-[#8E9AB8] mt-0.5">Premium Trial</div>
                </div>
                <div className="border-l border-white/10 pl-3">
                  <div className="font-mono-tabular font-bold text-sm sm:text-base text-white">
                    {experience.setupTime}
                  </div>
                  <div className="text-[11px] sm:text-xs text-[#8E9AB8] mt-0.5">
                    {isEmellos
                      ? 'Campaign Setup'
                      : isCrms || isErp
                        ? 'Setup Support'
                        : isDepartmentMonitoring
                          ? 'Setup Support'
                        : 'Guided Setup'}
                  </div>
                </div>
                <div className="border-l border-white/10 pl-3">
                  <div className="font-mono-tabular font-bold text-sm sm:text-base text-[#C4B5FD]">
                    {experience.trialSeats}
                  </div>
                  <div className="text-[11px] sm:text-xs text-[#8E9AB8] mt-0.5">
                    {isEmellos
                      ? 'Audience Tools'
                      : isCrms
                        ? 'Lead Capture'
                        : isErp
                          ? 'Institute Scope'
                          : isDepartmentMonitoring
                            ? 'Department Scope'
                          : 'Trial Access'}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => scrollToSection('trial-activation')}
                  className="btn-shimmer inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-[#5F37D7] to-[#447FE7] shadow-[0_0_28px_-4px_rgba(95,55,215,0.85)] hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Start 10-Day Free Trial</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('product-features')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full text-sm font-semibold text-white bg-white/[0.06] border border-white/20 hover:border-white/50 hover:bg-white/12 transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Explore Features</span>
                </button>
              </div>
            </div>

            {/* Right Side: Live Walkthrough Video Player */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl overflow-hidden bg-[#06091A] border border-[#8B5CF6]/40 shadow-[0_28px_80px_-18px_rgba(95,55,215,0.4)]">
                <div className="relative aspect-video bg-[#040718]">
                  <video
                    ref={videoRef}
                    src={experience.videoSrc}
                    autoPlay={!prefersReduced}
                    muted
                    loop={!isEmellos && !isCrms && !isErp && !isDepartmentMonitoring}
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-cover object-center"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#040718]/92 to-transparent"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-4 flex items-center justify-between gap-3">
                    <div className="text-xs font-medium text-white/90 truncate">
                      {experience.videoCaption}
                    </div>
                    <button
                      type="button"
                      onClick={toggleVideoPlayback}
                      aria-label={videoPlaying ? 'Pause walkthrough video' : 'Play walkthrough video'}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {videoPlaying ? (
                        <>
                          <Pause className="w-3.5 h-3.5" />
                          <span>Pause</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5" />
                          <span>Play</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. A DAY IN THE LIFE: WITHOUT VS WITH [PRODUCT] (LIGHT CONTRAST BAND) */}
      <section className="py-16 sm:py-20 bg-white text-[#0B0F26]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <SectionKicker align="center" className="mb-3">
              {isEmellos
                ? 'Campaign Workflow'
                : isCrms
                  ? 'Admissions Workflow'
                  : isErp
                    ? 'Institute Operations'
                    : isDepartmentMonitoring
                      ? 'Department Operations'
                    : 'Workflow Transformation'}
            </SectionKicker>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#0B0F26] tracking-tight mb-3">
              {isEmellos
                ? 'From Newsletter Draft to Campaign Insights'
                : isCrms
                  ? 'From Enquiry to Admission with CRM'
                  : isErp
                    ? 'One System for Life After Admission'
                    : isDepartmentMonitoring
                      ? 'One View Across Your Departments'
                    : `A Day in the Life: Without vs. With ${experience.displayTitle}`}
            </h2>
            <p className="text-sm sm:text-base text-[#525B7A]">
              {isEmellos
                ? 'Compare manual newsletter tasks with one connected flow for editing, sending, and measuring email campaigns.'
                : isCrms
                  ? 'See how one admissions CRM connects lead capture, counsellor assignment, follow-ups, and outreach.'
                  : isErp
                    ? 'Manage student and academic work alongside fee collection, invoices, and attendance in one institute system.'
                    : isDepartmentMonitoring
                      ? 'Track department dashboards, tasks, projects, KPIs, reports, and alerts from one shared workspace.'
                    : 'See how daily team coordination changes when scattered spreadsheets give way to one connected platform.'}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Without Column */}
            <div className="rounded-2xl border border-rose-200 bg-rose-50/45 p-6 sm:p-7">
              <div className="flex items-center justify-between pb-4 mb-5 border-b border-rose-200/80">
                <div>
                  <h3 className="font-display font-bold text-lg text-rose-950">
                    Without {experience.displayTitle}
                  </h3>
                  <p className="text-xs text-rose-700/85 mt-0.5">
                    {isEmellos
                      ? 'Manual Design · Scattered Lists · Unclear Results'
                      : isCrms
                        ? 'Scattered Enquiries · Manual Assignment · Missed Follow-Ups'
                        : isErp
                          ? 'Scattered Records · Manual Fee Tracking · Attendance Sheets'
                          : isDepartmentMonitoring
                            ? 'Siloed Updates · Disconnected Tasks · Separate Reports'
                          : 'Spreadsheets · Ad-hoc Chat · Manual Chasing'}
                  </p>
                </div>
                <span className="text-xs font-mono-tabular font-semibold text-rose-700">
                  {isEmellos ? 'Manual Process' : 'Daily Friction'}
                </span>
              </div>

              <div className="space-y-4">
                {experience.withoutItems.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-xl bg-white border border-rose-200/75 p-4 flex items-start justify-between gap-4"
                  >
                    <div>
                      <h4 className="font-display font-bold text-sm text-[#0B0F26] mb-1">
                        {item.title}
                      </h4>
                      <p className="text-xs text-[#525B7A] leading-relaxed">{item.detail}</p>
                    </div>
                    <span className="font-mono-tabular text-xs font-bold text-rose-600 shrink-0">
                      {item.timeCost}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* With Column */}
            <div className="rounded-2xl border border-[#447FE7]/35 bg-[#F7F9FF] p-6 sm:p-7">
              <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#447FE7]/20">
                <div>
                  <h3 className="font-display font-bold text-lg text-[#0B0F26]">
                    With {experience.displayTitle}
                  </h3>
                  <p className="text-xs text-[#447FE7] mt-0.5 font-medium">
                    {isEmellos
                      ? 'Visual Editor · Subscriber Lists · Campaign Analytics'
                      : isCrms
                        ? 'Multi-Channel Capture · Smart Assignment · Tracked Follow-Ups'
                        : isErp
                          ? 'Student Records · Fees & Invoices · Courses & Attendance'
                          : isDepartmentMonitoring
                            ? 'Shared Dashboard · Task Tracking · Team KPIs'
                          : 'One Console · Automated Sync · Live Clarity'}
                  </p>
                </div>
                <span className="text-xs font-mono-tabular font-semibold text-[#5F37D7]">
                  {isEmellos ? 'Campaign Flow' : 'Automated Flow'}
                </span>
              </div>

              <div className="space-y-4">
                {experience.withItems.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-xl bg-white border border-[#447FE7]/25 p-4 flex items-start justify-between gap-4 shadow-xs"
                  >
                    <div>
                      <h4 className="font-display font-bold text-sm text-[#0B0F26] mb-1">
                        {item.title}
                      </h4>
                      <p className="text-xs text-[#525B7A] leading-relaxed">{item.detail}</p>
                    </div>
                    <span className="font-mono-tabular text-xs font-bold text-[#447FE7] shrink-0">
                      {item.timeCost}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#F7F8FC] border border-[#0B0F26]/10 px-5 py-2.5 text-xs sm:text-sm font-medium text-[#0B0F26]">
              <Sparkles className="w-4 h-4 text-[#5F37D7] shrink-0" />
              <span>{experience.timeSavedNote}</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. STICKY-STACKING APPLICATION FEATURES DECK */}
      <ProductStickyFeatureStack
        experience={experience}
        onExplore={() => scrollToSection('trial-activation')}
      />

      {/* 4. CONTINUOUS LOOPING WORKFLOW CONTROL STAGE (DARK FUTURISTIC) */}
      <WorkflowControlStage experience={experience} />

      {/* 5. COMPARISON TABLE + TRANSPARENT PLANS & 10-DAY FREE TRIAL (DARK FUTURISTIC) */}
      <section className="py-16 sm:py-20 bg-[#050714] text-white border-t border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-20">
          {/* Spreadsheets / Legacy vs MindLyft Product Comparison Table */}
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white mb-2">
                {isEmellos
                  ? 'EMELLOS vs. Manual Email Campaign Tools'
                  : isCrms
                    ? 'CRM vs. Manual Admission Lead Tracking'
                    : isErp
                      ? 'ERP vs. Disconnected Institute Tools'
                      : isDepartmentMonitoring
                        ? 'Department Monitoring vs. Disconnected Tools'
                      : `${experience.displayTitle} vs. Spreadsheets & Generic Tools`}
              </h2>
              <p className="text-sm text-[#A3AAB8]">
                {isEmellos
                  ? 'Create, send, and measure newsletters without stitching together separate campaign tools.'
                  : isCrms
                    ? 'Capture and follow up on prospective students from one CRM instead of coordinating separate lead sources and communication channels.'
                    : isErp
                      ? 'Bring student administration, fees, courses, and attendance into one institute system.'
                      : isDepartmentMonitoring
                        ? 'Bring department dashboards, task and project tracking, performance KPIs, reports, and alerts into one workspace.'
                      : 'Built specifically for structured workflows without formula headaches.'}
              </p>
            </div>

            <div className="rounded-2xl border border-white/12 bg-[#0B1024] overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 bg-white/[0.03] text-xs uppercase tracking-wider text-[#98A4C4]">
                    <th className="py-3.5 px-5 font-semibold">Capability</th>
                    <th className="py-3.5 px-5 font-semibold text-center">
                      {isEmellos || isCrms || isErp || isDepartmentMonitoring
                        ? 'Manual Tools'
                        : 'Spreadsheets'}
                    </th>
                    <th className="py-3.5 px-5 font-semibold text-center text-[#7DD3FC]">
                      {experience.displayTitle}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.08] text-sm">
                  {experience.comparisonRows.map((row) => (
                    <tr key={row.feature} className="hover:bg-white/[0.02]">
                      <td className="py-3.5 px-5 font-medium text-white">{row.feature}</td>
                      <td className="py-3.5 px-5 text-center">
                        {typeof row.legacy === 'boolean' ? (
                          row.legacy ? (
                            <Check className="w-4 h-4 text-emerald-400 mx-auto" />
                          ) : (
                            <X className="w-4 h-4 text-rose-400 mx-auto" />
                          )
                        ) : (
                          <span className="text-xs text-[#8E9AB8]">{row.legacy}</span>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-center">
                        {typeof row.mindlyft === 'boolean' ? (
                          row.mindlyft ? (
                            <Check className="w-4 h-4 text-[#38BDF8] mx-auto" />
                          ) : (
                            <X className="w-4 h-4 text-rose-400 mx-auto" />
                          )
                        ) : (
                          <span className="text-xs font-semibold text-[#7DD3FC]">
                            {row.mindlyft}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Transparent Pricing Plans with 10-Day Free Trial Highlight */}
          <div>
            <div className="text-center max-w-2xl mx-auto mb-10">
              <SectionKicker dark align="center" className="mb-3">
                Transparent Plans
              </SectionKicker>
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white mb-3">
                Start With a 10-Day Free Premium Trial
              </h2>
              <p className="text-sm sm:text-base text-[#A3AAB8] mb-6">
                Zero setup fees. Full access for 10 days before selecting a scaling plan.
              </p>

              {/* Billing Toggle */}
              <div className="inline-flex items-center p-1 rounded-full bg-white/[0.05] border border-white/12">
                <button
                  type="button"
                  onClick={() => setBillingCycle('monthly')}
                  className={`px-5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    billingCycle === 'monthly'
                      ? 'bg-white text-[#0B0F26]'
                      : 'text-[#A3AAB8] hover:text-white'
                  }`}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle('annual')}
                  className={`px-5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    billingCycle === 'annual'
                      ? 'bg-gradient-to-r from-[#5F37D7] to-[#447FE7] text-white'
                      : 'text-[#A3AAB8] hover:text-white'
                  }`}
                >
                  Annual · Save 25%
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
              {/* Tier 1: 10-Day Premium Trial */}
              <div className="rounded-2xl border border-white/12 bg-[#0B1024] p-7 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#7DD3FC] mb-2">
                    10-Day Free Trial
                  </div>
                  <div className="font-display font-extrabold text-3xl text-white mb-1">
                    {billingCycle === 'monthly'
                      ? experience.pricing.starterPriceMonthly
                      : experience.pricing.starterPriceAnnual}{' '}
                    <span className="text-xs font-normal text-[#98A4C4]">/ 10 days</span>
                  </div>
                  <p className="text-xs text-[#98A4C4] mb-6">
                    Test the complete workspace with zero commitment.
                  </p>
                  <ul className="space-y-3 text-sm text-[#CBD5E1] mb-8">
                    {experience.pricing.starterFeatures.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-[#38BDF8] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => scrollToSection('trial-activation')}
                  className="w-full py-3 rounded-xl text-sm font-semibold bg-white/10 border border-white/15 text-white hover:bg-white/18 transition-colors cursor-pointer"
                >
                  Start 10-Day Trial
                </button>
              </div>

              {/* Tier 2: Growth Plan (Highlighted) */}
              <div className="rounded-2xl border-2 border-[#447FE7] bg-gradient-to-b from-[#13193A] to-[#0B1024] p-7 flex flex-col justify-between shadow-[0_24px_70px_-18px_rgba(68,127,231,0.45)]">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#C4B5FD]">
                      Growth Plan
                    </span>
                    <span className="text-[11px] font-semibold text-[#7DD3FC]">Most Popular</span>
                  </div>
                  <div className="font-display font-extrabold text-3xl text-white mb-1">
                    {billingCycle === 'monthly'
                      ? experience.pricing.growthPriceMonthly
                      : experience.pricing.growthPriceAnnual}{' '}
                    <span className="text-xs font-normal text-[#98A4C4]">/ user / month</span>
                  </div>
                  <p className="text-xs text-[#B9C2DF] mb-6">
                    {isEmellos
                      ? 'For teams growing their email campaigns and subscriber audiences.'
                      : isCrms
                        ? 'For admissions teams managing more leads and follow-ups.'
                        : isErp
                          ? 'For institutes managing growing student and academic operations.'
                          : isDepartmentMonitoring
                            ? 'For organizations coordinating performance across departments.'
                          : 'Built for growing teams scaling operations & reporting.'}
                  </p>
                  <ul className="space-y-3 text-sm text-white mb-8">
                    {experience.pricing.growthFeatures.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-[#7DD3FC] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => scrollToSection('trial-activation')}
                  className="w-full btn-shimmer py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#5F37D7] to-[#447FE7] hover:brightness-110 transition-all cursor-pointer"
                >
                  Try Free for 10 Days
                </button>
              </div>

              {/* Tier 3: Enterprise */}
              <div className="rounded-2xl border border-white/12 bg-[#0B1024] p-7 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#C4B5FD] mb-2">
                    Enterprise Suite
                  </div>
                  <div className="font-display font-extrabold text-2xl sm:text-3xl text-white mb-1">
                    {experience.pricing.enterpriseLabel}
                  </div>
                  <p className="text-xs text-[#98A4C4] mb-6">
                    {isEmellos
                      ? 'Talk with our team about your campaign and subscriber needs.'
                      : isCrms
                        ? 'Talk with our team about your admissions workflow and lead volume.'
                        : isErp
                          ? 'Talk with our team about your institute administration needs.'
                          : isDepartmentMonitoring
                            ? 'Talk with our team about department structure and monitoring needs.'
                          : 'Tailored VPC deployment, custom connectors & SLA.'}
                  </p>
                  <ul className="space-y-3 text-sm text-[#CBD5E1] mb-8">
                    {experience.pricing.enterpriseFeatures.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-[#8B5CF6] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenCollab(`Enterprise Plan: ${experience.displayTitle}`)}
                  className="w-full py-3 rounded-xl text-sm font-semibold bg-white text-[#0B0F26] hover:bg-[#E2E8F0] transition-colors cursor-pointer"
                >
                  Contact Sales Engineering
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. ENTERPRISE-GRADE SECURITY + PRODUCT FAQ + BOOK 15-MIN DEMO / 10-DAY TRIAL (LIGHT BAND) */}
      <section className="py-16 sm:py-20 bg-white text-[#0B0F26] border-b border-[#0B0F26]/8">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-20">
          {/* Enterprise-Grade Security 3 Pillars */}
          <div>
            <div className="text-center max-w-xl mx-auto mb-10">
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0B0F26] mb-2">
                Enterprise-Grade Security
              </h2>
              <p className="text-sm text-[#525B7A]">
                Engineered with encrypted transport, strict access control, and resilient cloud
                backups.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  icon: Lock,
                  title: 'End-to-End TLS Encryption',
                  detail: 'All workspace data and file transfers are encrypted in transit and at rest.',
                },
                {
                  icon: ShieldCheck,
                  title: 'Granular Role Permissions',
                  detail: 'Departmental access controls ensure sensitive data stays strictly scoped.',
                },
                {
                  icon: Server,
                  title: 'Automated Daily Backups',
                  detail: 'Continuous snapshot redundancy keeps your business records recoverable.',
                },
              ].map((sec) => {
                const Icon = sec.icon;
                return (
                  <div
                    key={sec.title}
                    className="rounded-2xl border border-[#0B0F26]/10 bg-[#F7F8FC] p-6"
                  >
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#5F37D7] to-[#447FE7] text-white flex items-center justify-center mb-4">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-display font-bold text-base text-[#0B0F26] mb-1.5">
                      {sec.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#525B7A] leading-relaxed">
                      {sec.detail}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Product-Specific FAQ Accordion */}
          <div className="max-w-3xl mx-auto">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0B0F26] text-center mb-8">
              Frequently Asked Questions
            </h2>
            <div className="divide-y divide-[#0B0F26]/10 border-y border-[#0B0F26]/10">
              {experience.faqs.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={faq.q} className="py-5">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                    >
                      <span className="font-display font-bold text-base text-[#0B0F26]">
                        {faq.q}
                      </span>
                      <span className="w-7 h-7 rounded-full border border-[#0B0F26]/15 flex items-center justify-center shrink-0 text-[#5F37D7]">
                        {isOpen ? <Minus className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                      </span>
                    </button>
                    {isOpen && (
                      <p className="mt-3 text-sm text-[#525B7A] leading-relaxed pr-8">{faq.a}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 8. PREMIUM 10-DAY TRIAL & 15-MIN DEMO CONVERSION SECTION (DARK FUTURISTIC) */}
      <section id="trial-activation" className="scroll-mt-20 py-16 sm:py-24 bg-[#03040D] text-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="rounded-3xl bg-gradient-to-br from-[#121636] via-[#0B0F26] to-[#060918] border border-[#447FE7]/30 p-7 sm:p-12 shadow-[0_32px_90px_-20px_rgba(68,127,231,0.3)]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* Left: Value Summary */}
              <div className="lg:col-span-6">
                <SectionKicker dark className="mb-4">
                  10-Day Free Premium Trial
                </SectionKicker>
                <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white tracking-tight mb-4">
                  Why Teams Switch to {experience.displayTitle}
                </h2>
                <p className="text-sm sm:text-base text-[#B9C2DF] leading-relaxed mb-7">
                  Launch a full 10-day premium workspace or book a 15-minute live walkthrough with our
                  engineering team in Pune.
                </p>

                <ul className="space-y-3 text-sm text-[#D6DDF0] mb-8">
                  {product.modules.map((mod) => (
                    <li key={mod} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#38BDF8] shrink-0 mt-0.5" />
                      <span>{mod}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap items-center gap-5 text-xs text-white/75">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-[#7DD3FC]" />
                    <span>
                      {isEmellos
                        ? `Campaign setup: ${experience.setupTime}`
                        : isCrms
                          ? `Lead setup: ${experience.setupTime}`
                          : isErp
                            ? `ERP setup: ${experience.setupTime}`
                            : isDepartmentMonitoring
                              ? `Department setup: ${experience.setupTime}`
                            : `Ready in ${experience.setupTime}`}
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#7DD3FC]" />
                    <span>No credit card required</span>
                  </span>
                </div>
              </div>

              {/* Right: Trial Activation Form */}
              <div className="lg:col-span-6">
                <div className="rounded-2xl bg-white text-[#0B0F26] p-6 sm:p-8 shadow-2xl">
                  {trialSubmitted ? (
                    <div className="py-6 text-center">
                      <div className="w-12 h-12 rounded-full bg-[#447FE7]/12 text-[#447FE7] flex items-center justify-center mx-auto mb-4">
                        <CheckCircle2 className="w-6 h-6" />
                      </div>
                      <h3 className="font-display font-bold text-2xl text-[#0B0F26] mb-2">
                        10-Day Premium Trial Requested
                      </h3>
                      <p className="text-sm text-[#525B7A] leading-relaxed max-w-md mx-auto mb-6">
                        Thank you, <strong>{fullName}</strong>. Your 10-day free trial request for{' '}
                        <strong>{experience.displayTitle}</strong> ({teamSize} team size) has been
                        registered for <strong>{company}</strong>. Setup instructions will be sent
                        to <strong>{workEmail}</strong>.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setTrialSubmitted(false);
                          setFullName('');
                          setWorkEmail('');
                          setCompany('');
                        }}
                        className="px-5 py-2.5 rounded-xl text-xs font-semibold border border-[#0B0F26]/15 text-[#0B0F26] hover:border-[#5F37D7] transition-colors cursor-pointer"
                      >
                        Submit Another Request
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleTrialSubmit} className="space-y-4">
                      <div>
                        <h3 className="font-display font-bold text-xl text-[#0B0F26]">
                          Start 10-Day Trial &amp; 15-Min Demo
                        </h3>
                        <p className="text-xs text-[#525B7A] mt-1">
                          Unlock full access to {experience.displayTitle} with guided onboarding.
                        </p>
                      </div>

                      {formError && (
                        <div className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700">
                          {formError}
                        </div>
                      )}

                      <div>
                        <label
                          htmlFor="detail-trial-name"
                          className="block text-xs font-semibold text-[#0B0F26] mb-1.5"
                        >
                          Full Name
                        </label>
                        <input
                          id="detail-trial-name"
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="e.g. Aarav Kulkarni"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#0B0F26]/15 text-sm text-[#0B0F26] focus:outline-none focus:border-[#5F37D7]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="detail-trial-email"
                          className="block text-xs font-semibold text-[#0B0F26] mb-1.5"
                        >
                          Work Email
                        </label>
                        <input
                          id="detail-trial-email"
                          type="email"
                          value={workEmail}
                          onChange={(e) => setWorkEmail(e.target.value)}
                          placeholder="name@company.com"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#0B0F26]/15 text-sm text-[#0B0F26] focus:outline-none focus:border-[#5F37D7]"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="detail-trial-company"
                            className="block text-xs font-semibold text-[#0B0F26] mb-1.5"
                          >
                            Organization
                          </label>
                          <input
                            id="detail-trial-company"
                            type="text"
                            value={company}
                            onChange={(e) => setCompany(e.target.value)}
                            placeholder="Company name"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-[#0B0F26]/15 text-sm text-[#0B0F26] focus:outline-none focus:border-[#5F37D7]"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="detail-trial-size"
                            className="block text-xs font-semibold text-[#0B0F26] mb-1.5"
                          >
                            Team Size
                          </label>
                          <select
                            id="detail-trial-size"
                            value={teamSize}
                            onChange={(e) => setTeamSize(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-[#0B0F26]/15 text-sm text-[#0B0F26] bg-white focus:outline-none focus:border-[#5F37D7]"
                          >
                            <option value="1–10">1–10 members</option>
                            <option value="11–50">11–50 members</option>
                            <option value="51–200">51–200 members</option>
                            <option value="200+">200+ members</option>
                          </select>
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full btn-shimmer inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#5F37D7] to-[#447FE7] hover:brightness-105 transition-all cursor-pointer"
                      >
                        <span>Activate 10-Day Premium Trial</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. MORE MINDLYFT AI PRODUCTS DIRECTORY */}
      <section className="py-14 bg-[#080B1A] text-white border-t border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <h2 className="font-display font-bold text-2xl text-white">
              Explore All MindLyft AI Products
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('/products')}
              className="text-xs font-semibold text-[#7DD3FC] hover:text-white transition-colors cursor-pointer"
            >
              View Full Suite →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {otherProducts.map((p) => {
              const cfg = PRODUCT_EXPERIENCES[p.slug];
              return (
                <button
                  key={p.slug}
                  type="button"
                  onClick={() => onNavigate(`/products/${p.slug}`)}
                  className="w-full text-left rounded-xl bg-[#0E132B] border border-white/10 p-4 hover:border-[#447FE7]/55 hover:bg-[#13193A] transition-all flex flex-col justify-between cursor-pointer"
                >
                  <div>
                    <div className="text-[11px] font-semibold text-[#7DD3FC]">
                      10-Day Free Trial
                    </div>
                    <div className="font-display font-bold text-sm text-white mt-1">
                      {cfg?.displayTitle ?? p.name}
                    </div>
                    <p className="text-xs text-[#98A4C4] mt-1.5 line-clamp-2">{p.category}</p>
                  </div>
                  <div className="text-[11px] font-semibold text-[#C4B5FD] mt-3 inline-flex items-center gap-1">
                    <span>Explore</span>
                    <ArrowRight className="w-3 h-3" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

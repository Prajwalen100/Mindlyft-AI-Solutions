import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2, Cpu, Layers, ShieldCheck } from 'lucide-react';
import { SectionKicker, SmartImage } from '../components/MotionPrimitives';
import { DEPARTMENTS } from '../data/mindlyftData';

interface DepartmentDetailPageProps {
  slug: string;
  onNavigate: (path: string) => void;
  onOpenCollab: (topic?: string) => void;
}

export function DepartmentDetailPage({
  slug,
  onNavigate,
  onOpenCollab,
}: DepartmentDetailPageProps) {
  const department = DEPARTMENTS.find((d) => d.slug === slug) || DEPARTMENTS[0];
  const otherDepartments = DEPARTMENTS.filter((d) => d.slug !== department.slug);

  return (
    <div className="bg-[#050714] text-white overflow-x-clip">
      {/* 1. FUTURISTIC DARK DEPARTMENT HERO */}
      <section className="relative pt-28 pb-16 sm:pt-32 sm:pb-20 bg-[#050714] border-b border-white/10 overflow-hidden">
        {/* Subtle Architectural Grid & Radial Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.45) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.45) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(66% 68% at 74% 42%, rgba(68, 127, 231, 0.24) 0%, rgba(95, 55, 215, 0.18) 45%, rgba(5, 7, 20, 0) 82%)',
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
          <button
            type="button"
            onClick={() => onNavigate('/rd')}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#98BAFF] hover:text-white mb-7 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to R&amp;D &amp; Departments</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <SectionKicker dark className="mb-4">
                Department {department.index} · MindLyft R&amp;D Lab
              </SectionKicker>

              <h1 className="font-display font-extrabold text-3xl sm:text-5xl leading-[1.08] tracking-tight text-white mb-4">
                {department.title}
              </h1>

              <p className="font-display font-bold text-lg sm:text-xl text-[#7DD3FC] leading-snug mb-4">
                {department.tagline}
              </p>

              <p className="text-sm sm:text-base text-[#C4CDE6] leading-relaxed mb-7">
                {department.longDescription}
              </p>

              <div className="flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onOpenCollab(`${department.title} Project`)}
                  className="btn-shimmer inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-[#5F37D7] to-[#447FE7] shadow-[0_0_28px_-4px_rgba(95,55,215,0.75)] hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Start a {department.title} Project</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/services')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm font-semibold text-white border border-white/20 bg-white/[0.06] hover:bg-white/12 transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>View All Services</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative rounded-3xl overflow-hidden border border-[#63A2FF]/35 bg-[#080C20] aspect-[4/3] shadow-[0_28px_80px_-20px_rgba(68,127,231,0.42)]">
                <div
                  aria-hidden="true"
                  className="absolute top-0 inset-x-10 h-[2px] z-10 bg-gradient-to-r from-transparent via-[#7DD3FC]/80 to-transparent"
                />
                <SmartImage
                  src={department.image}
                  alt={department.title}
                  fallbackTitle={department.title}
                  className="w-full h-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050714]/80 via-transparent to-transparent"
                />
                <div className="absolute inset-x-5 bottom-4 flex items-center justify-between gap-4 text-xs text-white/90">
                  <span className="font-semibold">{department.title} Division</span>
                  <span className="font-mono-tabular font-semibold text-[#7DD3FC]">
                    {department.focusAreas.length} Core Tracks
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CAPABILITIES, DELIVERABLES & ARCHITECTURE MATRIX */}
      <section className="py-16 sm:py-24 bg-[#070A1C] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-10">
            <SectionKicker dark className="mb-3">
              Division Blueprint
            </SectionKicker>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white tracking-tight">
              Research Scope, Deliverables &amp; System Principles
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="group relative h-full rounded-3xl border border-white/12 bg-gradient-to-b from-[#0E1432] to-[#080B1D] hover:border-[#63A2FF]/60 hover:-translate-y-1.5 hover:shadow-[0_24px_56px_-18px_rgba(68,127,231,0.4)] transition-all duration-300 p-7 sm:p-8 overflow-hidden">
              <div
                aria-hidden="true"
                className="absolute top-0 inset-x-8 h-[1px] bg-gradient-to-r from-transparent via-[#63A2FF]/0 group-hover:via-[#63A2FF]/80 to-transparent transition-all duration-300"
              />
              <div className="w-11 h-11 rounded-2xl bg-[#5F37D7]/20 border border-[#8D6BFF]/40 text-[#C4B5FD] flex items-center justify-center mb-5">
                <Cpu className="w-5 h-5" />
              </div>
              <div className="font-mono-tabular text-xs font-semibold text-[#7DD3FC] mb-1">
                01 · Research &amp; Build
              </div>
              <h3 className="font-display font-bold text-xl text-white mb-4">
                Core Focus Areas
              </h3>
              <ul className="space-y-3 text-sm text-[#C4CDE6]">
                {department.focusAreas.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#7DD3FC] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="group relative h-full rounded-3xl border border-white/12 bg-gradient-to-b from-[#0E1432] to-[#080B1D] hover:border-[#63A2FF]/60 hover:-translate-y-1.5 hover:shadow-[0_24px_56px_-18px_rgba(68,127,231,0.4)] transition-all duration-300 p-7 sm:p-8 overflow-hidden">
              <div
                aria-hidden="true"
                className="absolute top-0 inset-x-8 h-[1px] bg-gradient-to-r from-transparent via-[#7DD3FC]/0 group-hover:via-[#7DD3FC]/80 to-transparent transition-all duration-300"
              />
              <div className="w-11 h-11 rounded-2xl bg-[#447FE7]/20 border border-[#63A2FF]/40 text-[#93C5FD] flex items-center justify-center mb-5">
                <Layers className="w-5 h-5" />
              </div>
              <div className="font-mono-tabular text-xs font-semibold text-[#7DD3FC] mb-1">
                02 · Production Outputs
              </div>
              <h3 className="font-display font-bold text-xl text-white mb-4">
                Typical Deliverables
              </h3>
              <ul className="space-y-3 text-sm text-[#C4CDE6]">
                {department.deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#63A2FF] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="group relative h-full rounded-3xl border border-white/12 bg-gradient-to-b from-[#0E1432] to-[#080B1D] hover:border-[#8D6BFF]/60 hover:-translate-y-1.5 hover:shadow-[0_24px_56px_-18px_rgba(95,55,215,0.42)] transition-all duration-300 p-7 sm:p-8 overflow-hidden">
              <div
                aria-hidden="true"
                className="absolute top-0 inset-x-8 h-[1px] bg-gradient-to-r from-transparent via-[#A78BFA]/0 group-hover:via-[#A78BFA]/80 to-transparent transition-all duration-300"
              />
              <div className="w-11 h-11 rounded-2xl bg-[#5F37D7]/20 border border-[#8D6BFF]/40 text-[#C4B5FD] flex items-center justify-center mb-5">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="font-mono-tabular text-xs font-semibold text-[#7DD3FC] mb-1">
                03 · Reliability Standards
              </div>
              <h3 className="font-display font-bold text-xl text-white mb-4">
                Architecture Principles
              </h3>
              <ul className="space-y-3 text-sm text-[#C4CDE6]">
                {department.architectureHighlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#A78BFA] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 3. EXPLORE OTHER R&D DEPARTMENTS */}
      <section className="py-16 sm:py-20 bg-[#050714]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
            <div>
              <SectionKicker dark className="mb-2">
                MindLyft R&amp;D Divisions
              </SectionKicker>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
                Explore Other Departments
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/rd')}
              className="text-sm font-semibold text-[#7DD3FC] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              All {DEPARTMENTS.length} Departments →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {otherDepartments.map((d) => (
              <button
                key={d.slug}
                type="button"
                onClick={() => onNavigate(`/departments/${d.slug}`)}
                className="group text-left rounded-2xl bg-[#0B1024] border border-white/12 hover:border-[#63A2FF]/60 hover:-translate-y-1 hover:shadow-[0_18px_40px_-16px_rgba(68,127,231,0.4)] transition-all duration-300 overflow-hidden flex flex-col cursor-pointer"
              >
                <div className="aspect-[16/9] w-full overflow-hidden bg-[#070B19] relative">
                  <SmartImage
                    src={d.image}
                    alt={d.title}
                    fallbackTitle={d.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#0B1024] via-[#0B1024]/25 to-transparent"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="font-mono-tabular text-[11px] font-semibold text-[#7DD3FC] mb-1">
                      Division {d.index}
                    </div>
                    <h3 className="font-display font-bold text-lg text-white group-hover:text-[#98BAFF] transition-colors">
                      {d.title}
                    </h3>
                    <p className="text-xs text-[#9AA6C8] mt-1 line-clamp-2">{d.tagline}</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs font-semibold text-[#98BAFF] group-hover:text-white">
                    <span>Open Department</span>
                    <ArrowUpRight className="w-4 h-4" />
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

import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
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
    <div className="bg-white text-[#0B0F26] pt-24 overflow-hidden">
      <section className="py-14 sm:py-20 bg-gradient-to-b from-[#F7F8FC] to-white border-b border-[#0B0F26]/8">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <button
            type="button"
            onClick={() => onNavigate('/rd')}
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#5F37D7] hover:text-[#447FE7] mb-6 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to R&amp;D &amp; Departments
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <SectionKicker className="mb-3">
                Department {department.index}
              </SectionKicker>
              <h1 className="font-display font-extrabold text-4xl sm:text-5xl text-[#0B0F26] mb-4">
                {department.title}
              </h1>
              <p className="text-base font-semibold text-[#447FE7] mb-4">
                {department.tagline}
              </p>
              <p className="text-base sm:text-lg text-[#525B7A] leading-relaxed mb-8">
                {department.longDescription}
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onOpenCollab(`${department.title} Project`)}
                  className="btn-shimmer inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#5F37D7] to-[#447FE7] hover:brightness-105 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Start a {department.title} Project
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/services')}
                  className="px-5 py-3 rounded-xl text-sm font-semibold text-[#0B0F26] border border-[#0B0F26]/15 hover:border-[#5F37D7] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  View All Services
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#0B0F26]/10 shadow-xl bg-[#0B0F26]">
                <SmartImage
                  src={department.image}
                  alt={department.title}
                  fallbackTitle={department.title}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="h-full rounded-2xl bg-[#F7F8FC] border border-[#0B0F26]/10 p-7 hover:border-[#5F37D7]/40 hover:bg-white hover:shadow-lg transition-all">
            <h2 className="font-display font-bold text-lg text-[#0B0F26] mb-4">
              Core Focus Areas
            </h2>
            <ul className="space-y-2.5 text-sm text-[#525B7A]">
              {department.focusAreas.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#5F37D7] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="h-full rounded-2xl bg-[#F7F8FC] border border-[#0B0F26]/10 p-7 hover:border-[#447FE7]/40 hover:bg-white hover:shadow-lg transition-all">
            <h2 className="font-display font-bold text-lg text-[#0B0F26] mb-4">
              Typical Deliverables
            </h2>
            <ul className="space-y-2.5 text-sm text-[#525B7A]">
              {department.deliverables.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#447FE7] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="h-full rounded-2xl bg-[#F7F8FC] border border-[#0B0F26]/10 p-7 hover:border-[#5F37D7]/40 hover:bg-white hover:shadow-lg transition-all">
            <h2 className="font-display font-bold text-lg text-[#0B0F26] mb-4">
              Architecture Principles
            </h2>
            <ul className="space-y-2.5 text-sm text-[#525B7A]">
              {department.architectureHighlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#5F37D7] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="py-16 bg-[#F7F8FC] border-t border-[#0B0F26]/8">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <h2 className="font-display font-bold text-2xl text-[#0B0F26] mb-6">
            Explore Other Departments
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {otherDepartments.map((d) => (
              <button
                key={d.slug}
                type="button"
                onClick={() => onNavigate(`/departments/${d.slug}`)}
                className="w-full h-full text-left rounded-xl bg-white border border-[#0B0F26]/10 p-4 hover:border-[#5F37D7]/45 hover:shadow-md transition-all cursor-pointer"
              >
                <div className="font-mono-tabular text-[11px] font-semibold text-[#5F37D7]">
                  {d.index}
                </div>
                <div className="font-display font-bold text-sm text-[#0B0F26] mt-1">
                  {d.title}
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

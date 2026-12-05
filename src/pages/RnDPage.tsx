import {
  ArrowRight,
  Bot,
  Box,
  BrainCircuit,
  Code2,
  Cpu,
  FlaskConical,
  Lightbulb,
  Plane,
  Smartphone,
  Wrench,
} from 'lucide-react';
import { RnDHologramHero } from '../components/RnDHologramHero';
import { SectionKicker, SmartImage } from '../components/MotionPrimitives';
import { DEPARTMENTS, IMAGES } from '../data/mindlyftData';

interface RnDPageProps {
  onNavigate: (path: string) => void;
  onOpenCollab: (topic?: string) => void;
}

const DEPARTMENT_TITLES: Record<string, string> = {
  'ai-lab': 'Applied Neural Intelligence & Agentic Reasoning',
  robotics: 'Autonomous Kinematics & Sensor Fusion',
  drones: 'Aerial Autonomy & Edge Vision Payloads',
  'app-development': 'AI-Powered Mobile & Cross-Platform Experiences',
  'software-development': 'Enterprise Cloud Systems & Intelligent APIs',
  prototyping: 'Rapid Proof-of-Concept & Embedded Testbeds',
  'vr-spatial-computing': 'Immersive Simulation, Digital Twins & Spatial Interfaces',
};

export function RnDPage({ onNavigate, onOpenCollab }: RnDPageProps) {
  const deptIcon = (slug: string) => {
    switch (slug) {
      case 'ai-lab':
        return BrainCircuit;
      case 'robotics':
        return Bot;
      case 'drones':
        return Plane;
      case 'app-development':
        return Smartphone;
      case 'software-development':
        return Code2;
      case 'vr-spatial-computing':
        return Box;
      default:
        return Wrench;
    }
  };

  const scrollToDepartments = () => {
    const el = document.getElementById('departments-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="bg-white text-[#0B0F26]">
      {/* 1. FUTURISTIC 3D HOLOGRAPHIC R&D HERO */}
      <RnDHologramHero
        onOpenCollab={onOpenCollab}
        onScrollToDepartments={scrollToDepartments}
      />

      {/* 2. ALL SIX DEPARTMENTS — CLEAN OPEN ALTERNATING EDITORIAL SHOWCASE (NO CARDS) */}
      <section id="departments-section" className="scroll-mt-20 py-20 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-3xl mx-auto text-center mb-16 pb-8 border-b border-[#0B0F26]/10">
            <SectionKicker align="center" className="mb-3">
              Our Departments
            </SectionKicker>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#0B0F26] tracking-tight text-balance mb-3">
              Where Applied Research Becomes Production Systems
            </h2>
            <p className="text-base text-[#525B7A] leading-relaxed">
              Explore seven multidisciplinary divisions advancing neural intelligence, autonomous
              robotics, aerial platforms, virtual reality, and enterprise cloud engineering from lab
              prototype to live deployment.
            </p>
          </div>

          <div className="space-y-20 sm:space-y-24">
            {DEPARTMENTS.map((dept, idx) => {
              const Icon = deptIcon(dept.slug);
              const textOnLeft = idx % 2 === 0;
              const headline = DEPARTMENT_TITLES[dept.slug] ?? dept.tagline;

              return (
                <div
                  key={dept.slug}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center"
                >
                  {/* Open Editorial Description Column (No Card Box) */}
                  <div
                    className={`lg:col-span-6 ${
                      textOnLeft ? 'lg:order-1' : 'lg:order-2'
                    } flex flex-col justify-center`}
                  >
                    <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#5F37D7] mb-3">
                      <Icon className="w-4 h-4" />
                      <span className="font-mono-tabular">{dept.index}</span>
                      <span aria-hidden="true">·</span>
                      <span>{dept.title}</span>
                    </div>

                    <h3 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-[34px] leading-[1.15] tracking-tight text-[#0B0F26] mb-4">
                      {headline}
                    </h3>

                    <p className="text-base text-[#525B7A] leading-relaxed mb-5">
                      {dept.longDescription}
                    </p>

                    <ul className="space-y-2 text-sm text-[#353D59] mb-6">
                      {dept.focusAreas.slice(0, 3).map((focus) => (
                        <li key={focus} className="flex items-start gap-2.5">
                          <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#447FE7] shrink-0" />
                          <span>{focus}</span>
                        </li>
                      ))}
                    </ul>

                    <div>
                      <button
                        type="button"
                        onClick={() => onNavigate(`/departments/${dept.slug}`)}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-[#5F37D7] hover:text-[#447FE7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Explore {dept.title} Department</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Related Department Image */}
                  <div
                    className={`lg:col-span-6 ${
                      textOnLeft ? 'lg:order-2' : 'lg:order-1'
                    }`}
                  >
                    <div
                      onClick={() => onNavigate(`/departments/${dept.slug}`)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onNavigate(`/departments/${dept.slug}`);
                        }
                      }}
                      className="aspect-[4/3] w-full rounded-2xl overflow-hidden border border-[#0B0F26]/12 shadow-[0_22px_54px_-18px_rgba(11,15,38,0.2)] bg-[#080B1A] cursor-pointer group"
                    >
                      <SmartImage
                        src={dept.image}
                        alt={`${dept.title} — ${headline}`}
                        fallbackTitle={dept.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. RESEARCH TRACKS & PARTNERSHIP BANNER (CLEAN STATIC LAYOUT) */}
      <section className="py-20 sm:py-24 bg-[#F7F8FC] border-t border-[#0B0F26]/8">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-12">
            <SectionKicker className="mb-3">
              Lab Tracks
            </SectionKicker>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#0B0F26] tracking-tight">
              From Emerging Technology to Tested Prototypes
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10 pb-14 border-b border-[#0B0F26]/10">
            {[
              {
                icon: Cpu,
                section: '01 · Emerging Technologies',
                title: 'Edge AI, Digital Twins & Multimodal Systems',
                desc: 'Evaluating next-generation inference accelerators, spatial computing, and synchronized physical-digital telemetry architectures.',
              },
              {
                icon: Lightbulb,
                section: '02 · Product Innovation',
                title: 'Incubating Intelligent Enterprise Platforms',
                desc: 'R&D findings directly power MindLyft AI enterprise platforms across communication, people ops, CRM, and analytics.',
              },
              {
                icon: Wrench,
                section: '03 · Experimental Prototypes',
                title: 'Rapid CAD, PCB & Embedded Testbeds',
                desc: 'Turning engineering concepts into working physical and software proofs of concept with measurable telemetry before full rollout.',
              },
              {
                icon: FlaskConical,
                section: '04 · Research Projects',
                title: 'Active Lab Experiments & Academic Co-Research',
                desc: 'Dedicated track for applied machine learning benchmarks, robotic control studies, and industry co-development partnerships.',
              },
            ].map((track) => {
              const Icon = track.icon;
              return (
                <div key={track.section} className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#5F37D7] to-[#447FE7] text-white flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-[#5F37D7] mb-1">
                      {track.section}
                    </div>
                    <h3 className="font-display font-bold text-xl text-[#0B0F26] mb-1.5">
                      {track.title}
                    </h3>
                    <p className="text-sm text-[#525B7A] leading-relaxed">{track.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Open Joint R&D Partnership Strip */}
          <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5">
              <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#0B0F26]/12 shadow-lg bg-[#080B1A]">
                <SmartImage
                  src={IMAGES.rndPartnership}
                  alt="Engineers collaborating inside the MindLyft AI & Robotics R&D innovation laboratory"
                  fallbackTitle="MindLyft AI R&D Lab"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-7">
              <SectionKicker className="mb-3">
                Innovation &amp; Collaboration
              </SectionKicker>
              <h3 className="font-display font-bold text-2xl sm:text-3xl text-[#0B0F26] mb-3">
                Partner With MindLyft AI R&amp;D
              </h3>
              <p className="text-sm sm:text-base text-[#525B7A] leading-relaxed mb-6">
                Whether you are an enterprise testing a new AI capability, an academic research
                group, or a venture building a hardware-software prototype, our labs are open for
                structured joint R&amp;D.
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onOpenCollab('R&D Collaboration')}
                  className="btn-shimmer px-6 py-3 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-[#5F37D7] to-[#447FE7] hover:brightness-105 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Propose Research Collaboration
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/departments/prototyping')}
                  className="px-6 py-3 rounded-full text-sm font-semibold text-[#0B0F26] border border-[#0B0F26]/15 bg-white hover:border-[#5F37D7] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Visit Prototyping Lab
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

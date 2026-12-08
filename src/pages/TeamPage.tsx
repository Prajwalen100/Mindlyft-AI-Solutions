import { useState } from 'react';
import { ArrowRight, CheckCircle2, Linkedin, MapPin } from 'lucide-react';
import { DirectionalGlide } from '../components/EurekaAnimations';
import { Reveal, SectionKicker } from '../components/MotionPrimitives';
import { TeamNeuralHero } from '../components/TeamNeuralHero';
import { TEAM_MEMBERS } from '../data/mindlyftData';

interface TeamPageProps {
  onOpenCollab: (topic?: string) => void;
}

export function TeamPage({ onOpenCollab }: TeamPageProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const director = TEAM_MEMBERS.find((member) => member.group === 'Director');
  const engineers = TEAM_MEMBERS.filter((member) => member.group === 'Team Members');

  const scrollToTeam = () => {
    const target = document.getElementById('team-leadership');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="ml-team-page text-[#C9C2E3]">
      {/* FUTURISTIC 3D NEURAL CONSTELLATION HERO */}
      <TeamNeuralHero onOpenCollab={onOpenCollab} onScrollToTeam={scrollToTeam} />

      {/* SECTION 01: DIRECTOR FEATURED CARD */}
      {director && (
        <section id="team-leadership" className="scroll-mt-20 py-8 sm:py-10 bg-transparent border-b border-white/10">
          <div className="max-w-5xl mx-auto px-5 sm:px-8">
            <Reveal>
              <h2 className="font-display font-extrabold text-xl sm:text-2xl text-white mb-4">
                Director
              </h2>
              <article className="ml-highlight-card rounded-2xl border shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
                {/* Director Portrait */}
                <div className="lg:col-span-5 relative bg-[#03040D] aspect-[586/640] lg:aspect-auto lg:min-h-[360px] overflow-hidden">
                  {failedImages[director.id] ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#0E1428] via-[#0B1024] to-[#090D1B] text-white font-display font-extrabold text-4xl">
                      {director.initials}
                    </div>
                  ) : (
                    <img
                      src={director.photo}
                      alt={`${director.name}, ${director.role}`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [director.id]: true }))
                      }
                      className="absolute inset-0 w-full h-full object-cover object-center"
                    />
                  )}
                </div>

                {/* Director Bio & Details */}
                <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
                  <div>
                    <h3 className="font-display font-extrabold text-xl sm:text-2xl text-white mb-2">
                      {director.name}
                    </h3>

                    <p className="text-sm text-[#C9C2E3] leading-relaxed mb-4">
                      {director.bio}
                    </p>

                    <div>
                      <h4 className="font-mono-tabular text-[11px] font-semibold uppercase tracking-wider text-[#C9C2E3] mb-3">
                        Leadership Focus
                      </h4>
                      <ul className="space-y-1.5">
                        {director.focusHighlights.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2 text-xs sm:text-[13px] text-[#C9C2E3]/90 leading-relaxed"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#8B7CC7] shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>
          </div>
        </section>
      )}

      {/* SECTION 02: CORE TEAM MEMBERS (ABHISHEK & PRAJWAL) */}
      <section className="py-16 bg-transparent">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <DirectionalGlide from="left">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-3 mb-8">
              <div>
                <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#C9C2E3]">
                  Engineering Team Members
                </h2>
              </div>
            </div>
          </DirectionalGlide>

          <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-5">
            {engineers.map((member, idx) => (
              <Reveal key={member.id} delay={idx * 0.08}>
                <article className="ml-highlight-card group h-full rounded-3xl border transition-all duration-300 overflow-hidden flex flex-col">
                  {/* Member Portrait Header */}
                  <div className="relative aspect-square bg-[#0E0B1D] overflow-hidden shrink-0">
                    {failedImages[member.id] ? (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#0E1428] via-[#0B1024] to-[#090D1B] text-white font-display font-extrabold text-3xl">
                        {member.initials}
                      </div>
                    ) : (
                      <img
                        src={member.photo}
                        alt={`${member.name}, ${member.role}`}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [member.id]: true }))
                        }
                        className={`w-full h-full block ${
                          member.id === 'prajwal'
                            ? 'object-contain'
                            : 'object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]'
                        }`}
                      />
                    )}

                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#0E0B1D]/95 via-[#0E0B1D]/25 to-transparent pointer-events-none"
                    />

                    <div className="absolute bottom-4 left-5 right-5 text-white">
                      <h3 className="font-display font-extrabold text-lg sm:text-xl text-white">
                        {member.name}
                      </h3>
                    </div>
                  </div>

                  {/* Member Structured Information */}
                  <div className="p-5 sm:p-6 flex-1 flex flex-col">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-medium text-[#C9C2E3]/75 mb-3">
                        <MapPin className="w-3.5 h-3.5 text-[#8B7CC7]" />
                        <span>{member.location}</span>
                      </div>

                      <p className="text-xs sm:text-sm text-[#C9C2E3]/90 leading-relaxed mb-4">
                        {member.bio}
                      </p>

                      <div>
                        <h4 className="font-mono-tabular text-[11px] font-semibold uppercase tracking-wider text-[#C9C2E3] mb-2">
                          Key Engineering Focus
                        </h4>
                        <ul className="space-y-1.5">
                          {member.focusHighlights.map((highlight) => (
                            <li
                              key={highlight}
                              className="flex items-start gap-2 text-[11px] sm:text-xs text-[#C9C2E3]/85 leading-relaxed"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#8B7CC7] shrink-0 mt-0.5" />
                              <span>{highlight}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="flex items-center justify-end">
                      <div className="flex items-center gap-2 shrink-0">
                        {member.socials.linkedin && (
                          <a
                            href={member.socials.linkedin}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${member.name} LinkedIn`}
                            className="w-9 h-9 rounded-lg bg-[#0E1428] border border-[#293148] flex items-center justify-center text-[#C9C2E3]/80 hover:text-white hover:border-[#447FE7]/70 transition-colors"
                          >
                            <Linkedin className="w-4 h-4" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* COLLABORATION CTA BAND */}
      <section className="py-14 sm:py-16 bg-transparent text-white border-t border-white/10">
        <DirectionalGlide from="bottom" className="max-w-4xl mx-auto px-5 sm:px-8 text-center">
          <SectionKicker dark align="center" className="mb-3">
            Build With MindLyft AI
          </SectionKicker>
          <h2 className="font-display font-extrabold text-xl sm:text-3xl text-white mb-3">
            Collaborate Directly With Our Leadership &amp; Engineering Team
          </h2>
          <p className="text-xs sm:text-sm text-[#C9C2E3] max-w-2xl mx-auto mb-6 leading-relaxed">
            Whether you are exploring custom AI workflows, autonomous robotics R&amp;D, or joining
            our technical division, start a conversation with us directly.
          </p>
          <button
            type="button"
            onClick={() => onOpenCollab('Team & Careers Inquiry')}
            className="btn-shimmer inline-flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#284E96] to-[#447FE7] hover:brightness-110 transition-all cursor-pointer"
          >
            Connect With Our Team
            <ArrowRight className="w-4 h-4" />
          </button>
        </DirectionalGlide>
      </section>
    </div>
  );
}

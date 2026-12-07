import { useState } from 'react';
import { ArrowRight, CheckCircle2, Github, Globe, Linkedin, MapPin } from 'lucide-react';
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
    <div className="bg-[#0E0B1D] text-[#C9C2E3]">
      {/* FUTURISTIC 3D NEURAL CONSTELLATION HERO */}
      <TeamNeuralHero onOpenCollab={onOpenCollab} onScrollToTeam={scrollToTeam} />

      {/* SECTION 01: DIRECTOR FEATURED CARD */}
      {director && (
        <section id="team-leadership" className="scroll-mt-20 py-12 bg-[#2A1E4D]/45 border-b border-white/10">
          <div className="max-w-5xl mx-auto px-5 sm:px-8">
            <DirectionalGlide from="left">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-3 mb-6">
                <div>
                  <SectionKicker className="mb-2">01 · Executive Leadership</SectionKicker>
                  <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#C9C2E3]">
                    Director
                  </h2>
                </div>
                <span className="font-mono-tabular text-xs font-semibold uppercase tracking-wider text-[#8B7CC7]">
                  Director · Software Engineer | SGI
                </span>
              </div>
            </DirectionalGlide>

            <Reveal>
              <article className="rounded-2xl bg-[#0E0B1D] border border-white/10 shadow-xl shadow-black/25 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
                {/* Director Portrait */}
                <div className="md:col-span-4 relative bg-[#0E0B1D] aspect-[4/3] md:aspect-auto md:min-h-[320px]">
                  {failedImages[director.id] ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#0E0B1D] via-[#2A1E4D] to-[#5A3B8C] text-white font-display font-extrabold text-4xl">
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
                      className="absolute inset-0 w-full h-full object-contain"
                    />
                  )}

                  <div className="absolute top-4 right-4">
                    <span className="inline-flex items-center gap-1.5 text-xs text-white/95 bg-[#0E0B1D]/80 border border-white/15 px-3 py-1.5 rounded-lg backdrop-blur-sm">
                      <MapPin className="w-3.5 h-3.5 text-[#C9C2E3]" />
                      {director.location}
                    </span>
                  </div>
                </div>

                {/* Director Bio & Details */}
                <div className="md:col-span-8 p-5 sm:p-6 lg:p-8 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                      <span className="font-mono-tabular text-xs font-semibold uppercase tracking-wider text-[#8B7CC7]">
                        {director.role}
                      </span>
                      <span className="text-xs font-medium text-[#C9C2E3]/75">
                        {director.affiliation}
                      </span>
                    </div>

                    <h3 className="font-display font-extrabold text-2xl text-white mb-2">
                      {director.name}
                    </h3>

                    <p className="text-sm text-[#C9C2E3] leading-relaxed mb-4">
                      {director.bio}
                    </p>

                    <div className="mb-4">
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

                  <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-1.5">
                      {director.expertise.map((skill) => (
                        <span
                          key={skill}
                          className="text-[11px] font-semibold text-[#C9C2E3] bg-[#2A1E4D] border border-white/10 px-2.5 py-1 rounded-lg"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {director.socials.linkedin && (
                        <a
                          href={director.socials.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${director.name} LinkedIn`}
                          className="w-9 h-9 rounded-lg bg-[#2A1E4D] border border-white/10 flex items-center justify-center text-[#C9C2E3]/80 hover:text-white hover:border-[#8B7CC7]/70 transition-colors"
                        >
                          <Linkedin className="w-4 h-4" />
                        </a>
                      )}
                      {director.socials.website && (
                        <a
                          href={director.socials.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${director.name} Website`}
                          className="w-9 h-9 rounded-lg bg-[#2A1E4D] border border-white/10 flex items-center justify-center text-[#C9C2E3]/80 hover:text-white hover:border-[#8B7CC7]/70 transition-colors"
                        >
                          <Globe className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>
          </div>
        </section>
      )}

      {/* SECTION 02: CORE TEAM MEMBERS (ABHISHEK & PRAJWAL) */}
      <section className="py-16 bg-[#0E0B1D]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <DirectionalGlide from="left">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-3 mb-8">
              <div>
                <SectionKicker className="mb-2">02 · Core Engineering Specialists</SectionKicker>
                <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#C9C2E3]">
                  Engineering Team Members
                </h2>
              </div>
              <span className="font-mono-tabular text-xs font-semibold uppercase tracking-wider text-[#8B7CC7]">
                AI Systems · Robotics &amp; Software
              </span>
            </div>
          </DirectionalGlide>

          <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-5">
            {engineers.map((member, idx) => (
              <Reveal key={member.id} delay={idx * 0.08}>
                <article className="group h-full rounded-3xl bg-gradient-to-br from-[#2A1E4D] to-[#0E0B1D] border border-[#3A3A52] hover:border-[#8B7CC7]/70 hover:shadow-2xl hover:shadow-[#5A3B8C]/25 transition-all duration-300 overflow-hidden flex flex-col">
                  {/* Member Portrait Header */}
                  <div className="relative h-[220px] sm:h-[260px] bg-[#0E0B1D] overflow-hidden shrink-0">
                    {failedImages[member.id] ? (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#0E0B1D] via-[#2A1E4D] to-[#5A3B8C] text-white font-display font-extrabold text-3xl">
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
                        className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03] block"
                      />
                    )}

                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#0E0B1D]/95 via-[#0E0B1D]/25 to-transparent pointer-events-none"
                    />

                    <div className="absolute top-4 right-4 font-mono-tabular text-xs font-bold text-white/90 bg-[#0E0B1D]/80 border border-white/15 px-3 py-1 rounded-lg backdrop-blur-sm">
                      Member · {member.index}
                    </div>

                    <div className="absolute bottom-4 left-5 right-5 text-white">
                      <div className="font-mono-tabular text-[11px] font-semibold uppercase tracking-wider text-[#C9C2E3] mb-1">
                        {member.affiliation}
                      </div>
                      <h3 className="font-display font-extrabold text-lg sm:text-xl text-white">
                        {member.name}
                      </h3>
                      <div className="text-xs font-medium text-[#C9C2E3] mt-0.5">
                        {member.role}
                      </div>
                    </div>
                  </div>

                  {/* Member Structured Information */}
                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-medium text-[#C9C2E3]/75 mb-3">
                        <MapPin className="w-3.5 h-3.5 text-[#8B7CC7]" />
                        <span>{member.location}</span>
                      </div>

                      <p className="text-xs sm:text-sm text-[#C9C2E3]/90 leading-relaxed mb-4">
                        {member.bio}
                      </p>

                      <div className="mb-4">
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

                    <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap gap-1.5">
                        {member.expertise.map((skill) => (
                          <span
                            key={skill}
                            className="text-[11px] font-semibold text-[#C9C2E3] bg-[#0E0B1D] border border-white/10 px-2.5 py-1 rounded-md"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {member.socials.linkedin && (
                          <a
                            href={member.socials.linkedin}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${member.name} LinkedIn`}
                            className="w-9 h-9 rounded-lg bg-[#0E0B1D] border border-white/10 flex items-center justify-center text-[#C9C2E3]/80 hover:text-white hover:border-[#8B7CC7]/70 transition-colors"
                          >
                            <Linkedin className="w-4 h-4" />
                          </a>
                        )}
                        {member.socials.github && (
                          <a
                            href={member.socials.github}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${member.name} GitHub`}
                            className="w-9 h-9 rounded-lg bg-[#0E0B1D] border border-white/10 flex items-center justify-center text-[#C9C2E3]/80 hover:text-white hover:border-[#8B7CC7]/70 transition-colors"
                          >
                            <Github className="w-4 h-4" />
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
      <section className="py-14 sm:py-16 bg-[#0E0B1D] text-white border-t border-white/10">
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
            className="btn-shimmer inline-flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] hover:brightness-110 transition-all cursor-pointer"
          >
            Connect With Our Team
            <ArrowRight className="w-4 h-4" />
          </button>
        </DirectionalGlide>
      </section>
    </div>
  );
}

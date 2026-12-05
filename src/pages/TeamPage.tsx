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
    <div className="bg-white text-[#0B0F26]">
      {/* FUTURISTIC 3D NEURAL CONSTELLATION HERO */}
      <TeamNeuralHero onOpenCollab={onOpenCollab} onScrollToTeam={scrollToTeam} />

      {/* SECTION 01: DIRECTOR FEATURED CARD */}
      {director && (
        <section id="team-leadership" className="scroll-mt-20 py-20 bg-[#F7F8FC] border-b border-[#0B0F26]/8">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <DirectionalGlide from="left">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#0B0F26]/10 pb-4 mb-10">
                <div>
                  <SectionKicker className="mb-2">01 · Executive Leadership</SectionKicker>
                  <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0B0F26]">
                    Director
                  </h2>
                </div>
                <span className="font-mono-tabular text-xs font-semibold uppercase tracking-wider text-[#5F37D7]">
                  Director · Software Engineer | SGI
                </span>
              </div>
            </DirectionalGlide>

            <Reveal>
              <article className="rounded-3xl bg-white border border-[#0B0F26]/10 shadow-xl shadow-[#0B0F26]/[0.04] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
                {/* Director Portrait */}
                <div className="lg:col-span-5 relative bg-[#0B0F26] min-h-[380px] sm:min-h-[440px]">
                  {failedImages[director.id] ? (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#0B0F26] via-[#261E64] to-[#447FE7] text-white font-display font-extrabold text-5xl">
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
                      className="w-full h-full object-cover object-top block"
                    />
                  )}

                  <div className="absolute top-4 right-4">
                    <span className="inline-flex items-center gap-1.5 text-xs text-white/95 bg-[#06091E]/75 border border-white/15 px-3 py-1.5 rounded-lg backdrop-blur-sm">
                      <MapPin className="w-3.5 h-3.5 text-[#7DD3FC]" />
                      {director.location}
                    </span>
                  </div>
                </div>

                {/* Director Bio & Details */}
                <div className="lg:col-span-7 p-7 sm:p-10 lg:p-12 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                      <span className="font-mono-tabular text-xs font-semibold uppercase tracking-wider text-[#5F37D7]">
                        {director.role}
                      </span>
                      <span className="text-xs font-medium text-[#525B7A]">
                        {director.affiliation}
                      </span>
                    </div>

                    <h3 className="font-display font-extrabold text-3xl sm:text-4xl text-[#0B0F26] mb-4">
                      {director.name}
                    </h3>

                    <p className="text-base text-[#39415E] leading-relaxed mb-7">
                      {director.bio}
                    </p>

                    <div className="mb-7">
                      <h4 className="font-mono-tabular text-[11px] font-semibold uppercase tracking-wider text-[#0B0F26] mb-3">
                        Leadership Responsibilities
                      </h4>
                      <ul className="space-y-2.5">
                        {director.focusHighlights.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2.5 text-sm text-[#434C6B] leading-relaxed"
                          >
                            <CheckCircle2 className="w-4 h-4 text-[#5F37D7] shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-[#0B0F26]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex flex-wrap gap-2">
                      {director.expertise.map((skill) => (
                        <span
                          key={skill}
                          className="text-xs font-semibold text-[#0B0F26] bg-[#F7F8FC] border border-[#0B0F26]/12 px-3 py-1.5 rounded-lg"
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
                          className="w-9 h-9 rounded-lg bg-[#F7F8FC] border border-[#0B0F26]/12 flex items-center justify-center text-[#525B7A] hover:text-[#5F37D7] hover:border-[#5F37D7]/45 transition-colors"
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
                          className="w-9 h-9 rounded-lg bg-[#F7F8FC] border border-[#0B0F26]/12 flex items-center justify-center text-[#525B7A] hover:text-[#447FE7] hover:border-[#447FE7]/45 transition-colors"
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
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <DirectionalGlide from="left">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#0B0F26]/10 pb-4 mb-10">
              <div>
                <SectionKicker className="mb-2">02 · Core Engineering Specialists</SectionKicker>
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0B0F26]">
                  Engineering Team Members
                </h2>
              </div>
              <span className="font-mono-tabular text-xs font-semibold uppercase tracking-wider text-[#447FE7]">
                AI Systems · Robotics &amp; Software
              </span>
            </div>
          </DirectionalGlide>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {engineers.map((member, idx) => (
              <Reveal key={member.id} delay={idx * 0.08}>
                <article className="group h-full rounded-3xl bg-[#F7F8FC] border border-[#0B0F26]/10 hover:bg-white hover:border-[#5F37D7]/40 hover:shadow-2xl hover:shadow-[#5F37D7]/10 transition-all duration-300 overflow-hidden flex flex-col">
                  {/* Member Portrait Header */}
                  <div className="relative h-[340px] sm:h-[380px] bg-[#0B0F26] overflow-hidden shrink-0">
                    {failedImages[member.id] ? (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#0B0F26] via-[#261E64] to-[#447FE7] text-white font-display font-extrabold text-4xl">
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
                      className="absolute inset-0 bg-gradient-to-t from-[#06091E]/90 via-[#06091E]/20 to-transparent pointer-events-none"
                    />

                    <div className="absolute top-4 right-4 font-mono-tabular text-xs font-bold text-white/90 bg-[#06091E]/75 border border-white/15 px-3 py-1 rounded-lg backdrop-blur-sm">
                      Member · {member.index}
                    </div>

                    <div className="absolute bottom-5 left-6 right-6 text-white">
                      <div className="font-mono-tabular text-[11px] font-semibold uppercase tracking-wider text-[#7DD3FC] mb-1">
                        {member.affiliation}
                      </div>
                      <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-white">
                        {member.name}
                      </h3>
                      <div className="text-sm font-medium text-[#D6E0FF] mt-0.5">
                        {member.role}
                      </div>
                    </div>
                  </div>

                  {/* Member Structured Information */}
                  <div className="p-7 sm:p-8 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-medium text-[#525B7A] mb-4">
                        <MapPin className="w-3.5 h-3.5 text-[#5F37D7]" />
                        <span>{member.location}</span>
                      </div>

                      <p className="text-sm sm:text-[15px] text-[#2F3754] leading-relaxed mb-6">
                        {member.bio}
                      </p>

                      <div className="mb-6">
                        <h4 className="font-mono-tabular text-[11px] font-semibold uppercase tracking-wider text-[#0B0F26] mb-3">
                          Key Engineering Focus
                        </h4>
                        <ul className="space-y-2">
                          {member.focusHighlights.map((highlight) => (
                            <li
                              key={highlight}
                              className="flex items-start gap-2.5 text-xs sm:text-sm text-[#434C6B] leading-relaxed"
                            >
                              <CheckCircle2 className="w-4 h-4 text-[#447FE7] shrink-0 mt-0.5" />
                              <span>{highlight}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="pt-5 border-t border-[#0B0F26]/10 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex flex-wrap gap-1.5">
                        {member.expertise.map((skill) => (
                          <span
                            key={skill}
                            className="text-[11px] font-semibold text-[#0B0F26] bg-white border border-[#0B0F26]/12 px-2.5 py-1 rounded-md"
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
                            className="w-9 h-9 rounded-lg bg-white border border-[#0B0F26]/12 flex items-center justify-center text-[#525B7A] hover:text-[#5F37D7] hover:border-[#5F37D7]/45 transition-colors"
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
                            className="w-9 h-9 rounded-lg bg-white border border-[#0B0F26]/12 flex items-center justify-center text-[#525B7A] hover:text-[#447FE7] hover:border-[#447FE7]/45 transition-colors"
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
      <section className="py-16 sm:py-20 bg-[#06091E] text-white border-t border-white/10">
        <DirectionalGlide from="bottom" className="max-w-4xl mx-auto px-5 sm:px-8 text-center">
          <SectionKicker dark align="center" className="mb-3">
            Build With MindLyft AI
          </SectionKicker>
          <h2 className="font-display font-extrabold text-2xl sm:text-4xl text-white mb-4">
            Collaborate Directly With Our Leadership &amp; Engineering Team
          </h2>
          <p className="text-sm sm:text-base text-[#B8C4EC] max-w-2xl mx-auto mb-8 leading-relaxed">
            Whether you are exploring custom AI workflows, autonomous robotics R&amp;D, or joining
            our technical division, start a conversation with us directly.
          </p>
          <button
            type="button"
            onClick={() => onOpenCollab('Team & Careers Inquiry')}
            className="btn-shimmer inline-flex items-center gap-2 px-7 py-3.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#5F37D7] to-[#447FE7] hover:brightness-110 transition-all cursor-pointer"
          >
            Connect With Our Team
            <ArrowRight className="w-4 h-4" />
          </button>
        </DirectionalGlide>
      </section>
    </div>
  );
}

import { useState, type ComponentType } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  GraduationCap,
  Layers,
} from 'lucide-react';
import { AboutPurposeSection } from '../components/AboutPurposeSection';
import { DirectionalGlide, PerspectiveFlipCard } from '../components/EurekaAnimations';
import { SectionHeading } from '../components/MotionPrimitives';
import { OurClientsSection } from '../components/OurClientsSection';
import { PortfolioCollaborationsSection } from '../components/PortfolioCollaborationsSection';
import { PortfolioTunnelHero } from '../components/PortfolioTunnelHero';
import {
  PORTFOLIO_COMPANY_PILLARS,
  PORTFOLIO_EXECUTIVE_LEADERS,
  PORTFOLIO_HONORARY_CHAIRMAN,
  PORTFOLIO_IMPACT_METRICS,
  type AboutTeamPerson,
  type CompanyPillarId,
} from '../data/mindlyftData';

interface PortfolioPageProps {
  onNavigate: (path: string) => void;
  onOpenCollab: (topic?: string) => void;
}

const PILLAR_ICONS: Record<CompanyPillarId, ComponentType<{ className?: string }>> = {
  education: GraduationCap,
  innovation: Cpu,
  industry: Layers,
};

const TRI_PILLAR_ORDER: CompanyPillarId[] = ['innovation', 'education', 'industry'];

function renderMonogramGradient(accent: AboutTeamPerson['accent']) {
  if (accent === 'purple') return 'from-[#5F37D7] to-[#815CF0]';
  if (accent === 'blue') return 'from-[#447FE7] to-[#63A2FF]';
  return 'from-[#5F37D7] to-[#447FE7]';
}

interface HolographicPortraitCardProps {
  person: AboutTeamPerson;
  index: number;
  badgeLabel: string;
}

function HolographicPortraitCard({ person, index, badgeLabel }: HolographicPortraitCardProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <PerspectiveFlipCard
      delay={index * 0.08}
      tiltDirection={index % 2 === 0 ? 'left' : 'right'}
      className="h-full"
    >
      <div className="group relative h-full rounded-3xl bg-gradient-to-b from-white/[0.06] to-[#0B102A]/90 border border-white/12 hover:border-[#63A2FF]/65 hover:shadow-2xl hover:shadow-[#5F37D7]/30 transition-all duration-300 overflow-hidden flex flex-col">
        {/* Futuristic Portrait Visual Frame */}
        <div className="relative h-64 w-full overflow-hidden bg-[#090D24]">
          {imgFailed ? (
            <div
              className={`w-full h-full bg-gradient-to-br ${renderMonogramGradient(
                person.accent
              )} flex items-center justify-center font-display font-extrabold text-4xl text-white`}
            >
              {person.initials}
            </div>
          ) : (
            <img
              src={person.image}
              alt={`${person.name} — ${person.role}`}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
            />
          )}

          {/* Smooth Dark Gradient Vignette Blending Portrait into Card Body */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#090E27] via-[#090E27]/30 to-transparent pointer-events-none"
          />

          {/* Subtle Holographic Top Border Accent */}
          <div
            aria-hidden="true"
            className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#63A2FF]/80 to-transparent opacity-60 group-hover:opacity-100 transition-opacity"
          />

          {/* Overlay Identity Lockup */}
          <div className="absolute bottom-3.5 left-5 right-5 flex items-end justify-between gap-2">
            <div className="min-w-0">
              <div className="font-mono-tabular text-[11px] font-semibold uppercase tracking-wider text-[#6EE7FF]">
                {badgeLabel}
              </div>
              <h4 className="font-display font-bold text-xl text-white leading-tight truncate">
                {person.name}
              </h4>
            </div>
          </div>
        </div>

        {/* Credentials & Bio */}
        <div className="p-6 flex-1 flex flex-col justify-between bg-[#090E27]/85">
          <div>
            <div className="text-xs font-semibold text-[#98BAFF] mb-1.5">{person.role}</div>
            <div className="text-xs font-medium text-white/65 mb-3.5 pb-3 border-b border-white/10">
              {person.affiliation}
            </div>
            <p className="text-sm text-white/80 leading-relaxed">{person.bio}</p>
          </div>
        </div>
      </div>
    </PerspectiveFlipCard>
  );
}

export function PortfolioPage({ onNavigate, onOpenCollab }: PortfolioPageProps) {
  const prefersReduced = useReducedMotion();

  const [hoveredPillarId, setHoveredPillarId] = useState<CompanyPillarId | null>(null);
  const [chairmanImgFailed, setChairmanImgFailed] = useState<boolean>(false);

  const orderedPillars = TRI_PILLAR_ORDER.map(
    (id) => PORTFOLIO_COMPANY_PILLARS.find((p) => p.id === id) ?? PORTFOLIO_COMPANY_PILLARS[0]
  );

  return (
    <div className="bg-[#040614] text-white overflow-x-hidden">
      {/* 1. FULL-SCREEN 3D TUNNEL HERO */}
      <PortfolioTunnelHero />

      {/* 1B. VERIFIED PORTFOLIO IMPACT METRICS STRIP */}
      <section
        id="portfolio-metrics"
        className="relative py-12 sm:py-14 bg-[#040614] border-b border-white/[0.07]"
      >
        <div className="max-w-5xl mx-auto px-5 sm:px-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {PORTFOLIO_IMPACT_METRICS.map((metric, idx) => (
            <motion.div
              key={metric.label}
              initial={prefersReduced ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              className="relative rounded-2xl bg-white/[0.04] border border-white/12 px-6 py-5 text-center hover:border-[#6EE7FF]/50 transition-colors overflow-hidden"
            >
              <div
                aria-hidden="true"
                className="absolute top-0 inset-x-8 h-[1px] bg-gradient-to-r from-transparent via-[#63A2FF]/70 to-transparent"
              />
              <div className="font-display font-extrabold text-3xl sm:text-4xl bg-gradient-to-r from-white via-[#C3D7FF] to-[#6EE7FF] bg-clip-text text-transparent">
                {metric.value}
              </div>
              <div className="font-display font-bold text-sm text-white mt-1">
                {metric.label}
              </div>
              <div className="text-xs text-white/60 mt-0.5">{metric.sublabel}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 2. HIGHLIGHTED ABOUT MINDLYFT AI · PURPOSE & DIRECTION + OPERATING ETHOS */}
      <AboutPurposeSection id="about" variant="portfolio" onNavigate={onNavigate} />

      {/* 3. FUTURISTIC THREE-PILLAR MATRIX — Innovation · Education · Industry Solutions */}
      <section id="journey" className="relative py-24 bg-[#06091E] text-white overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute -top-28 left-1/2 -translate-x-1/2 w-[760px] h-[360px] rounded-full blur-3xl opacity-25 pointer-events-none"
          style={{
            background: 'radial-gradient(circle, #5F37D7 0%, #447FE7 48%, transparent 72%)',
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
          <SectionHeading
            kicker="What MindLyft AI Works On"
            title="Three Core Pillars of"
            highlight="Applied Intelligence"
            description="Every MindLyft AI initiative operates simultaneously across three connected engines: proprietary product innovation, practitioner-led AI education, and scalable enterprise engineering."
            dark
            align="center"
            className="mb-10"
          />

          {/* Futuristic Horizontal Neural Bus Linking All 3 Pillars */}
          <div className="hidden lg:block relative h-10 max-w-5xl mx-auto mb-4 pointer-events-none">
            <svg viewBox="0 0 1000 40" preserveAspectRatio="none" className="w-full h-full">
              <defs>
                <linearGradient id="triBusGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#5F37D7" />
                  <stop offset="50%" stopColor="#447FE7" />
                  <stop offset="100%" stopColor="#6EE7FF" />
                </linearGradient>
              </defs>
              <line x1="166" y1="16" x2="834" y2="16" stroke="rgba(255,255,255,0.14)" strokeWidth="1.5" />
              <motion.line
                x1="166"
                y1="16"
                x2="834"
                y2="16"
                stroke="url(#triBusGrad)"
                strokeWidth="2.2"
                initial={prefersReduced ? false : { pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true, amount: 0.01 }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              />
              {[166, 500, 834].map((xPos) => (
                <g key={xPos}>
                  <line x1={xPos} y1="16" x2={xPos} y2="40" stroke="url(#triBusGrad)" strokeWidth="1.8" />
                  <circle cx={xPos} cy="16" r="4.5" fill="#98BAFF" />
                </g>
              ))}
              {!prefersReduced && (
                <>
                  <circle r="4" fill="#6EE7FF">
                    <animateMotion dur="3s" repeatCount="indefinite" path="M166,16 L834,16" />
                  </circle>
                  <circle r="3.5" fill="#A78BFA">
                    <animateMotion dur="3s" begin="1.5s" repeatCount="indefinite" path="M834,16 L166,16" />
                  </circle>
                </>
              )}
            </svg>
          </div>

          {/* Simultaneous Full 3-Pillar Holographic Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {orderedPillars.map((pillar, idx) => {
              const Icon = PILLAR_ICONS[pillar.id];
              const isHighlighted = hoveredPillarId === pillar.id;
              const orderBadge = `0${idx + 1} · ${pillar.title.toUpperCase()}`;

              return (
                <motion.div
                  key={pillar.id}
                  onMouseEnter={() => setHoveredPillarId(pillar.id)}
                  onMouseLeave={() => setHoveredPillarId(null)}
                  initial={prefersReduced ? false : { opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.05 }}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                  className={`relative rounded-3xl p-7 border transition-all duration-300 flex flex-col justify-between overflow-hidden ${
                    isHighlighted
                      ? 'bg-gradient-to-br from-[#121944] via-[#1C1A5C] to-[#261A6D] border-[#63A2FF]/75 -translate-y-2 shadow-2xl shadow-[#5F37D7]/40'
                      : 'bg-gradient-to-br from-white/[0.06] via-[#0F1538]/80 to-white/[0.03] border-white/14 hover:border-[#63A2FF]/50'
                  }`}
                >
                  {!prefersReduced && (
                    <motion.div
                      aria-hidden="true"
                      animate={{ x: ['-120%', '220%'] }}
                      transition={{
                        duration: 4.4,
                        repeat: Infinity,
                        delay: idx * 1.1,
                        ease: 'easeInOut',
                      }}
                      className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/[0.07] to-transparent skew-x-[-20deg]"
                    />
                  )}

                  <div className="relative z-10">
                    <div className="flex items-center justify-between gap-3 mb-5">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#5F37D7] to-[#447FE7] text-white flex items-center justify-center shadow-lg shadow-[#5F37D7]/35">
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="font-mono-tabular text-xs font-semibold text-[#98BAFF]">
                        {orderBadge}
                      </span>
                    </div>

                    <h3 className="font-display font-bold text-2xl text-white mb-1">
                      {pillar.title}
                    </h3>
                    <div className="text-xs font-semibold text-[#6EE7FF] mb-3.5">
                      {pillar.subtitle}
                    </div>
                    <p className="text-sm text-white/80 leading-relaxed mb-5">{pillar.summary}</p>

                    <ul className="space-y-2.5 pt-4 border-t border-white/12 mb-6">
                      {pillar.highlights.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2.5 text-xs sm:text-[13px] text-white/85 leading-relaxed"
                        >
                          <CheckCircle2 className="w-4 h-4 text-[#63A2FF] shrink-0 mt-0.5" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="relative z-10 pt-4 border-t border-white/12 flex items-center justify-between gap-3">
                    <span className="text-[11px] font-medium text-[#B8C7FF]">
                      {pillar.outcomeMetric}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate(
                          pillar.id === 'innovation'
                            ? '/products'
                            : pillar.id === 'education'
                              ? '/rd'
                              : '/services'
                        )
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#6EE7FF] hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>
                        {pillar.id === 'innovation'
                          ? 'Platforms'
                          : pillar.id === 'education'
                            ? 'R&D & Labs'
                            : 'Solutions'}
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. STRATEGIC COLLABORATIONS & INSTITUTIONAL LOGOS (HIGHLIGHTED CONTINUOUS MARQUEE) */}
      <PortfolioCollaborationsSection />

      {/* 6. LEADERSHIP, EXECUTIVE DIRECTORS & ADVISORY BOARD WITH REAL PORTRAITS */}
      <section className="relative py-24 bg-[#050819] overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute top-1/3 right-0 w-[480px] h-[480px] rounded-full blur-3xl opacity-15 pointer-events-none"
          style={{
            background: 'radial-gradient(circle, #447FE7 0%, transparent 72%)',
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
          <SectionHeading
            kicker="Leadership"
            title="Visionaries &"
            highlight="Executive Directors"
            description="Meet the leadership guiding MindLyft AI across education, research, governance, and global enterprise transformation."
            dark
            align="center"
            className="mb-14"
          />

          {/* Honorary Chairman Hero Spotlight Card */}
          <DirectionalGlide from="bottom" className="mb-14">
            <div className="rounded-3xl bg-gradient-to-br from-[#0F163D] via-[#16194E] to-[#231964] border border-[#63A2FF]/40 shadow-2xl shadow-[#5F37D7]/25 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
              <div className="lg:col-span-5 relative h-72 sm:h-80 lg:h-full min-h-[290px] bg-[#090D24] overflow-hidden">
                {chairmanImgFailed ? (
                  <div className="w-full h-full bg-gradient-to-br from-[#5F37D7] to-[#447FE7] flex items-center justify-center font-display font-extrabold text-5xl text-white">
                    {PORTFOLIO_HONORARY_CHAIRMAN.initials}
                  </div>
                ) : (
                  <img
                    src={PORTFOLIO_HONORARY_CHAIRMAN.image}
                    alt={`${PORTFOLIO_HONORARY_CHAIRMAN.name} — ${PORTFOLIO_HONORARY_CHAIRMAN.role}`}
                    referrerPolicy="no-referrer"
                    onError={() => setChairmanImgFailed(true)}
                    className="w-full h-full object-cover object-top"
                  />
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#0F163D]/80 hidden lg:block pointer-events-none"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#0F163D] via-transparent to-transparent lg:hidden pointer-events-none"
                />
              </div>

              <div className="lg:col-span-7 p-7 sm:p-10">
                <div className="font-mono-tabular text-xs font-semibold uppercase tracking-wider text-[#6EE7FF] mb-2">
                  {PORTFOLIO_HONORARY_CHAIRMAN.role}
                </div>
                <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-white mb-2">
                  {PORTFOLIO_HONORARY_CHAIRMAN.name}
                </h3>
                <div className="text-xs sm:text-sm font-medium text-[#98BAFF] mb-5 pb-4 border-b border-white/12">
                  {PORTFOLIO_HONORARY_CHAIRMAN.affiliation}
                </div>
                <p className="text-sm sm:text-base text-white/85 leading-relaxed">
                  {PORTFOLIO_HONORARY_CHAIRMAN.bio}
                </p>
              </div>
            </div>
          </DirectionalGlide>

          {/* Executive Founders & Directors (Real Portrait Holographic Cards) */}
          <div>
            <div className="flex flex-col items-center text-center border-b border-white/12 pb-4 mb-8 gap-1.5">
              <span className="font-mono-tabular text-xs font-semibold text-[#6EE7FF]">
                01 · Leadership
              </span>
              <h3 className="font-display font-bold text-xl sm:text-2xl text-white">
                Founder &amp; Executive Directors
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 max-w-5xl mx-auto gap-7">
              {PORTFOLIO_EXECUTIVE_LEADERS.map((leader, idx) => (
                <HolographicPortraitCard
                  key={leader.id}
                  person={leader}
                  index={idx}
                  badgeLabel="Executive Leadership"
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. OUR CLIENTS · CASE STUDY SHOWCASE */}
      <OurClientsSection onNavigate={onNavigate} onOpenCollab={onOpenCollab} />
    </div>
  );
}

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
  if (accent === 'purple') return 'from-[#5A3B8C] to-[#8B7CC7]';
  if (accent === 'blue') return 'from-[#2A1E4D] to-[#8B7CC7]';
  return 'from-[#5A3B8C] to-[#C9C2E3]';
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
      <div className="group relative h-full rounded-2xl bg-gradient-to-b from-[#2A1E4D]/55 to-[#0E0B1D]/95 border border-[#3A3A52]/80 hover:border-[#8B7CC7] hover:shadow-xl hover:shadow-[#5A3B8C]/40 transition-all duration-300 overflow-hidden flex flex-col">
        {/* Futuristic Portrait Visual Frame */}
        <div className="relative h-56 sm:h-64 w-full overflow-hidden bg-[#0E0B1D]">
          {imgFailed ? (
            <div
              className={`w-full h-full bg-gradient-to-br ${renderMonogramGradient(
                person.accent
              )} flex items-center justify-center font-display font-extrabold text-3xl text-white`}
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
            className="absolute inset-0 bg-gradient-to-t from-[#0E0B1D] via-[#0E0B1D]/30 to-transparent pointer-events-none"
          />

          {/* Subtle Holographic Top Border Accent */}
          <div
            aria-hidden="true"
            className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#C9C2E3]/80 to-transparent opacity-60 group-hover:opacity-100 transition-opacity"
          />

          {/* Overlay Identity Lockup */}
          <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
            <div className="min-w-0">
              <div className="font-mono-tabular text-[10px] font-semibold uppercase tracking-wider text-[#C9C2E3]">
                {badgeLabel}
              </div>
              <h4 className="font-display font-bold text-sm sm:text-base text-white leading-tight truncate">
                {person.name}
              </h4>
              <div className="mt-1 text-[11px] font-semibold text-[#EAE6FA] leading-tight">
                {person.role}
              </div>
            </div>
          </div>
        </div>

        {/* Credentials & Bio */}
        <div className="px-4 pt-3 pb-4 sm:px-5 sm:pt-4 sm:pb-5 flex-1 flex flex-col justify-between bg-[#0E0B1D]/90">
          <div>
            <div className="text-[11px] font-medium text-[#8B7CC7] mb-2.5 pb-2.5 border-b border-[#3A3A52]/70">
              {person.affiliation}
            </div>
            <p className="text-xs text-[#C9C2E3]/85 leading-relaxed">{person.bio}</p>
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
    <div className="relative bg-[#0E0B1D] text-white overflow-x-clip">
      {/* 1. KINETIC HUMAN + CYBERNETIC HANDS CONVERGENCE HERO */}
      <PortfolioTunnelHero />

      {/* 1B. VERIFIED PORTFOLIO IMPACT METRICS STRIP */}
      <section
        id="portfolio-metrics"
        className="relative py-10 sm:py-12 bg-[#0E0B1D] border-b border-[#3A3A52]/55 overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 -top-24 -translate-x-1/2 w-[720px] h-[220px] rounded-full blur-3xl opacity-25"
          style={{
            background: 'radial-gradient(circle, #5A3B8C 0%, transparent 72%)',
          }}
        />
        <div className="relative z-10 max-w-5xl mx-auto px-5 sm:px-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {PORTFOLIO_IMPACT_METRICS.map((metric, idx) => (
            <motion.div
              key={metric.label}
              initial={prefersReduced ? false : { opacity: 0, y: 18, scale: 0.98 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.55, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
              whileHover={prefersReduced ? undefined : { y: -3 }}
              className="relative rounded-2xl bg-[#2A1E4D]/35 border border-[#3A3A52]/80 px-5 py-4 text-center hover:border-[#8B7CC7] transition-all overflow-hidden shadow-[0_12px_36px_-14px_rgba(90,59,140,0.4)]"
            >
              <div
                aria-hidden="true"
                className="absolute top-0 inset-x-8 h-[1px] bg-gradient-to-r from-transparent via-[#C9C2E3]/80 to-transparent"
              />
              {!prefersReduced && (
                <motion.div
                  aria-hidden="true"
                  animate={{ x: ['-120%', '220%'] }}
                  transition={{
                    duration: 4.2,
                    repeat: Infinity,
                    delay: idx * 0.9,
                    ease: 'easeInOut',
                  }}
                  className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-[#C9C2E3]/[0.07] to-transparent skew-x-[-20deg]"
                />
              )}
              <div className="font-display font-extrabold text-2xl sm:text-3xl bg-gradient-to-r from-white via-[#C9C2E3] to-[#8B7CC7] bg-clip-text text-transparent">
                {metric.value}
              </div>
              <div className="font-display font-bold text-xs text-white mt-1">
                {metric.label}
              </div>
              <div className="text-[11px] text-[#C9C2E3]/70 mt-0.5">{metric.sublabel}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 2. HIGHLIGHTED ABOUT MINDLYFT AI · PURPOSE & DIRECTION + OPERATING ETHOS */}
      <AboutPurposeSection id="about" variant="portfolio" onNavigate={onNavigate} />

      {/* 3. FUTURISTIC THREE-PILLAR MATRIX — Innovation · Education · Industry Solutions */}
      <section id="journey" className="relative py-16 sm:py-20 bg-[#0E0B1D] text-white overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute -top-28 left-1/2 -translate-x-1/2 w-[780px] h-[380px] rounded-full blur-3xl opacity-30 pointer-events-none"
          style={{
            background: 'radial-gradient(circle, #5A3B8C 0%, #2A1E4D 52%, transparent 76%)',
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl mx-auto text-center mb-8"
          >
            <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C9C2E3]/80 mb-3">
              What MindLyft AI Works On
            </div>
            <h2 className="font-display font-bold text-2xl sm:text-4xl tracking-tight text-white mb-3">
              Three Core Pillars of{' '}
              <span className="bg-gradient-to-r from-[#C9C2E3] via-[#8B7CC7] to-white bg-clip-text text-transparent">
                Applied Intelligence
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-[#C9C2E3]/90 leading-relaxed">
              Every MindLyft AI initiative operates simultaneously across three connected engines:
              proprietary product innovation, practitioner-led AI education, and scalable
              enterprise engineering.
            </p>
          </motion.div>

          {/* Futuristic Horizontal Neural Bus Linking All 3 Pillars */}
          <div className="hidden lg:block relative h-10 max-w-5xl mx-auto mb-4 pointer-events-none">
            <svg viewBox="0 0 1000 40" preserveAspectRatio="none" className="w-full h-full">
              <defs>
                <linearGradient id="triBusGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#5A3B8C" />
                  <stop offset="50%" stopColor="#8B7CC7" />
                  <stop offset="100%" stopColor="#C9C2E3" />
                </linearGradient>
              </defs>
              <line x1="166" y1="16" x2="834" y2="16" stroke="rgba(201,194,227,0.16)" strokeWidth="1.5" />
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
                  <circle cx={xPos} cy="16" r="4.5" fill="#C9C2E3" />
                </g>
              ))}
              {!prefersReduced && (
                <>
                  <circle r="4" fill="#C9C2E3">
                    <animateMotion dur="3s" repeatCount="indefinite" path="M166,16 L834,16" />
                  </circle>
                  <circle r="3.5" fill="#8B7CC7">
                    <animateMotion dur="3s" begin="1.5s" repeatCount="indefinite" path="M834,16 L166,16" />
                  </circle>
                </>
              )}
            </svg>
          </div>

          {/* Simultaneous Full 3-Pillar Holographic Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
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
                  className={`relative rounded-3xl p-5 border transition-all duration-300 flex flex-col justify-between overflow-hidden ${
                    isHighlighted
                      ? 'bg-gradient-to-br from-[#2A1E4D] via-[#5A3B8C]/60 to-[#0E0B1D] border-[#C9C2E3]/70 -translate-y-2 shadow-2xl shadow-[#8B7CC7]/40'
                      : 'bg-gradient-to-br from-[#2A1E4D]/55 via-[#181235]/85 to-[#0E0B1D]/95 border-[#3A3A52]/80 hover:border-[#8B7CC7]'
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
                      className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-[#C9C2E3]/[0.08] to-transparent skew-x-[-20deg]"
                    />
                  )}

                  <div className="relative z-10">
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#5A3B8C] to-[#8B7CC7] text-white flex items-center justify-center shadow-lg shadow-[#5A3B8C]/40">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="font-mono-tabular text-xs font-semibold text-[#C9C2E3]">
                        {orderBadge}
                      </span>
                    </div>

                    <h3 className="font-display font-bold text-xl text-white mb-1">
                      {pillar.title}
                    </h3>
                    <div className="text-[11px] font-semibold text-[#8B7CC7] mb-3">
                      {pillar.subtitle}
                    </div>
                    <p className="text-xs text-[#C9C2E3]/85 leading-relaxed mb-4">
                      {pillar.summary}
                    </p>

                    <ul className="space-y-2 pt-3 border-t border-[#3A3A52]/70 mb-4">
                      {pillar.highlights.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2 text-[11px] sm:text-xs text-[#E4DFF5] leading-relaxed"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#8B7CC7] shrink-0 mt-0.5" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="relative z-10 pt-3 border-t border-[#3A3A52]/70 flex items-center justify-between gap-3">
                    <span className="text-[11px] font-medium text-[#C9C2E3]/80">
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
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C9C2E3] hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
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
      <section className="relative py-16 sm:py-20 bg-[#0E0B1D] overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute top-1/3 right-0 w-[480px] h-[480px] rounded-full blur-3xl opacity-25 pointer-events-none"
          style={{
            background: 'radial-gradient(circle, #5A3B8C 0%, transparent 72%)',
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl mx-auto text-center mb-10"
          >
            <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C9C2E3]/80 mb-3">
              Leadership
            </div>
            <h2 className="font-display font-bold text-2xl sm:text-4xl tracking-tight text-white mb-3">
              Visionaries &amp;{' '}
              <span className="bg-gradient-to-r from-[#C9C2E3] via-[#8B7CC7] to-white bg-clip-text text-transparent">
                Executive Directors
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-[#C9C2E3]/90 leading-relaxed">
              Meet the leadership guiding MindLyft AI across education, research, governance, and
              global enterprise transformation.
            </p>
          </motion.div>

          {/* Honorary Chairman Hero Spotlight Card (Compact) */}
          <DirectionalGlide from="bottom" className="mb-10 max-w-3xl mx-auto">
            <div className="rounded-2xl bg-gradient-to-br from-[#2A1E4D]/90 via-[#1B133A]/95 to-[#0E0B1D] border border-[#8B7CC7]/55 shadow-xl shadow-[#5A3B8C]/30 overflow-hidden grid grid-cols-1 md:grid-cols-12 items-center">
              <div className="md:col-span-4 relative h-44 md:h-full min-h-[180px] bg-[#0E0B1D] overflow-hidden">
                {chairmanImgFailed ? (
                  <div className="w-full h-full bg-gradient-to-br from-[#5A3B8C] to-[#8B7CC7] flex items-center justify-center font-display font-extrabold text-4xl text-white">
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
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#2A1E4D]/85 hidden md:block pointer-events-none"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#2A1E4D] via-transparent to-transparent md:hidden pointer-events-none"
                />
              </div>

              <div className="md:col-span-8 p-4 sm:p-5">
                <div className="font-mono-tabular text-[11px] font-semibold uppercase tracking-wider text-[#C9C2E3] mb-1">
                  {PORTFOLIO_HONORARY_CHAIRMAN.role}
                </div>
                <h3 className="font-display font-extrabold text-lg sm:text-xl text-white mb-1">
                  {PORTFOLIO_HONORARY_CHAIRMAN.name}
                </h3>
                <div className="text-[11px] sm:text-xs font-medium text-[#8B7CC7] mb-3 pb-2.5 border-b border-[#3A3A52]/70">
                  {PORTFOLIO_HONORARY_CHAIRMAN.affiliation}
                </div>
                <p className="text-[11px] sm:text-xs text-[#EAE6FA] leading-relaxed">
                  {PORTFOLIO_HONORARY_CHAIRMAN.bio}
                </p>
              </div>
            </div>
          </DirectionalGlide>

          {/* Executive Founders & Directors (Compact Portrait Cards) */}
          <div className="max-w-3xl mx-auto">
            <div className="flex flex-col items-center text-center border-b border-[#3A3A52]/70 pb-3.5 mb-6 gap-1">
              <span className="font-mono-tabular text-xs font-semibold text-[#C9C2E3]">
                01 · Leadership
              </span>
              <h3 className="font-display font-bold text-base sm:text-lg text-white">
                Founder &amp; Executive Directors
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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

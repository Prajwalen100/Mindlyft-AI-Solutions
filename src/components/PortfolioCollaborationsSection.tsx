import type { ReactNode } from 'react';
import c3ihubLogo from '../assets/images/partners/c3ihub.png';
import homiLabLogo from '../assets/images/partners/homi_lab.png';
import kalamCentreLogo from '../assets/images/partners/kalam_centre.png';

interface CollaborationPartner {
  id: string;
  name: string;
  scope: string;
  renderLogo: (suffix: string) => ReactNode;
}

const COLLABORATION_PARTNERS: CollaborationPartner[] = [
  {
    id: 'c3ihub',
    name: 'C3iHub · IIT Kanpur',
    scope: 'Joint AI & Cybersecurity Partner',
    renderLogo: () => (
      <img
        src={c3ihubLogo}
        alt="C3iHub, Indian Institute of Technology Kanpur"
        referrerPolicy="no-referrer"
        className="h-14 w-auto object-contain"
      />
    ),
  },
  {
    id: 'kalam-centre',
    name: 'Dr. A.P.J. Abdul Kalam Centre',
    scope: 'Visionary Leadership & Youth Innovation',
    renderLogo: () => (
      <img
        src={kalamCentreLogo}
        alt="Dr. A.P.J. Abdul Kalam Centre"
        referrerPolicy="no-referrer"
        className="h-14 w-auto object-contain"
      />
    ),
  },
  {
    id: 'homi-lab',
    name: 'HOMI Lab',
    scope: 'Science & Space Innovation Fellowship',
    renderLogo: () => (
      <img
        src={homiLabLogo}
        alt="HOMI Lab"
        referrerPolicy="no-referrer"
        className="h-14 w-auto object-contain rounded-lg"
      />
    ),
  },
  {
    id: 'isro',
    name: 'ISRO',
    scope: 'National Space & Research Ecosystem',
    renderLogo: (suffix) => (
      <svg viewBox="0 0 180 76" className="h-14 w-auto" role="img" aria-label="ISRO">
        <defs>
          <linearGradient id={`isroOrange-${suffix}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FF7A18" />
            <stop offset="100%" stopColor="#EA580C" />
          </linearGradient>
          <linearGradient id={`isroBlue-${suffix}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1D4ED8" />
            <stop offset="100%" stopColor="#0EA5E9" />
          </linearGradient>
        </defs>
        <path
          d="M28 52 C52 24, 96 14, 146 22 C110 24, 72 38, 44 58 Z"
          fill={`url(#isroOrange-${suffix})`}
        />
        <path
          d="M42 20 L84 36 L68 44 L24 26 Z"
          fill={`url(#isroBlue-${suffix})`}
          opacity="0.92"
        />
        <text
          x="104"
          y="58"
          fill="#0F172A"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontWeight="800"
          fontSize="24"
          letterSpacing="1.5"
        >
          isro
        </text>
      </svg>
    ),
  },
  {
    id: 'cdac',
    name: 'CDAC',
    scope: 'Advanced Computing & AI Synergy',
    renderLogo: (suffix) => (
      <svg viewBox="0 0 180 72" className="h-13 w-auto" role="img" aria-label="C-DAC">
        <defs>
          <linearGradient id={`cdacGrad-${suffix}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1E3A8A" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
        </defs>
        <rect x="12" y="16" width="38" height="38" rx="9" fill={`url(#cdacGrad-${suffix})`} />
        <path d="M22 35 L31 24 L40 35 L31 46 Z" fill="#FFFFFF" opacity="0.92" />
        <circle cx="31" cy="35" r="4" fill="#38BDF8" />
        <text
          x="60"
          y="42"
          fill="#0F172A"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontWeight="800"
          fontSize="25"
          letterSpacing="0.8"
        >
          C-DAC
        </text>
        <text
          x="61"
          y="56"
          fill="#475569"
          fontFamily="Manrope, sans-serif"
          fontWeight="700"
          fontSize="8.5"
          letterSpacing="1.1"
        >
          ADVANCED COMPUTING
        </text>
      </svg>
    ),
  },
  {
    id: 'ministry-of-culture',
    name: 'Ministry of Culture',
    scope: 'Government of India Collaboration',
    renderLogo: () => (
      <svg
        viewBox="0 0 210 72"
        className="h-13 w-auto"
        role="img"
        aria-label="Ministry of Culture, Government of India"
      >
        <circle cx="34" cy="36" r="20" fill="none" stroke="#B45309" strokeWidth="2.5" />
        <circle cx="34" cy="36" r="14" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.2" />
        <circle cx="34" cy="36" r="4.5" fill="#1D4ED8" />
        {[0, 45, 90, 135].map((deg) => (
          <line
            key={deg}
            x1="34"
            y1="23"
            x2="34"
            y2="49"
            stroke="#1D4ED8"
            strokeWidth="1.1"
            transform={`rotate(${deg} 34 36)`}
          />
        ))}
        <text
          x="64"
          y="33"
          fill="#0F172A"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontWeight="800"
          fontSize="14.5"
        >
          Ministry of Culture
        </text>
        <text
          x="64"
          y="49"
          fill="#B45309"
          fontFamily="Manrope, sans-serif"
          fontWeight="700"
          fontSize="10.5"
          letterSpacing="0.5"
        >
          Government of India
        </text>
      </svg>
    ),
  },
  {
    id: 'us-space-rocket-center',
    name: 'U.S. Space & Rocket Center',
    scope: 'Global STEM & Space Exposure',
    renderLogo: () => (
      <svg
        viewBox="0 0 210 74"
        className="h-13 w-auto"
        role="img"
        aria-label="U.S. Space and Rocket Center"
      >
        <circle cx="34" cy="37" r="21" fill="#0F172A" />
        <path d="M34 19 L39 39 L34 35 L29 39 Z" fill="#FFFFFF" />
        <ellipse
          cx="34"
          cy="39"
          rx="16"
          ry="5.5"
          fill="none"
          stroke="#38BDF8"
          strokeWidth="2"
          transform="rotate(-18 34 39)"
        />
        <text
          x="64"
          y="32"
          fill="#0F172A"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontWeight="800"
          fontSize="13.5"
        >
          U.S. Space &amp;
        </text>
        <text
          x="64"
          y="48"
          fill="#1D4ED8"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontWeight="800"
          fontSize="13.5"
        >
          Rocket Center
        </text>
      </svg>
    ),
  },
  {
    id: 'advantage-india',
    name: 'Advantage India Mission',
    scope: 'Youth & Grassroots Innovation',
    renderLogo: () => (
      <svg
        viewBox="0 0 205 72"
        className="h-13 w-auto"
        role="img"
        aria-label="Advantage India Mission"
      >
        <path d="M18 47 L33 21 L48 47 L38 47 L33 37 L28 47 Z" fill="#F97316" />
        <path d="M26 51 L48 51" stroke="#16A34A" strokeWidth="3.5" strokeLinecap="round" />
        <text
          x="58"
          y="33"
          fill="#0F172A"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontWeight="800"
          fontSize="14.5"
        >
          Advantage India
        </text>
        <text
          x="58"
          y="49"
          fill="#16A34A"
          fontFamily="Manrope, sans-serif"
          fontWeight="800"
          fontSize="10.5"
          letterSpacing="1.2"
        >
          INNOVATION MISSION
        </text>
      </svg>
    ),
  },
  {
    id: 'govt-haryana',
    name: 'Government of Haryana',
    scope: 'Public Sector Capability Synergy',
    renderLogo: () => (
      <svg
        viewBox="0 0 205 72"
        className="h-13 w-auto"
        role="img"
        aria-label="Government of Haryana"
      >
        <rect x="14" y="17" width="36" height="38" rx="8" fill="#1E3A8A" />
        <path d="M22 44 C24 31, 30 25, 32 23 C34 25, 40 31, 42 44 Z" fill="#F59E0B" />
        <circle cx="32" cy="36" r="4.5" fill="#FFFFFF" />
        <text
          x="59"
          y="33"
          fill="#0F172A"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontWeight="800"
          fontSize="14.5"
        >
          Govt. of Haryana
        </text>
        <text
          x="59"
          y="49"
          fill="#2563EB"
          fontFamily="Manrope, sans-serif"
          fontWeight="700"
          fontSize="10"
        >
          State Innovation Partner
        </text>
      </svg>
    ),
  },
];

function CollaborationsTrack({ suffix }: { suffix: string }) {
  return (
    <div className="flex items-stretch gap-4 pr-4">
      {COLLABORATION_PARTNERS.map((partner) => (
        <div
          key={`${partner.id}-${suffix}`}
          className="group w-[205px] shrink-0 rounded-xl bg-gradient-to-b from-[#2A1E4D]/45 to-[#0E0B1D]/95 border border-[#3A3A52]/80 hover:border-[#8B7CC7] p-2.5 shadow-md shadow-[#5A3B8C]/20 transition-all duration-200 flex flex-col justify-between"
        >
          {/* High-contrast luminous white stage for official emblems */}
          <div className="h-14 w-full rounded-lg bg-white/95 px-3 py-1.5 flex items-center justify-center overflow-hidden shadow-inner">
            <div className="scale-[0.82] origin-center flex items-center justify-center">
              {partner.renderLogo(suffix)}
            </div>
          </div>

          <div className="pt-2 px-1">
            <div className="font-display font-bold text-xs text-white leading-snug truncate">
              {partner.name}
            </div>
            <div className="text-[10.5px] font-medium text-[#C9C2E3]/80 mt-0.5 truncate">
              {partner.scope}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function PortfolioCollaborationsSection() {
  return (
    <section className="relative py-14 sm:py-16 bg-[#0E0B1D] text-white border-y border-[#3A3A52]/65 overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(65% 65% at 50% 50%, rgba(90, 59, 140, 0.28) 0%, rgba(139, 124, 199, 0.14) 45%, rgba(14, 11, 29, 0) 80%)',
        }}
      />
      <div
        aria-hidden="true"
        className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-[#C9C2E3]/65 to-transparent"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-[#8B7CC7]/65 to-transparent"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-3xl mx-auto text-center mb-8">
          <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C9C2E3]/80 mb-3">
            Strategic Collaborations
          </div>
          <h2 className="font-display font-bold text-2xl sm:text-4xl tracking-tight text-white">
            With Acknowledgement &amp;{' '}
            <span className="bg-gradient-to-r from-[#C9C2E3] via-[#8B7CC7] to-white bg-clip-text text-transparent">
              Institutional Support
            </span>
          </h2>
        </div>

        {/* Compact Continuous Logo Carousel Container */}
        <div className="relative rounded-2xl border border-[#8B7CC7]/35 bg-gradient-to-b from-[#2A1E4D]/65 to-[#0E0B1D]/95 py-4 shadow-xl shadow-[#5A3B8C]/25 overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-12 sm:w-20 bg-gradient-to-r from-[#0E0B1D] to-transparent z-10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-12 sm:w-20 bg-gradient-to-l from-[#0E0B1D] to-transparent z-10"
          />

          <div className="flex w-max animate-marquee items-stretch">
            <CollaborationsTrack suffix="track-a" />
            <CollaborationsTrack suffix="track-b" />
          </div>
        </div>
      </div>
    </section>
  );
}

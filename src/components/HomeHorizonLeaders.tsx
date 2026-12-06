import { PORTFOLIO_CLIENTS } from '../data/mindlyftData';

interface HomeHorizonLeadersProps {
  onNavigate: (path: string) => void;
}

export function HomeHorizonLeaders({ onNavigate }: HomeHorizonLeadersProps) {
  const marqueeClients = [...PORTFOLIO_CLIENTS, ...PORTFOLIO_CLIENTS];

  return (
    <section className="relative pt-10 pb-8 sm:pt-12 sm:pb-10 bg-[#0E0B1D] text-white overflow-hidden">
      <div className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 text-center mb-8 sm:mb-10">
        <h2 className="font-display font-bold text-2xl sm:text-4xl tracking-tight text-white mb-2.5">
          Trusted by Industry Leaders
        </h2>
        <p className="text-xs sm:text-sm text-[#C9C2E3]">
          Powering Innovation for Companies Worldwide
        </p>
      </div>

      {/* Horizontal Marquee Positioned Above Luminous Planetary Arc */}
      <div className="relative z-20 max-w-7xl mx-auto overflow-hidden py-2">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-20 sm:w-32 z-30 bg-gradient-to-r from-[#0E0B1D] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-20 sm:w-32 z-30 bg-gradient-to-l from-[#0E0B1D] to-transparent"
        />

        <div className="flex w-max items-center gap-10 sm:gap-14 animate-marquee">
          {marqueeClients.map((client, idx) => (
            <button
              key={`${client.slug}-${idx}`}
              type="button"
              onClick={() => onNavigate(`/case-studies/${client.slug}`)}
              className="group inline-flex items-center gap-3 px-4 py-2 rounded-full border border-[#3A3A52]/65 bg-[#2A1E4D]/35 hover:bg-[#5A3B8C]/45 hover:border-[#8B7CC7] transition-all shrink-0 cursor-pointer"
            >
              <span className="w-7 h-7 rounded-full bg-white flex items-center justify-center p-1 overflow-hidden shrink-0">
                <img
                  src={client.logo}
                  alt={client.name}
                  className="w-full h-full object-contain"
                />
              </span>
              <span className="font-display font-semibold text-sm sm:text-base text-[#C9C2E3] group-hover:text-white whitespace-nowrap transition-colors">
                {client.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Luminous Curved Planet Horizon Arc */}
      <div aria-hidden="true" className="relative w-full h-16 sm:h-20 overflow-hidden mt-1">
        {/* Ambient Violet Dome Glow */}
        <div
          className="absolute left-1/2 -translate-x-1/2 top-3 w-[150%] sm:w-[130%] h-[420px] rounded-[100%] border-t border-[#8B7CC7]/80"
          style={{
            background:
              'radial-gradient(ellipse 60% 24% at 50% 0%, rgba(139, 124, 199, 0.38) 0%, rgba(90, 59, 140, 0.16) 34%, rgba(14, 11, 29, 0.96) 72%)',
            boxShadow: '0 -12px 54px -6px rgba(139, 124, 199, 0.55)',
          }}
        />
      </div>
    </section>
  );
}

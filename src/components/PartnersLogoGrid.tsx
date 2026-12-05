const TRUSTED_PARTNERS = [
  'Colega AI',
  'DermaSpace',
  'VRAMP Automations',
  'StelonWild',
  'Stelloworks',
  'Clevrr AI',
  'DevionX',
  'Rovel Drives',
  'Prakior',
  'EZ',
] as const;

function TrustedPartnerTrack({ suffix }: { suffix: string }) {
  return (
    <div className="flex items-center gap-10 sm:gap-14 pr-10 sm:pr-14">
      {TRUSTED_PARTNERS.map((name) => (
        <span
          key={`${name}-${suffix}`}
          className="font-display font-bold text-base sm:text-xl tracking-[-0.025em] text-white/55 hover:text-white/90 transition-colors whitespace-nowrap shrink-0 select-none"
        >
          {name}
        </span>
      ))}
    </div>
  );
}

export function PartnersLogoGrid() {
  return (
    <div className="flex-1 min-w-0 relative overflow-hidden py-1">
      {/* Seamless dark edge fade masks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-20 bg-gradient-to-r from-[#03040D] to-transparent z-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-20 bg-gradient-to-l from-[#03040D] to-transparent z-10"
      />

      <div className="flex w-max animate-marquee items-center">
        <TrustedPartnerTrack suffix="a" />
        <TrustedPartnerTrack suffix="b" />
      </div>
    </div>
  );
}

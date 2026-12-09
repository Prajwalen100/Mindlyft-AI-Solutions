import { ArrowRight, Calendar, Clock, ExternalLink, MapPin, Quote, Sparkles, User } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import type { CmsSection } from '../types/cms';

interface DynamicSectionRendererProps {
  section: CmsSection;
  onNavigate: (path: string) => void;
  onOpenCollab: (topic?: string) => void;
}

function handleActionLink(
  link: string | undefined,
  onNavigate: (path: string) => void,
  onOpenCollab: (topic?: string) => void
) {
  if (!link) return;
  if (link.startsWith('collab:')) {
    onOpenCollab(link.slice(7).trim() || 'Start a Project');
    return;
  }
  if (link.startsWith('http://') || link.startsWith('https://')) {
    window.open(link, '_blank', 'noopener,noreferrer');
    return;
  }
  if (link.startsWith('#')) {
    const el = document.getElementById(link.slice(1));
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  onNavigate(link);
}

export function getSectionVisibilityClass(section: CmsSection): string {
  if (!section.isVisible) return 'hidden';
  if (section.desktopVisible && section.mobileVisible) return '';
  if (section.desktopVisible && !section.mobileVisible) return 'hidden md:block';
  if (!section.desktopVisible && section.mobileVisible) return 'block md:hidden';
  return 'hidden';
}

export function getSectionBackgroundStyle(section: CmsSection): React.CSSProperties | undefined {
  const c = section.content || {};
  const bgType = String(c.bgType || 'default');
  if (bgType === 'color' && typeof c.bgColor === 'string' && c.bgColor) {
    return { backgroundColor: c.bgColor };
  }
  if (bgType === 'gradient' && typeof c.bgGradient === 'string' && c.bgGradient) {
    return { background: c.bgGradient };
  }
  if (bgType === 'image' && typeof c.bgImage === 'string' && c.bgImage) {
    return {
      backgroundImage: `linear-gradient(rgba(6,9,30,0.72), rgba(6,9,30,0.78)), url("${c.bgImage}")`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
    };
  }
  return undefined;
}

export function DynamicSectionRenderer({
  section,
  onNavigate,
  onOpenCollab,
}: DynamicSectionRendererProps) {
  const { cms } = useCms();
  const visClass = getSectionVisibilityClass(section);
  if (visClass === 'hidden') return null;

  const c = section.content || {};
  const align = String(c.alignment || 'left');
  const alignCls =
    align === 'center' ? 'text-center items-center mx-auto' : align === 'right' ? 'text-right items-end ml-auto' : 'text-left items-start';
  const customStyle = getSectionBackgroundStyle(section);
  const highlightText = typeof c.highlightText === 'string' ? c.highlightText : '';
  const primaryBtnText = typeof c.primaryButtonText === 'string' ? c.primaryButtonText : '';
  const primaryBtnLink = typeof c.primaryButtonLink === 'string' ? c.primaryButtonLink : '';
  const secondaryBtnText = typeof c.secondaryButtonText === 'string' ? c.secondaryButtonText : '';
  const secondaryBtnLink = typeof c.secondaryButtonLink === 'string' ? c.secondaryButtonLink : '';
  const imageUrl = typeof c.image === 'string' ? c.image : '';
  const videoUrl = typeof c.videoUrl === 'string' ? c.videoUrl : '';

  const renderButtons = (centerIfCentered = false) => {
    if (!primaryBtnText && !secondaryBtnText) return null;
    return (
      <div
        className={`mt-7 flex flex-wrap gap-3.5 ${
          centerIfCentered || align === 'center'
            ? 'justify-center'
            : align === 'right'
              ? 'justify-end'
              : 'justify-start'
        }`}
      >
        {primaryBtnText && (
          <button
            type="button"
            onClick={() => handleActionLink(primaryBtnLink || 'collab:General Inquiry', onNavigate, onOpenCollab)}
            className="btn-shimmer inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-ml-brand to-ml-brand-alt shadow-lg shadow-ml-brand/30 hover:brightness-110 transition-all cursor-pointer"
          >
            <span>{primaryBtnText}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
        {secondaryBtnText && (
          <button
            type="button"
            onClick={() => handleActionLink(secondaryBtnLink || '/portfolio', onNavigate, onOpenCollab)}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-white border border-white/25 bg-white/10 hover:bg-white/20 transition-all cursor-pointer"
          >
            <span>{secondaryBtnText}</span>
          </button>
        )}
      </div>
    );
  };

  switch (section.sectionType) {
    case 'hero': {
      return (
        <section
          id={section.sectionKey}
          style={
            customStyle || {
              background:
                'radial-gradient(70% 70% at 70% 45%, rgba(68,127,231,0.22) 0%, rgba(95,55,215,0.16) 45%, #050714 85%)',
            }
          }
          className={`${visClass} relative pt-32 pb-20 sm:pt-36 sm:pb-24 bg-[#050714] text-white border-b border-white/10 overflow-hidden`}
        >
          <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
            <div className={`max-w-3xl flex flex-col ${alignCls}`}>
              {section.subheading && (
                <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#7DD3FC] mb-4">
                  <Sparkles className="w-3.5 h-3.5" />
                  {section.subheading}
                </span>
              )}
              <h1 className="font-display font-extrabold text-3xl sm:text-5xl lg:text-[54px] leading-[1.08] tracking-tight text-white mb-5">
                {section.title}{' '}
                {highlightText && (
                  <span className="bg-gradient-to-r from-[#38BDF8] via-ml-brand-alt to-[#8D6BFF] bg-clip-text text-transparent">
                    {highlightText}
                  </span>
                )}
              </h1>
              {section.description && (
                <p className="text-base sm:text-lg text-[#C7D3F2] leading-relaxed max-w-2xl">
                  {section.description}
                </p>
              )}
              {renderButtons()}
            </div>
          </div>
        </section>
      );
    }

    case 'image_text': {
      const imageRight = c.imagePosition !== 'left';
      return (
        <section
          id={section.sectionKey}
          style={customStyle}
          className={`${visClass} py-20 bg-[#070A1A] text-white border-b border-white/10`}
        >
          <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className={`lg:col-span-6 ${imageRight ? 'lg:order-1' : 'lg:order-2'}`}>
              {section.subheading && (
                <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6EE7FF] mb-3">
                  {section.subheading}
                </div>
              )}
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white mb-4">
                {section.title}{' '}
                {highlightText && (
                  <span className="bg-gradient-to-r from-ml-brand to-ml-brand-alt bg-clip-text text-transparent">
                    {highlightText}
                  </span>
                )}
              </h2>
              {section.description && (
                <p className="text-sm sm:text-base text-[#C4CDE6] leading-relaxed whitespace-pre-line">
                  {section.description}
                </p>
              )}
              {renderButtons()}
            </div>
            <div className={`lg:col-span-6 ${imageRight ? 'lg:order-2' : 'lg:order-1'}`}>
              {imageUrl ? (
                <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-white/15 bg-[#0B102A] shadow-2xl">
                  <img src={imageUrl} alt={section.title} className="w-full h-full object-cover" />
                </div>
              ) : (
                <div className="aspect-[4/3] rounded-2xl border border-dashed border-white/20 bg-white/[0.03] flex items-center justify-center text-xs text-white/50">
                  No image selected
                </div>
              )}
            </div>
          </div>
        </section>
      );
    }

    case 'image_gallery': {
      const images = Array.isArray(c.images) ? (c.images as Array<string | { url: string; caption?: string }>) : [];
      return (
        <section
          id={section.sectionKey}
          style={customStyle}
          className={`${visClass} py-20 bg-[#06091E] text-white border-b border-white/10`}
        >
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className={`max-w-3xl mb-12 flex flex-col ${alignCls}`}>
              {section.subheading && (
                <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6EE7FF] mb-2">
                  {section.subheading}
                </div>
              )}
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white mb-3">
                {section.title}
              </h2>
              {section.description && (
                <p className="text-sm sm:text-base text-[#B8C4EC]">{section.description}</p>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {images.map((item, idx) => {
                const url = typeof item === 'string' ? item : item.url;
                const caption = typeof item === 'string' ? '' : item.caption || '';
                return (
                  <div
                    key={`${url}-${idx}`}
                    className="rounded-2xl overflow-hidden border border-white/12 bg-white/[0.04]"
                  >
                    <div className="aspect-[4/3] bg-[#0B102A]">
                      <img src={url} alt={caption || section.title} className="w-full h-full object-cover" />
                    </div>
                    {caption && <div className="p-4 text-xs text-white/80">{caption}</div>}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      );
    }

    case 'video': {
      return (
        <section
          id={section.sectionKey}
          style={customStyle}
          className={`${visClass} py-20 bg-[#050714] text-white border-b border-white/10`}
        >
          <div className="max-w-5xl mx-auto px-5 sm:px-8">
            <div className={`max-w-3xl mb-10 flex flex-col ${alignCls}`}>
              {section.subheading && (
                <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7DD3FC] mb-2">
                  {section.subheading}
                </div>
              )}
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white mb-3">
                {section.title}
              </h2>
              {section.description && (
                <p className="text-sm sm:text-base text-[#B8C4EC]">{section.description}</p>
              )}
            </div>
            {videoUrl && (
              <div className="rounded-3xl overflow-hidden border border-white/15 bg-black shadow-2xl">
                <video src={videoUrl} controls className="w-full max-h-[540px] object-contain" />
              </div>
            )}
            {renderButtons()}
          </div>
        </section>
      );
    }

    case 'team_grid': {
      const groupFilter = typeof c.memberGroup === 'string' ? c.memberGroup : '';
      const idFilter = Array.isArray(c.memberIds) ? (c.memberIds as number[]).map(Number) : [];
      const members = (cms?.teamMembers || []).filter((m) => {
        if (idFilter.length > 0) return idFilter.includes(m.id);
        if (groupFilter) return m.group === groupFilter;
        return m.group === section.sectionKey || m.group === section.title;
      });
      const fallbackAll =
        members.length === 0 && !groupFilter && idFilter.length === 0
          ? cms?.teamMembers || []
          : members;

      return (
        <section
          id={section.sectionKey}
          style={customStyle}
          className={`${visClass} py-16 sm:py-20 bg-ml-bg text-white border-b border-white/10`}
        >
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className={`max-w-3xl mb-10 flex flex-col ${alignCls}`}>
              {section.subheading && (
                <div className="text-xs font-semibold uppercase tracking-[0.16em] text-ml-accent-light mb-2">
                  {section.subheading}
                </div>
              )}
              <h2 className="font-display font-extrabold text-2xl sm:text-4xl text-white mb-3">
                {section.title}
              </h2>
              {section.description && (
                <p className="text-sm sm:text-base text-ml-highlight/85">{section.description}</p>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {fallbackAll.map((m) => (
                <article
                  key={m.id}
                  className="rounded-3xl bg-gradient-to-br from-ml-surface to-ml-bg border border-ml-line hover:border-ml-accent-light/70 overflow-hidden shadow-xl shadow-ml-accent/20 transition-all"
                >
                  <div className="h-60 bg-ml-bg overflow-hidden relative">
                    {m.photo ? (
                      <img src={m.photo} alt={m.name} className="w-full h-full object-cover object-top" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-white font-display font-bold text-3xl bg-gradient-to-br from-ml-accent to-ml-accent-light">
                        {m.initials}
                      </div>
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-ml-bg/85 via-transparent to-transparent"
                    />
                  </div>
                  <div className="p-6">
                    <div className="text-xs font-semibold text-ml-accent-light mb-1">{m.role}</div>
                    <h3 className="font-display font-bold text-xl text-white mb-2">{m.name}</h3>
                    <p className="text-xs sm:text-sm text-ml-highlight/85 leading-relaxed line-clamp-3">
                      {m.bio}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case 'product_cards': {
      const products = cms?.products || [];
      return (
        <section
          id={section.sectionKey}
          style={customStyle}
          className={`${visClass} py-20 bg-[#070914] text-white border-b border-white/10`}
        >
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className={`max-w-3xl mb-12 flex flex-col ${alignCls}`}>
              {section.subheading && (
                <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7DD3FC] mb-2">
                  {section.subheading}
                </div>
              )}
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white mb-3">
                {section.title}
              </h2>
              {section.description && (
                <p className="text-sm sm:text-base text-[#B8C4EC]">{section.description}</p>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((p) => (
                <div
                  key={p.id}
                  onClick={() => onNavigate(`/products/${p.slug}`)}
                  className="rounded-2xl border border-white/12 bg-white/[0.04] hover:border-ml-brand-alt/60 p-6 cursor-pointer transition-all"
                >
                  <div className="text-xs font-semibold text-[#6EE7FF] mb-2">{p.category}</div>
                  <h3 className="font-display font-bold text-xl text-white mb-2">{p.name}</h3>
                  <p className="text-sm text-[#B8C4EC] mb-4">{p.shortDescription}</p>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7DD3FC]">
                    Explore Platform <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case 'services_grid': {
      const services = cms?.services || [];
      return (
        <section
          id={section.sectionKey}
          style={customStyle}
          className={`${visClass} py-20 bg-[#070914] text-white border-b border-white/10`}
        >
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className={`max-w-3xl mb-12 flex flex-col ${alignCls}`}>
              {section.subheading && (
                <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7DD3FC] mb-2">
                  {section.subheading}
                </div>
              )}
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white mb-3">
                {section.title}
              </h2>
              {section.description && (
                <p className="text-sm sm:text-base text-[#B8C4EC]">{section.description}</p>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((s) => (
                <div
                  key={s.id}
                  className="rounded-2xl border border-white/12 bg-[#0C1128] p-6 hover:border-ml-brand/60 transition-all"
                >
                  <div className="text-xs font-semibold text-[#98BAFF] mb-2">{s.category}</div>
                  <h3 className="font-display font-bold text-lg text-white mb-2">{s.title}</h3>
                  <p className="text-sm text-[#B5BED2] mb-4">{s.description}</p>
                  <button
                    type="button"
                    onClick={() => onNavigate(s.ctaLink || `/departments/${s.departmentSlug}`)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6EE7FF] hover:text-white cursor-pointer"
                  >
                    <span>{s.ctaText || 'Learn More'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case 'portfolio_grid': {
      const projects = cms?.portfolioProjects || [];
      return (
        <section
          id={section.sectionKey}
          style={customStyle}
          className={`${visClass} py-20 bg-[#06091E] text-white border-b border-white/10`}
        >
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className={`max-w-3xl mb-12 flex flex-col ${alignCls}`}>
              {section.subheading && (
                <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6EE7FF] mb-2">
                  {section.subheading}
                </div>
              )}
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white mb-3">
                {section.title}
              </h2>
              {section.description && (
                <p className="text-sm sm:text-base text-[#B8C4EC]">{section.description}</p>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((p) => (
                <div
                  key={p.id}
                  onClick={() => onNavigate(p.projectLink || `/case-studies/${p.slug}`)}
                  className="rounded-2xl border border-white/12 bg-white/[0.04] hover:border-[#63A2FF]/60 overflow-hidden cursor-pointer transition-all"
                >
                  {p.image && (
                    <div className="h-44 bg-[#0B102A]">
                      <img src={p.image} alt={p.title} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="p-5">
                    <div className="text-xs font-semibold text-[#6EE7FF] mb-1">{p.category}</div>
                    <h3 className="font-display font-bold text-lg text-white mb-2">{p.title}</h3>
                    <p className="text-xs sm:text-sm text-[#B8C4EC] line-clamp-3">{p.summary}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case 'statistics': {
      const stats = Array.isArray(c.metrics)
        ? (c.metrics as Array<{ value: string; label: string; sublabel?: string }>)
        : [];
      return (
        <section
          id={section.sectionKey}
          style={customStyle}
          className={`${visClass} py-16 bg-[#040614] text-white border-b border-white/10`}
        >
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className={`max-w-3xl mb-10 flex flex-col ${alignCls}`}>
              {section.subheading && (
                <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6EE7FF] mb-2">
                  {section.subheading}
                </div>
              )}
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white mb-2">
                {section.title}
              </h2>
              {section.description && (
                <p className="text-sm sm:text-base text-[#B8C4EC]">{section.description}</p>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {stats.map((m, idx) => (
                <div
                  key={`${m.label}-${idx}`}
                  className="rounded-2xl bg-white/[0.04] border border-white/12 p-6 text-center"
                >
                  <div className="font-display font-extrabold text-3xl sm:text-4xl bg-gradient-to-r from-white via-[#C3D7FF] to-[#6EE7FF] bg-clip-text text-transparent">
                    {m.value}
                  </div>
                  <div className="font-display font-bold text-sm text-white mt-1">{m.label}</div>
                  {m.sublabel && <div className="text-xs text-white/60 mt-1">{m.sublabel}</div>}
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case 'testimonials': {
      const reviews = Array.isArray(c.reviews)
        ? (c.reviews as Array<{ name: string; role: string; company?: string; quote: string }>)
        : [];
      return (
        <section
          id={section.sectionKey}
          style={customStyle}
          className={`${visClass} py-20 bg-[#080B1A] text-white border-b border-white/10`}
        >
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className={`max-w-3xl mb-12 flex flex-col ${alignCls}`}>
              {section.subheading && (
                <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7DD3FC] mb-2">
                  {section.subheading}
                </div>
              )}
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white mb-3">
                {section.title}
              </h2>
              {section.description && (
                <p className="text-sm sm:text-base text-[#B8C4EC]">{section.description}</p>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {reviews.map((r, idx) => (
                <div
                  key={`${r.name}-${idx}`}
                  className="rounded-2xl border border-white/12 bg-white/[0.04] p-6 flex flex-col justify-between"
                >
                  <div>
                    <Quote className="w-6 h-6 text-[#6EE7FF] mb-4" />
                    <p className="text-sm text-[#DCE4FF] leading-relaxed mb-5">&ldquo;{r.quote}&rdquo;</p>
                  </div>
                  <div className="pt-4 border-t border-white/10">
                    <div className="font-display font-bold text-sm text-white">{r.name}</div>
                    <div className="text-xs text-[#98BAFF]">
                      {r.role}
                      {r.company ? ` · ${r.company}` : ''}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case 'events_sessions': {
      const events = cms?.eventsSessions || [];
      return (
        <section
          id={section.sectionKey}
          style={customStyle}
          className={`${visClass} py-20 bg-[#070A18] text-white border-t border-white/10`}
        >
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className={`max-w-3xl mb-12 flex flex-col ${alignCls}`}>
              {section.subheading && (
                <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6EE7FF] mb-2">
                  {section.subheading}
                </div>
              )}
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white mb-3">
                {section.title}
              </h2>
              {section.description && (
                <p className="text-sm sm:text-base text-[#B8C4EC]">{section.description}</p>
              )}
            </div>

            {events.length === 0 ? (
              <div className="rounded-2xl border border-white/12 bg-white/[0.03] p-8 text-center text-sm text-white/60">
                No published events or sessions at the moment.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {events.map((ev) => (
                  <article
                    key={ev.id}
                    className="rounded-2xl border border-white/12 bg-gradient-to-b from-[#0E1430] to-[#080B1D] overflow-hidden flex flex-col justify-between hover:border-ml-brand-alt/60 transition-all"
                  >
                    <div>
                      {ev.bannerImage && (
                        <div className="relative h-44 bg-[#0B102A]">
                          <img
                            src={ev.bannerImage}
                            alt={ev.name}
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#06091E]/85 text-[#7DD3FC] border border-white/15">
                            {ev.eventStatus}
                          </span>
                        </div>
                      )}
                      <div className="p-6">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#98BAFF] mb-2">
                          {ev.category}
                        </div>
                        <h3 className="font-display font-bold text-lg text-white mb-2">{ev.name}</h3>
                        <p className="text-xs sm:text-sm text-[#B8C4EC] leading-relaxed mb-4">
                          {ev.description}
                        </p>
                        <div className="space-y-1.5 text-xs text-white/75">
                          {ev.eventDate && (
                            <div className="flex items-center gap-2">
                              <Calendar className="w-3.5 h-3.5 text-[#6EE7FF]" />
                              <span>{ev.eventDate}</span>
                            </div>
                          )}
                          {(ev.startTime || ev.endTime) && (
                            <div className="flex items-center gap-2">
                              <Clock className="w-3.5 h-3.5 text-[#6EE7FF]" />
                              <span>
                                {ev.startTime}
                                {ev.endTime ? ` – ${ev.endTime}` : ''}
                              </span>
                            </div>
                          )}
                          {ev.location && (
                            <div className="flex items-center gap-2">
                              <MapPin className="w-3.5 h-3.5 text-[#9F85FF]" />
                              <span>{ev.location}</span>
                            </div>
                          )}
                          {ev.speakerName && (
                            <div className="flex items-center gap-2">
                              <User className="w-3.5 h-3.5 text-[#9F85FF]" />
                              <span>Speaker: {ev.speakerName}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    {ev.registrationLink && (
                      <div className="px-6 pb-6 pt-2">
                        <button
                          type="button"
                          onClick={() => handleActionLink(ev.registrationLink, onNavigate, onOpenCollab)}
                          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold text-white bg-gradient-to-r from-ml-brand to-ml-brand-alt hover:brightness-110 transition-all cursor-pointer"
                        >
                          <span>Register / Details</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
            {renderButtons()}
          </div>
        </section>
      );
    }

    case 'cta':
    case 'contact': {
      return (
        <section
          id={section.sectionKey}
          style={customStyle}
          className={`${visClass} py-20 bg-[#06091E] text-white border-t border-white/10`}
        >
          <div className={`max-w-4xl mx-auto px-5 sm:px-8 flex flex-col ${alignCls}`}>
            {section.subheading && (
              <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7DD3FC] mb-3">
                {section.subheading}
              </div>
            )}
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white mb-4">
              {section.title}{' '}
              {highlightText && (
                <span className="bg-gradient-to-r from-ml-brand to-ml-brand-alt bg-clip-text text-transparent">
                  {highlightText}
                </span>
              )}
            </h2>
            {section.description && (
              <p className="text-sm sm:text-base text-[#B8C4EC] max-w-2xl leading-relaxed">
                {section.description}
              </p>
            )}
            {renderButtons(true)}
          </div>
        </section>
      );
    }

    case 'custom_html': {
      const html = typeof c.customHtml === 'string' ? c.customHtml : '';
      return (
        <section id={section.sectionKey} style={customStyle} className={`${visClass} py-12 bg-[#070A1A] text-white`}>
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            {section.title && (
              <h2 className="font-display font-bold text-2xl text-white mb-4">{section.title}</h2>
            )}
            <div dangerouslySetInnerHTML={{ __html: html }} />
          </div>
        </section>
      );
    }

    case 'text_content':
    default: {
      return (
        <section
          id={section.sectionKey}
          style={customStyle}
          className={`${visClass} py-16 sm:py-20 bg-[#080B1A] text-white border-b border-white/10`}
        >
          <div className={`max-w-5xl mx-auto px-5 sm:px-8 flex flex-col ${alignCls}`}>
            {section.subheading && (
              <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7DD3FC] mb-3">
                {section.subheading}
              </div>
            )}
            <h2 className="font-display font-extrabold text-2xl sm:text-4xl text-white mb-4">
              {section.title}{' '}
              {highlightText && (
                <span className="bg-gradient-to-r from-ml-brand to-ml-brand-alt bg-clip-text text-transparent">
                  {highlightText}
                </span>
              )}
            </h2>
            {section.description && (
              <p className="text-sm sm:text-base text-[#C4CDE6] leading-relaxed whitespace-pre-line max-w-3xl">
                {section.description}
              </p>
            )}
            {renderButtons()}
          </div>
        </section>
      );
    }
  }
}

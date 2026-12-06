import { useEffect, useRef, useState, type ComponentType } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Box,
  BrainCircuit,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Code2,
  Cpu,
  Layers,
  Plane,
  ShieldCheck,
  Smartphone,
  Wrench,
} from 'lucide-react';
import { DEPARTMENTS } from '../data/mindlyftData';
import { LAB_3D_MEDIA, LAB_DETAIL_COPY, LAB_STAGE_TITLES } from '../data/rndVisuals';

interface DepartmentDetailPageProps {
  slug: string;
  onNavigate: (path: string) => void;
  onOpenCollab: (topic?: string) => void;
}

function getLabIcon(slug: string): ComponentType<{ className?: string }> {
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
}

function VioletDetailImage({
  src,
  alt,
  title,
  className = '',
}: {
  src: string;
  alt: string;
  title: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#2A1E4D] via-[#5A3B8C]/45 to-[#0E0B1D] p-6 text-center ${className}`}
      >
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#5A3B8C] to-[#8B7CC7] text-white flex items-center justify-center mb-3 shadow-lg shadow-[#5A3B8C]/40">
          <Cpu className="w-6 h-6" />
        </div>
        <span className="text-sm font-semibold text-[#C9C2E3]">{title}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

/* Futuristic 6-color atmospheric canvas matching screen recording hero & horizon stages */
function LabAtmosphereCanvas({ mode = 'hero' }: { mode?: 'hero' | 'horizon' }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let visible = true;

    const particles = Array.from({ length: mode === 'hero' ? 90 : 120 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.6 + Math.random() * 1.7,
      speed: 0.03 + Math.random() * 0.1,
      phase: Math.random() * Math.PI * 2,
    }));

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    if (canvas.parentElement) observer.observe(canvas.parentElement);

    const draw = (now: number) => {
      const t = now * 0.001;
      ctx.clearRect(0, 0, width, height);

      if (mode === 'hero') {
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          const baseY = height * (0.4 + i * 0.15);
          for (let x = 0; x <= width; x += 28) {
            const p = x / Math.max(1, width);
            const y =
              baseY +
              Math.sin(p * 4.2 + t * (0.35 + i * 0.1) + i) * 30 +
              Math.cos(p * 2.5 - t * 0.25) * 16;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle =
            i === 1 ? 'rgba(201, 194, 227, 0.16)' : 'rgba(139, 124, 199, 0.18)';
          ctx.lineWidth = i === 1 ? 1.5 : 1;
          ctx.stroke();
        }
      } else {
        const horizonY = height * 0.68;
        const cx = width * 0.5;
        for (let i = -12; i <= 12; i++) {
          ctx.strokeStyle = 'rgba(139, 124, 199, 0.14)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(cx + i * 28, horizonY);
          ctx.lineTo(cx + i * 165, height);
          ctx.stroke();
        }
        const phase = prefersReduced ? 0 : (t * 0.38) % 1;
        for (let r = 0; r < 7; r++) {
          const p = (r + phase) / 7;
          const y = horizonY + Math.pow(p, 2) * (height - horizonY);
          ctx.strokeStyle = `rgba(139, 124, 199, ${Math.sin(p * Math.PI) * 0.24})`;
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
          ctx.stroke();
        }
      }

      particles.forEach((p, idx) => {
        const px = ((p.x + (prefersReduced ? 0 : t * p.speed * 0.14)) % 1) * width;
        const py = p.y * height;
        const pulse = 0.45 + 0.55 * Math.sin(t * 2.1 + p.phase);
        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fillStyle =
          idx % 2 === 0
            ? `rgba(201, 194, 227, ${0.42 * pulse})`
            : `rgba(139, 124, 199, ${0.45 * pulse})`;
        ctx.fill();
      });

      if (!prefersReduced && visible) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw(performance.now());
    if (!prefersReduced) {
      rafId = window.requestAnimationFrame(draw);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      observer.disconnect();
    };
  }, [mode, prefersReduced]);

  return <canvas ref={canvasRef} aria-hidden="true" className="w-full h-full block" />;
}

export function DepartmentDetailPage({
  slug,
  onNavigate,
  onOpenCollab,
}: DepartmentDetailPageProps) {
  const prefersReduced = useReducedMotion();
  const department = DEPARTMENTS.find((d) => d.slug === slug) || DEPARTMENTS[0];
  const otherDepartments = DEPARTMENTS.filter((d) => d.slug !== department.slug);

  const labHeroImg = LAB_3D_MEDIA[department.slug] ?? department.image;
  const labSecondaryImg = department.image;
  const stageTitle = LAB_STAGE_TITLES[department.slug] ?? department.title.toUpperCase();
  const detailCopy = LAB_DETAIL_COPY[department.slug] ?? LAB_DETAIL_COPY['ai-lab'];
  const LabIcon = getLabIcon(department.slug);

  // Horizontal Track Carousel across this lab's focus areas
  const [trackIdx, setTrackIdx] = useState(0);
  const [trackPaused, setTrackPaused] = useState(false);

  useEffect(() => {
    setTrackIdx(0);
    setTrackPaused(false);
  }, [slug]);

  useEffect(() => {
    if (prefersReduced || trackPaused) return;
    const timer = window.setInterval(() => {
      setTrackIdx((prev) => (prev + 1) % department.focusAreas.length);
    }, 3800);
    return () => window.clearInterval(timer);
  }, [prefersReduced, trackPaused, department.focusAreas.length]);

  // Scroll-driven motion refs for Exploded Layer & Horizon Scan Stage
  const techSectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: techProgress } = useScroll({
    target: techSectionRef,
    offset: ['start end', 'end start'],
  });
  const layeredTopY = useTransform(techProgress, [0, 1], ['26px', '-26px']);
  const macroZoomScale = useTransform(techProgress, [0, 0.5, 1], [0.95, 1.04, 0.98]);

  const horizonRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: horizonProgress } = useScroll({
    target: horizonRef,
    offset: ['start end', 'end start'],
  });
  const craftFlightX = useTransform(horizonProgress, [0, 1], ['-5%', '6%']);
  const craftFlightY = useTransform(horizonProgress, [0, 0.5, 1], ['16px', '-14px', '10px']);

  const visibleTracks = [0, 1, 2].map((offset) => {
    const idx = (trackIdx + offset) % department.focusAreas.length;
    return {
      idx,
      label: department.focusAreas[idx],
      image: idx % 2 === 0 ? labHeroImg : labSecondaryImg,
    };
  });

  return (
    <div className="bg-[#0E0B1D] text-white overflow-x-clip">
      {/* 1. FUTURISTIC LAB HERO (VIDEO 00:00-00:01) WITH PARTICULAR LAB 3D IMAGE */}
      <section className="relative pt-28 pb-20 sm:pt-32 sm:pb-24 bg-[#0E0B1D] border-b border-[#3A3A52]/70 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[960px] h-[440px] rounded-full blur-3xl opacity-35"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(139, 124, 199, 0.42) 0%, rgba(90, 59, 140, 0.28) 45%, rgba(14, 11, 29, 0) 80%)',
          }}
        />
        <div className="absolute inset-0 pointer-events-none opacity-85">
          <LabAtmosphereCanvas mode="hero" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
          <button
            type="button"
            onClick={() => onNavigate('/rd')}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#C9C2E3] hover:text-white mb-8 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All R&amp;D Labs</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#C9C2E3] mb-3">
                <LabIcon className="w-4 h-4 text-[#8B7CC7]" />
                <span>{detailCopy.heroKicker}</span>
              </div>

              <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-[3.6rem] uppercase leading-[1.02] tracking-tight text-white text-balance mb-4">
                {stageTitle}
              </h1>

              <p className="font-display font-semibold text-lg sm:text-xl text-[#8B7CC7] leading-snug mb-4">
                {department.tagline}
              </p>

              <p className="text-sm sm:text-base text-[#C9C2E3]/90 leading-relaxed mb-8">
                {department.longDescription}
              </p>

              <div className="flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onOpenCollab(`${department.title} Project`)}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-xs sm:text-sm font-bold uppercase tracking-wider text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] hover:brightness-110 shadow-[0_0_28px_-4px_rgba(139,124,199,0.75)] transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Start {department.title} Project</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/services')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-xs sm:text-sm font-semibold text-white border border-[#8B7CC7]/50 bg-[#2A1E4D]/60 hover:bg-[#5A3B8C]/50 hover:border-[#C9C2E3] transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Explore Capabilities</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <motion.div
                animate={prefersReduced ? undefined : { y: [0, -10, 0] }}
                transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
                className="relative rounded-3xl overflow-hidden border border-[#8B7CC7]/50 bg-[#0E0B1D] aspect-[4/3] shadow-[0_28px_80px_-16px_rgba(90,59,140,0.65)]"
              >
                <div
                  aria-hidden="true"
                  className="absolute top-0 inset-x-10 h-[2px] z-10 bg-gradient-to-r from-transparent via-[#C9C2E3]/80 to-transparent"
                />
                <VioletDetailImage
                  src={labHeroImg}
                  alt={`${department.title} 3D laboratory model`}
                  title={department.title}
                  className="w-full h-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E0B1D]/85 via-transparent to-transparent"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-10 bottom-0 h-12 bg-gradient-to-t from-[#8B7CC7]/40 to-transparent blur-xl"
                />
                <div className="absolute inset-x-6 bottom-5 flex items-center justify-between gap-4 text-xs text-[#C9C2E3]">
                  <span className="font-semibold text-white">{department.title} Division</span>
                  <span>
                    {department.index} · {department.focusAreas.length} Research Tracks
                  </span>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. THREE GLOWING BLUEPRINT CARDS (MATCHING VIDEO 00:00 LAB CARDS) */}
      <section className="relative py-20 sm:py-24 bg-[#0E0B1D] overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[320px] rounded-full blur-3xl opacity-25"
          style={{
            background: 'radial-gradient(circle, #5A3B8C 0%, #2A1E4D 55%, transparent 76%)',
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-10">
            <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C9C2E3]/80 mb-2">
              Division Blueprint
            </div>
            <h2 className="font-display font-extrabold text-2xl sm:text-4xl uppercase tracking-tight text-white">
              Research Scope, Outputs &amp; Standards
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <article className="group relative h-full rounded-2xl border border-[#3A3A52] hover:border-[#8B7CC7] bg-gradient-to-b from-[#2A1E4D]/65 via-[#181235]/90 to-[#0E0B1D] p-7 transition-all duration-300 shadow-[0_18px_48px_-16px_rgba(90,59,140,0.45)] overflow-hidden">
              <div
                aria-hidden="true"
                className="absolute top-0 inset-x-8 h-[1px] bg-gradient-to-r from-transparent via-[#C9C2E3]/70 to-transparent"
              />
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#5A3B8C] to-[#8B7CC7] text-white flex items-center justify-center mb-5 shadow-md shadow-[#5A3B8C]/45">
                <Cpu className="w-5 h-5" />
              </div>
              <div className="text-xs font-semibold text-[#8B7CC7] mb-1">
                01 · Research &amp; Build
              </div>
              <h3 className="font-display font-bold text-xl text-white mb-4">
                Core Focus Areas
              </h3>
              <ul className="space-y-3 text-sm text-[#C9C2E3]/90">
                {department.focusAreas.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#8B7CC7] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>

            <article className="group relative h-full rounded-2xl border border-[#3A3A52] hover:border-[#8B7CC7] bg-gradient-to-b from-[#2A1E4D]/65 via-[#181235]/90 to-[#0E0B1D] p-7 transition-all duration-300 shadow-[0_18px_48px_-16px_rgba(90,59,140,0.45)] overflow-hidden">
              <div
                aria-hidden="true"
                className="absolute top-0 inset-x-8 h-[1px] bg-gradient-to-r from-transparent via-[#C9C2E3]/70 to-transparent"
              />
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#5A3B8C] to-[#8B7CC7] text-white flex items-center justify-center mb-5 shadow-md shadow-[#5A3B8C]/45">
                <Layers className="w-5 h-5" />
              </div>
              <div className="text-xs font-semibold text-[#8B7CC7] mb-1">
                02 · Production Outputs
              </div>
              <h3 className="font-display font-bold text-xl text-white mb-4">
                Typical Deliverables
              </h3>
              <ul className="space-y-3 text-sm text-[#C9C2E3]/90">
                {department.deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#C9C2E3] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>

            <article className="group relative h-full rounded-2xl border border-[#3A3A52] hover:border-[#8B7CC7] bg-gradient-to-b from-[#2A1E4D]/65 via-[#181235]/90 to-[#0E0B1D] p-7 transition-all duration-300 shadow-[0_18px_48px_-16px_rgba(90,59,140,0.45)] overflow-hidden">
              <div
                aria-hidden="true"
                className="absolute top-0 inset-x-8 h-[1px] bg-gradient-to-r from-transparent via-[#C9C2E3]/70 to-transparent"
              />
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#5A3B8C] to-[#8B7CC7] text-white flex items-center justify-center mb-5 shadow-md shadow-[#5A3B8C]/45">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="text-xs font-semibold text-[#8B7CC7] mb-1">
                03 · Reliability Standards
              </div>
              <h3 className="font-display font-bold text-xl text-white mb-4">
                Architecture Principles
              </h3>
              <ul className="space-y-3 text-sm text-[#C9C2E3]/90">
                {department.architectureHighlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#8B7CC7] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </div>
      </section>

      {/* 3. VIDEO 00:02: LAYERED LAB ARCHITECTURE BANNER + INTELLIGENT TECHNOLOGY SPLIT */}
      <section
        ref={techSectionRef}
        className="relative py-20 sm:py-24 bg-[#0E0B1D] border-t border-[#3A3A52]/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-12">
          {/* Scroll-Driven Layered Hardware / Lab Architecture Banner */}
          <motion.div
            style={prefersReduced ? undefined : { y: layeredTopY }}
            className="relative rounded-3xl overflow-hidden border border-[#3A3A52]/90 bg-gradient-to-b from-[#2A1E4D]/55 to-[#0E0B1D] h-56 sm:h-72 shadow-xl shadow-[#5A3B8C]/30"
          >
            <VioletDetailImage
              src={labSecondaryImg}
              alt={`${department.title} system architecture`}
              title={department.title}
              className="w-full h-full object-cover opacity-90"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#0E0B1D]/90 via-[#0E0B1D]/35 to-[#0E0B1D]/80"
            />
            <div className="absolute inset-0 flex items-center px-6 sm:px-10">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C9C2E3]/80 mb-1.5">
                  Modular Engineering Stack
                </div>
                <div className="font-display font-bold text-xl sm:text-3xl text-white">
                  {department.title} · {detailCopy.stackTags.join(' · ')}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Bottom Split: Giant Uppercase INTELLIGENT ... + Macro Zoomed Lab Render */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5">
              <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C9C2E3]/80 mb-3">
                Core R&amp;D Architecture
              </div>
              <h2 className="font-display font-extrabold text-4xl sm:text-5xl uppercase tracking-tight leading-[0.98] text-white mb-5">
                {detailCopy.techHeadlineLead}{' '}
                <span className="bg-gradient-to-r from-[#C9C2E3] via-[#8B7CC7] to-white bg-clip-text text-transparent">
                  {detailCopy.techHeadlineAccent}
                </span>
              </h2>
              <p className="text-sm sm:text-base text-[#C9C2E3]/85 leading-relaxed mb-7">
                {detailCopy.techDescription}
              </p>

              <div className="grid grid-cols-2 gap-3">
                {detailCopy.stackTags.map((tag, i) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => onOpenCollab(`${department.title}: ${tag}`)}
                    className="px-4 py-3 rounded-xl border border-[#3A3A52]/90 bg-[#2A1E4D]/40 hover:border-[#8B7CC7] hover:bg-[#5A3B8C]/45 text-left text-xs font-semibold text-[#C9C2E3] hover:text-white transition-all cursor-pointer flex items-center justify-between"
                  >
                    <span className="truncate">
                      0{i + 1} · {tag}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#8B7CC7] shrink-0" />
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7">
              <motion.div
                style={prefersReduced ? undefined : { scale: macroZoomScale }}
                className="relative aspect-[16/10] rounded-3xl overflow-hidden border border-[#8B7CC7]/45 bg-[#0E0B1D] shadow-[0_26px_70px_-14px_rgba(90,59,140,0.55)]"
              >
                <VioletDetailImage
                  src={labHeroImg}
                  alt={`${department.title} core macro system`}
                  title={department.title}
                  className="w-full h-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#0E0B1D]/60 via-transparent to-[#8B7CC7]/15"
                />
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. VIDEO 00:03-00:04: HORIZONTAL APPLICATIONS CAROUSEL FOR THIS LAB */}
      <section className="relative py-20 sm:py-24 bg-[#0E0B1D] border-t border-[#3A3A52]/70 overflow-hidden">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C9C2E3]/80 mb-1.5">
                {department.title} Applications
              </div>
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl uppercase tracking-tight text-white">
                Specialized Focus Tracks
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onOpenCollab(`${department.title} Consultation`)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C9C2E3] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Request Technical Demo</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="relative">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <AnimatePresence mode="popLayout" initial={false}>
                {visibleTracks.map((item) => (
                  <motion.button
                    key={`${item.idx}-${item.label}`}
                    layout
                    type="button"
                    initial={prefersReduced ? false : { opacity: 0, x: 40 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={prefersReduced ? undefined : { opacity: 0, x: -40 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    onClick={() => onOpenCollab(`${department.title}: ${item.label}`)}
                    className="group relative aspect-[4/3] rounded-2xl overflow-hidden border border-[#3A3A52]/90 hover:border-[#8B7CC7] text-left bg-[#0E0B1D] shadow-xl shadow-[#5A3B8C]/35 cursor-pointer"
                  >
                    <VioletDetailImage
                      src={item.image}
                      alt={item.label}
                      title={item.label}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#0E0B1D] via-[#0E0B1D]/55 to-[#2A1E4D]/20"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-6">
                      <div className="text-xs font-semibold text-[#8B7CC7] mb-1">
                        Track 0{item.idx + 1} · {department.title}
                      </div>
                      <h3 className="font-display font-extrabold text-lg sm:text-xl text-white leading-snug">
                        {item.label}
                      </h3>
                    </div>
                  </motion.button>
                ))}
              </AnimatePresence>
            </div>

            <button
              type="button"
              aria-label="Previous focus track"
              onClick={() => {
                setTrackPaused(true);
                setTrackIdx(
                  (prev) => (prev - 1 + department.focusAreas.length) % department.focusAreas.length
                );
              }}
              className="hidden lg:flex absolute -left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full border border-[#8B7CC7]/60 bg-[#2A1E4D]/90 hover:bg-[#5A3B8C] text-white items-center justify-center shadow-lg transition-all cursor-pointer z-10"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              aria-label="Next focus track"
              onClick={() => {
                setTrackPaused(true);
                setTrackIdx((prev) => (prev + 1) % department.focusAreas.length);
              }}
              className="hidden lg:flex absolute -right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full border border-[#8B7CC7]/60 bg-[#2A1E4D]/90 hover:bg-[#5A3B8C] text-white items-center justify-center shadow-lg transition-all cursor-pointer z-10"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </section>

      {/* 5. VIDEO 00:05: BEYOND THE HORIZON — PARTICULAR LAB MODEL + LASER SCAN BEAM */}
      <section
        ref={horizonRef}
        className="relative py-20 sm:py-24 bg-[#0E0B1D] border-t border-[#3A3A52]/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="mb-6">
            <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C9C2E3]/80 mb-1.5">
              {detailCopy.horizonKicker}
            </div>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl uppercase tracking-tight text-white">
              {detailCopy.horizonTitle}
            </h2>
          </div>

          <div className="relative h-[380px] sm:h-[480px] rounded-3xl overflow-hidden border border-[#8B7CC7]/45 bg-[#0E0B1D] shadow-2xl shadow-[#5A3B8C]/40">
            <div className="absolute inset-0 pointer-events-none">
              <LabAtmosphereCanvas mode="horizon" />
            </div>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(60% 60% at 38% 46%, rgba(139, 124, 199, 0.28) 0%, rgba(90, 59, 140, 0.22) 42%, rgba(14, 11, 29, 0.9) 85%)',
              }}
            />

            <motion.div
              style={prefersReduced ? undefined : { x: craftFlightX, y: craftFlightY }}
              className="relative z-10 w-full h-full flex items-center justify-center px-6"
            >
              <div className="relative w-full max-w-2xl aspect-[16/9] rounded-2xl overflow-hidden border border-[#8B7CC7]/45 shadow-[0_30px_80px_-14px_rgba(90,59,140,0.65)]">
                <VioletDetailImage
                  src={labHeroImg}
                  alt={`${department.title} precision Horizon projection`}
                  title={department.title}
                  className="w-full h-full object-cover"
                />
                {!prefersReduced && (
                  <motion.div
                    aria-hidden="true"
                    animate={{ opacity: [0.35, 0.95, 0.35], rotate: [-28, -22, -28] }}
                    transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
                    className="pointer-events-none absolute left-1/2 top-[56%] w-[2px] h-[260px] origin-top bg-gradient-to-b from-white via-[#C9C2E3] to-transparent shadow-[0_0_16px_4px_rgba(201,194,227,0.65)]"
                  />
                )}
              </div>
            </motion.div>

            <div className="absolute inset-x-6 bottom-5 z-20 flex items-center justify-between gap-4">
              <p className="text-xs sm:text-sm text-[#C9C2E3] max-w-lg">
                {detailCopy.horizonCaption}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. VIDEO 00:06-00:07: PREMIUM CTA + EXPLORE OTHER 6 LABS */}
      <section className="relative py-20 sm:py-24 bg-[#0E0B1D] border-t border-[#3A3A52]/70 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(60% 60% at 74% 50%, rgba(90, 59, 140, 0.32) 0%, rgba(42, 30, 77, 0.25) 45%, rgba(14, 11, 29, 0) 80%)',
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 space-y-20">
          <div className="rounded-3xl border border-[#8B7CC7]/45 bg-gradient-to-br from-[#2A1E4D]/75 via-[#171133]/92 to-[#0E0B1D]/98 p-7 sm:p-12 shadow-2xl shadow-[#5A3B8C]/40 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6">
              <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C9C2E3] mb-3">
                Collaborate With {department.title}
              </div>
              <h2 className="font-display font-extrabold text-3xl sm:text-5xl uppercase tracking-tight leading-[1.02] text-white mb-4">
                {detailCopy.ctaTitleLead}{' '}
                <span className="bg-gradient-to-r from-[#C9C2E3] via-[#8B7CC7] to-white bg-clip-text text-transparent">
                  {detailCopy.ctaTitleAccent}
                </span>
              </h2>
              <p className="text-sm sm:text-base text-[#C9C2E3]/85 leading-relaxed mb-7">
                Work directly with MindLyft AI’s {department.title} engineers from research
                validation and architecture design to production rollout.
              </p>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onOpenCollab(`${department.title} R&D Collaboration`)}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-xs sm:text-sm font-bold uppercase tracking-wider text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] hover:brightness-110 shadow-[0_0_28px_-4px_rgba(139,124,199,0.75)] transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Start {department.title} Project</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/rd')}
                  className="px-6 py-3.5 rounded-full text-xs sm:text-sm font-semibold text-white border border-[#8B7CC7]/50 bg-[#2A1E4D]/60 hover:bg-[#5A3B8C]/50 hover:border-[#C9C2E3] transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  All 7 R&amp;D Labs
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <motion.div
                animate={prefersReduced ? undefined : { y: [0, -10, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                className="relative aspect-[16/10] rounded-2xl overflow-hidden border border-[#8B7CC7]/50 bg-[#0E0B1D] shadow-[0_24px_65px_-12px_rgba(139,124,199,0.55)]"
              >
                <VioletDetailImage
                  src={labHeroImg}
                  alt={`${department.title} engineering collaboration visual`}
                  title={department.title}
                  className="w-full h-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-10 bottom-0 h-10 bg-gradient-to-t from-[#8B7CC7]/35 to-transparent blur-xl"
                />
              </motion.div>
            </div>
          </div>

          {/* Other 6 R&D Labs Grid */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C9C2E3]/80 mb-1.5">
                  Explore Other Divisions
                </div>
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
                  All MindLyft R&amp;D Labs
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/rd')}
                className="text-xs sm:text-sm font-semibold text-[#C9C2E3] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Back to R&amp;D Overview →
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {otherDepartments.map((d) => {
                const otherImg = LAB_3D_MEDIA[d.slug] ?? d.image;
                return (
                  <article
                    key={d.slug}
                    className="group rounded-2xl bg-gradient-to-b from-[#2A1E4D]/50 via-[#181235]/85 to-[#0E0B1D] border border-[#3A3A52] hover:border-[#8B7CC7] overflow-hidden flex flex-col justify-between transition-colors shadow-lg shadow-[#5A3B8C]/25"
                  >
                    <div>
                      <div className="aspect-[16/10] w-full overflow-hidden bg-[#0E0B1D] relative border-b border-[#3A3A52]/70">
                        <VioletDetailImage
                          src={otherImg}
                          alt={d.title}
                          title={d.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-[#0E0B1D]/80 via-transparent to-transparent"
                        />
                      </div>
                      <div className="p-5">
                        <div className="text-xs font-medium text-[#8B7CC7] mb-1">
                          {d.index} · {d.tagline}
                        </div>
                        <h3 className="font-display font-bold text-lg text-white mb-1.5">
                          {d.title}
                        </h3>
                        <p className="text-xs text-[#C9C2E3]/80 line-clamp-2 leading-relaxed">
                          {d.description}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 pb-5">
                      <button
                        type="button"
                        onClick={() => onNavigate(`/departments/${d.slug}`)}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] hover:brightness-110 transition-all cursor-pointer"
                      >
                        <span>Explore Lab</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

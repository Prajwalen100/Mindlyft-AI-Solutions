import { useEffect, useRef, useState, type ComponentType } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Bot,
  Box,
  BrainCircuit,
  Code2,
  Cpu,
  Plane,
  Smartphone,
  Wrench,
} from 'lucide-react';
import { DEPARTMENTS } from '../data/mindlyftData';
import { LAB_3D_MEDIA, LAB_STAGE_TITLES } from '../data/rndVisuals';

interface RnDPageProps {
  onNavigate: (path: string) => void;
  onOpenCollab?: (topic?: string) => void;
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

interface Dark3DImageProps {
  src: string;
  alt: string;
  title: string;
  className?: string;
}

function Dark3DImage({ src, alt, title, className = '' }: Dark3DImageProps) {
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

function VioletAtmosphereCanvas() {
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

    const particles = Array.from({ length: 90 }, () => ({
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

      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        const baseY = height * (0.42 + i * 0.14);
        for (let x = 0; x <= width; x += 28) {
          const p = x / Math.max(1, width);
          const y =
            baseY +
            Math.sin(p * 4.2 + t * (0.35 + i * 0.1) + i) * 32 +
            Math.cos(p * 2.5 - t * 0.25) * 16;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle =
          i === 1 ? 'rgba(201, 194, 227, 0.16)' : 'rgba(139, 124, 199, 0.18)';
        ctx.lineWidth = i === 1 ? 1.5 : 1;
        ctx.stroke();
      }

      particles.forEach((p, idx) => {
        const px = ((p.x + (prefersReduced ? 0 : t * p.speed * 0.14)) % 1) * width;
        const py = p.y * height;
        const pulse = 0.45 + 0.55 * Math.sin(t * 2.1 + p.phase);
        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fillStyle =
          idx % 2 === 0
            ? `rgba(201, 194, 227, ${0.4 * pulse})`
            : `rgba(139, 124, 199, ${0.42 * pulse})`;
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
  }, [prefersReduced]);

  return <canvas ref={canvasRef} aria-hidden="true" className="w-full h-full block" />;
}

export function RnDPage({ onNavigate }: RnDPageProps) {
  const prefersReduced = useReducedMotion();
  const [stageIdx, setStageIdx] = useState(5);

  useEffect(() => {
    if (prefersReduced) return;
    const timer = window.setInterval(() => {
      setStageIdx((prev) => (prev + 1) % DEPARTMENTS.length);
    }, 1800);
    return () => window.clearInterval(timer);
  }, [prefersReduced]);

  const activeStageLab = DEPARTMENTS[stageIdx % DEPARTMENTS.length];
  const activeStageImg = LAB_3D_MEDIA[activeStageLab.slug] ?? activeStageLab.image;
  const ActiveStageIcon = getLabIcon(activeStageLab.slug);

  return (
    <div className="bg-[#0E0B1D] text-white overflow-x-clip">
      {/* FULL-BLEED ANIMATED 7-LAB SHOWCASE HERO (NO CARD FRAME, NO CONTROLS CLUTTER) */}
      <section
        aria-label="Research and Development Showcase"
        className="relative w-full min-h-[84vh] sm:min-h-[90vh] flex items-end bg-[#0E0B1D] overflow-hidden"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeStageLab.slug}
            initial={prefersReduced ? false : { opacity: 0, scale: 1.09 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0"
          >
            <motion.div
              animate={prefersReduced ? undefined : { y: [0, -14, 0], scale: [1, 1.03, 1] }}
              transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
              className="w-full h-full"
            >
              <Dark3DImage
                src={activeStageImg}
                alt={`${activeStageLab.title} 3D laboratory showcase`}
                title={activeStageLab.title}
                className="w-full h-full object-cover"
              />
            </motion.div>
          </motion.div>
        </AnimatePresence>

        {/* Atmospheric Particle & Wave Layer */}
        <div className="absolute inset-0 pointer-events-none opacity-80">
          <VioletAtmosphereCanvas />
        </div>

        {/* Contrast Scrims */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E0B1D] via-[#0E0B1D]/45 to-[#0E0B1D]/45"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0E0B1D]/85 via-[#0E0B1D]/25 to-transparent"
        />

        {/* Clean Full-Width Overlay Copy */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 pt-32 pb-12 sm:pb-16">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#C9C2E3] mb-2.5">
              <ActiveStageIcon className="w-4 h-4 text-[#8B7CC7]" />
              <span>{activeStageLab.title}</span>
            </div>

            <h1 className="font-display font-extrabold text-3xl sm:text-5xl lg:text-6xl text-white uppercase tracking-tight text-balance mb-3">
              {LAB_STAGE_TITLES[activeStageLab.slug] ?? activeStageLab.title}
            </h1>

            <p className="text-sm sm:text-base text-[#C9C2E3]/90 leading-relaxed max-w-xl">
              {activeStageLab.longDescription}
            </p>
          </div>
        </div>
      </section>

      {/* ALL 7 R&D LABS CARDS WITH PARTICULAR LAB IMAGE, NORMAL INFO & EXPLORE LAB BUTTON */}
      <section
        id="departments-section"
        aria-label="All Research and Development Labs"
        className="relative py-20 sm:py-24 bg-[#0E0B1D] border-t border-[#3A3A52]/70"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[820px] h-[340px] rounded-full blur-3xl opacity-25"
          style={{
            background: 'radial-gradient(circle, #5A3B8C 0%, #2A1E4D 55%, transparent 76%)',
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-12">
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-white mb-2.5">
              MindLyft R&amp;D Labs
            </h2>
            <p className="text-sm sm:text-base text-[#C9C2E3]/80 leading-relaxed">
              Seven dedicated engineering and applied intelligence divisions turning research into production technology.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-6">
            {DEPARTMENTS.map((dept) => {
              const mediaSrc = LAB_3D_MEDIA[dept.slug] ?? dept.image;
              const LabIcon = getLabIcon(dept.slug);

              return (
                <article
                  key={dept.slug}
                  className="group w-full md:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)] rounded-2xl bg-gradient-to-b from-[#2A1E4D]/55 via-[#181235]/90 to-[#0E0B1D] border border-[#3A3A52] hover:border-[#8B7CC7] overflow-hidden flex flex-col justify-between transition-colors shadow-[0_18px_48px_-18px_rgba(90,59,140,0.45)]"
                >
                  <div>
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0E0B1D] border-b border-[#3A3A52]/70">
                      <Dark3DImage
                        src={mediaSrc}
                        alt={`${dept.title} lab`}
                        title={dept.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#0E0B1D]/85 via-transparent to-transparent"
                      />
                    </div>

                    <div className="p-6">
                      <div className="flex items-center gap-2 text-xs font-medium text-[#C9C2E3]/80 mb-2">
                        <LabIcon className="w-3.5 h-3.5 text-[#8B7CC7]" />
                        <span>{dept.tagline}</span>
                      </div>

                      <h3 className="font-display font-bold text-xl text-white mb-2.5">
                        {dept.title}
                      </h3>

                      <p className="text-sm text-[#C9C2E3]/85 leading-relaxed">
                        {dept.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-2">
                    <button
                      type="button"
                      onClick={() => onNavigate(`/departments/${dept.slug}`)}
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] hover:brightness-110 shadow-md shadow-[#5A3B8C]/40 transition-all whitespace-nowrap cursor-pointer"
                    >
                      <span>Explore Lab</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

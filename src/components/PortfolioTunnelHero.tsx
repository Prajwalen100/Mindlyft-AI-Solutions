import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import humanHandImg from '../assets/images/human_hand_cutout.png';
import roboticHandImg from '../assets/images/robotic_hand_cutout.png';

const KINETIC_PHRASES = [
  { lead: 'Human intuition', tail: 'meets machine precision' },
  { lead: 'Bold engineering', tail: 'built for tomorrow' },
  { lead: 'Intelligent systems', tail: 'crafted at scale' },
] as const;

interface VortexParticle {
  angle: number;
  radius: number;
  speed: number;
  size: number;
  alpha: number;
  layer: number;
  phase: number;
}

interface DataStreak {
  angle: number;
  dist: number;
  len: number;
  speed: number;
  alpha: number;
}

export function PortfolioTunnelHero() {
  const heroRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReduced = useReducedMotion();

  const [phraseIdx, setPhraseIdx] = useState(0);
  const pointerRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  // Scroll-linked subtle depth zoom without detaching arms from viewport edges
  const haloScrollScale = useTransform(scrollYProgress, [0, 0.75], [1, 1.12]);
  const handsScrollY = useTransform(scrollYProgress, [0, 0.75], ['0px', '28px']);

  useEffect(() => {
    if (prefersReduced) return;
    const timer = window.setInterval(() => {
      setPhraseIdx((prev) => (prev + 1) % KINETIC_PHRASES.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, [prefersReduced]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const heroEl = heroRef.current;
    if (!canvas || !heroEl) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let isVisible = true;

    const particles: VortexParticle[] = Array.from({ length: 180 }, (_, idx) => ({
      angle: (idx / 180) * Math.PI * 2 + Math.random() * 0.5,
      radius: 0.45 + Math.random() * 1.15,
      speed: (0.14 + Math.random() * 0.34) * (idx % 2 === 0 ? 1 : -1),
      size: 0.8 + Math.random() * 2.1,
      alpha: 0.28 + Math.random() * 0.65,
      layer: idx % 3,
      phase: Math.random() * Math.PI * 2,
    }));

    const streaks: DataStreak[] = Array.from({ length: 28 }, (_, idx) => ({
      angle: (idx / 28) * Math.PI * 2 + Math.random() * 0.25,
      dist: 0.25 + Math.random() * 0.9,
      len: 18 + Math.random() * 38,
      speed: 0.35 + Math.random() * 0.55,
      alpha: 0.16 + Math.random() * 0.35,
    }));

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = heroEl.clientWidth || window.innerWidth;
      height = heroEl.clientHeight || window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const onPointerMove = (e: PointerEvent) => {
      const rect = heroEl.getBoundingClientRect();
      pointerRef.current.tx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 34;
      pointerRef.current.ty = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 24;
    };

    heroEl.addEventListener('pointermove', onPointerMove, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(heroEl);

    const draw = (now: number) => {
      const t = now * 0.001;

      pointerRef.current.x += (pointerRef.current.tx - pointerRef.current.x) * 0.07;
      pointerRef.current.y += (pointerRef.current.ty - pointerRef.current.y) * 0.07;

      ctx.clearRect(0, 0, width, height);

      // Core anchor aligned directly between the two reaching hands
      const cx = width * 0.5 + pointerRef.current.x * 0.5;
      const cy = height * 0.58 + pointerRef.current.y * 0.4;
      const baseR = Math.min(width * 0.28, height * 0.34);

      // Synchronized handshake pulse (~4.8s cycle matching hand reach)
      const cycle = (Math.sin(t * ((Math.PI * 2) / 4.8) - Math.PI * 0.5) + 1) * 0.5;
      const contactFlash = Math.pow(cycle, 5);

      // 1. Deep Futuristic Violet Ambient Glow (#0E0B1D -> #2A1E4D -> #5A3B8C)
      const bgGlow = ctx.createRadialGradient(cx, cy, baseR * 0.05, cx, cy, baseR * 2.3);
      bgGlow.addColorStop(0, `rgba(201, 194, 227, ${0.14 + contactFlash * 0.22})`);
      bgGlow.addColorStop(0.24, `rgba(139, 124, 199, ${0.22 + contactFlash * 0.18})`);
      bgGlow.addColorStop(0.5, 'rgba(90, 59, 140, 0.24)');
      bgGlow.addColorStop(0.78, 'rgba(42, 30, 77, 0.20)');
      bgGlow.addColorStop(1, 'rgba(14, 11, 29, 0)');
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, width, height);

      const contactBloom = ctx.createRadialGradient(
        cx,
        cy,
        0,
        cx,
        cy,
        baseR * (0.55 + contactFlash * 0.55)
      );
      contactBloom.addColorStop(0, `rgba(255, 255, 255, ${contactFlash * 0.42})`);
      contactBloom.addColorStop(0.24, `rgba(201, 194, 227, ${contactFlash * 0.34})`);
      contactBloom.addColorStop(0.62, `rgba(139, 124, 199, ${contactFlash * 0.16})`);
      contactBloom.addColorStop(1, 'rgba(90, 59, 140, 0)');
      ctx.fillStyle = contactBloom;
      ctx.fillRect(0, 0, width, height);

      // 2. Futuristic Perspective Hyperspace Floor Grid (#3A3A52 & #5A3B8C)
      const horizonY = height * 0.62;
      const floorH = height - horizonY;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, horizonY, width, floorH);
      ctx.clip();

      // Radiating perspective longitude lines
      const numRays = 20;
      for (let i = -numRays; i <= numRays; i++) {
        const spread = i / numRays;
        const bottomX = cx + spread * width * 1.45;
        const grad = ctx.createLinearGradient(cx, horizonY, bottomX, height);
        grad.addColorStop(0, 'rgba(139, 124, 199, 0)');
        grad.addColorStop(0.35, 'rgba(90, 59, 140, 0.26)');
        grad.addColorStop(1, 'rgba(58, 58, 82, 0.06)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx + spread * 40, horizonY);
        ctx.lineTo(bottomX, height);
        ctx.stroke();
      }

      // Scrolling horizontal depth grid lines
      const gridLines = 12;
      const scrollPhase = prefersReduced ? 0 : (t * 0.42) % 1;
      for (let i = 0; i < gridLines; i++) {
        const p = (i + scrollPhase) / gridLines;
        const eased = Math.pow(p, 2.2);
        const y = horizonY + eased * floorH;
        const alpha = Math.sin(p * Math.PI) * 0.34;
        ctx.strokeStyle = `rgba(139, 124, 199, ${alpha})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      ctx.restore();

      // Glowing horizon laser line
      const horizonGrad = ctx.createLinearGradient(0, horizonY, width, horizonY);
      horizonGrad.addColorStop(0, 'rgba(14, 11, 29, 0)');
      horizonGrad.addColorStop(0.3, 'rgba(90, 59, 140, 0.35)');
      horizonGrad.addColorStop(0.5, `rgba(201, 194, 227, ${0.42 + contactFlash * 0.4})`);
      horizonGrad.addColorStop(0.7, 'rgba(90, 59, 140, 0.35)');
      horizonGrad.addColorStop(1, 'rgba(14, 11, 29, 0)');
      ctx.strokeStyle = horizonGrad;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(width, horizonY);
      ctx.stroke();

      // 3. Expanding Handshake Shockwave Ripples from Center Convergence Point
      for (let w = 0; w < 2; w++) {
        const waveProg = prefersReduced ? 0.35 : ((t * 0.42 + w * 0.5) % 1);
        const waveR = baseR * (0.2 + waveProg * 1.45);
        const waveAlpha = (1 - waveProg) * (0.24 + contactFlash * 0.25);
        ctx.beginPath();
        ctx.arc(cx, cy, waveR, 0, Math.PI * 2);
        ctx.strokeStyle =
          w === 0
            ? `rgba(201, 194, 227, ${waveAlpha})`
            : `rgba(139, 124, 199, ${waveAlpha * 0.85})`;
        ctx.lineWidth = 1.6 - waveProg * 0.9;
        ctx.stroke();
      }

      // 4. Multi-Axis Futuristic Gyroscopic Orbital Rings
      ctx.save();
      ctx.translate(cx, cy);

      // Outer segmented precision ring
      ctx.save();
      ctx.rotate(prefersReduced ? 0 : t * 0.14);
      ctx.strokeStyle = 'rgba(201, 194, 227, 0.28)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([12, 10, 4, 10]);
      ctx.beginPath();
      ctx.arc(0, 0, baseR * 1.18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Tilted elliptical HUD orbital 1
      ctx.save();
      ctx.rotate(0.32 + (prefersReduced ? 0 : Math.sin(t * 0.35) * 0.08));
      ctx.scale(1, 0.42);
      ctx.strokeStyle = 'rgba(139, 124, 199, 0.38)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([18, 12]);
      ctx.beginPath();
      ctx.arc(0, 0, baseR * 1.25, t * 0.4, t * 0.4 + Math.PI * 1.65);
      ctx.stroke();
      ctx.restore();

      // Tilted elliptical HUD orbital 2
      ctx.save();
      ctx.rotate(-0.32 - (prefersReduced ? 0 : Math.cos(t * 0.3) * 0.08));
      ctx.scale(1, 0.42);
      ctx.strokeStyle = 'rgba(201, 194, 227, 0.32)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([8, 14]);
      ctx.beginPath();
      ctx.arc(0, 0, baseR * 1.05, -t * 0.5, -t * 0.5 + Math.PI * 1.5);
      ctx.stroke();
      ctx.restore();

      // Inner reactor glow ring
      const coreGlow = ctx.createRadialGradient(0, 0, 2, 0, 0, baseR * (0.42 + contactFlash * 0.25));
      coreGlow.addColorStop(0, `rgba(255, 255, 255, ${0.42 + contactFlash * 0.48})`);
      coreGlow.addColorStop(0.28, `rgba(201, 194, 227, ${0.32 + contactFlash * 0.32})`);
      coreGlow.addColorStop(0.62, 'rgba(139, 124, 199, 0.16)');
      coreGlow.addColorStop(1, 'rgba(90, 59, 140, 0)');
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(0, 0, baseR * 0.7, 0, Math.PI * 2);
      ctx.fill();

      // 5. Electric Synapse Lightning Filaments Bridging Left & Right Hands
      const arcSpan = Math.min(width * 0.16, 160);
      for (let b = 0; b < 3; b++) {
        ctx.beginPath();
        const steps = 14;
        for (let s = 0; s <= steps; s++) {
          const frac = s / steps;
          const x = -arcSpan + frac * arcSpan * 2;
          const env = Math.sin(frac * Math.PI);
          const jitter =
            Math.sin(frac * 11 + t * (7 + b * 2.5) + b * 2) * (10 + contactFlash * 14) * env;
          if (s === 0) ctx.moveTo(x, jitter);
          else ctx.lineTo(x, jitter);
        }
        ctx.strokeStyle =
          b === 0
            ? `rgba(255, 255, 255, ${0.22 + contactFlash * 0.55})`
            : `rgba(201, 194, 227, ${0.15 + contactFlash * 0.35})`;
        ctx.lineWidth = b === 0 ? 1.8 : 1.0;
        ctx.stroke();
      }

      ctx.restore();

      // 6. Radiating Data Streaks
      streaks.forEach((st, idx) => {
        const progress = prefersReduced ? st.dist : (st.dist + t * st.speed) % 1.35;
        const rStart = baseR * (0.18 + progress);
        const rEnd = rStart + st.len * (0.5 + progress * 0.6);
        const x1 = cx + Math.cos(st.angle) * rStart;
        const y1 = cy + Math.sin(st.angle) * rStart;
        const x2 = cx + Math.cos(st.angle) * rEnd;
        const y2 = cy + Math.sin(st.angle) * rEnd;
        const fade = Math.max(0, 1 - progress / 1.35);

        ctx.strokeStyle =
          idx % 2 === 0
            ? `rgba(201, 194, 227, ${st.alpha * fade})`
            : `rgba(139, 124, 199, ${st.alpha * fade})`;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      });

      // 7. Quantum Orbital Stardust Particles
      particles.forEach((p, idx) => {
        const a = p.angle + (prefersReduced ? 0 : t * p.speed);
        const pulse = 0.55 + 0.45 * Math.sin(t * 2.2 + p.phase);
        const rr = baseR * p.radius + Math.sin(t * 0.8 + p.phase) * 18;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr * (0.72 + p.layer * 0.14);

        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fillStyle =
          idx % 3 === 0
            ? `rgba(255, 255, 255, ${p.alpha * pulse})`
            : idx % 3 === 1
              ? `rgba(201, 194, 227, ${p.alpha * pulse})`
              : `rgba(139, 124, 199, ${p.alpha * pulse})`;
        ctx.fill();
      });

      if (!prefersReduced && isVisible) {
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
      heroEl.removeEventListener('pointermove', onPointerMove);
      observer.disconnect();
    };
  }, [prefersReduced]);

  const currentPhrase = KINETIC_PHRASES[phraseIdx];

  return (
    <section
      ref={heroRef}
      aria-label="Our portfolio"
      className="relative w-full h-[100dvh] min-h-[680px] overflow-hidden bg-[#0E0B1D] text-white"
    >
      {/* Living Futuristic Canvas: Perspective Cyber-Grid, Gyroscopic Rings, Synapse Arcs & Vortex */}
      <motion.div
        style={prefersReduced ? undefined : { scale: haloScrollScale }}
        className="absolute inset-0 z-0 pointer-events-none origin-center"
      >
        <canvas ref={canvasRef} aria-hidden="true" className="w-full h-full block" />
      </motion.div>

      {/* Atmospheric Edge Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            'linear-gradient(to bottom, rgba(14, 11, 29, 0.78) 0px, transparent 130px), linear-gradient(to top, rgba(14, 11, 29, 0.94) 0%, rgba(14, 11, 29, 0.42) 24%, transparent 52%)',
        }}
      />

      {/* Top-Center Attractive Futuristic Portfolio Typography */}
      <div className="relative z-[4] pt-24 sm:pt-28 px-5 flex flex-col items-center text-center pointer-events-none">
        <motion.h1
          initial={prefersReduced ? false : { opacity: 0, y: 18, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="font-display font-bold text-2xl sm:text-4xl lg:text-[2.75rem] tracking-[-0.03em] leading-[1.06] max-w-4xl text-white [text-shadow:0_6px_32px_rgba(14,11,29,0.95)]"
        >
          Crafting Tomorrow’s{' '}
          <span className="bg-gradient-to-r from-[#C9C2E3] via-[#8B7CC7] to-white bg-clip-text text-transparent">
            Autonomous Intelligence
          </span>
        </motion.h1>

        <div className="mt-3 sm:mt-4 h-8 sm:h-10 flex items-center justify-center overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.p
              key={currentPhrase.lead}
              initial={prefersReduced ? false : { opacity: 0, y: 10, filter: 'blur(5px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -10, filter: 'blur(5px)' }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-base sm:text-xl tracking-[-0.015em] leading-none [text-shadow:0_4px_20px_rgba(14,11,29,0.95)]"
            >
              <span className="font-medium text-[#C9C2E3]/85">{currentPhrase.lead}</span>{' '}
              <span className="font-semibold text-white">{currentPhrase.tail}</span>
            </motion.p>
          </AnimatePresence>
        </div>
      </div>

      {/* Left Full Human Arm Anchored Beyond Left Edge — Reaches Center for Handshake Contact */}
      <motion.div
        aria-hidden="true"
        initial={prefersReduced ? false : { x: '-14%', opacity: 0 }}
        animate={{ x: '0%', opacity: 1 }}
        transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
        style={prefersReduced ? undefined : { y: handsScrollY }}
        className="pointer-events-none select-none absolute -left-[10vw] top-[59%] sm:top-[58%] -translate-y-1/2 z-[2] w-[66vw]"
      >
        <motion.div
          animate={
            prefersReduced
              ? undefined
              : {
                  x: ['0%', '0.4%', '0.4%', '0.4%', '0%'],
                  y: [0, -4, 6, -4, 0],
                  rotate: [0, 1.2, -1.0, 1.2, 0],
                }
          }
          transition={{
            duration: 4.8,
            times: [0, 0.32, 0.48, 0.64, 1],
            repeat: Infinity,
            ease: [0.45, 0, 0.55, 1],
          }}
          className="relative origin-left"
        >
          <img
            src={humanHandImg}
            alt=""
            className="w-full h-auto object-contain select-none drop-shadow-[0_0_28px_rgba(90,59,140,0.42)]"
          />
        </motion.div>
      </motion.div>

      {/* Right Full Cybernetic Arm Anchored Beyond Right Edge — Reaches Center for Handshake Contact */}
      <motion.div
        aria-hidden="true"
        initial={prefersReduced ? false : { x: '14%', opacity: 0 }}
        animate={{ x: '0%', opacity: 1 }}
        transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
        style={prefersReduced ? undefined : { y: handsScrollY }}
        className="pointer-events-none select-none absolute -right-[10vw] top-[59%] sm:top-[58%] -translate-y-1/2 z-[2] w-[66vw]"
      >
        <motion.div
          animate={
            prefersReduced
              ? undefined
              : {
                  x: ['0%', '-0.4%', '-0.4%', '-0.4%', '0%'],
                  y: [0, -4, 6, -4, 0],
                  rotate: [0, -1.2, 1.0, -1.2, 0],
                }
          }
          transition={{
            duration: 4.8,
            times: [0, 0.32, 0.48, 0.64, 1],
            repeat: Infinity,
            ease: [0.45, 0, 0.55, 1],
          }}
          className="relative origin-right"
        >
          <img
            src={roboticHandImg}
            alt=""
            className="w-full h-auto object-contain select-none drop-shadow-[0_0_28px_rgba(139,124,199,0.45)]"
          />
        </motion.div>
      </motion.div>

      {/* Center Pulsing Synapse Flare Synchronized With Handshake Touch */}
      {!prefersReduced && (
        <motion.div
          aria-hidden="true"
          animate={{
            scale: [0.7, 1.45, 1.55, 1.4, 0.7],
            opacity: [0.22, 0.9, 0.95, 0.85, 0.22],
          }}
          transition={{
            duration: 4.8,
            times: [0, 0.32, 0.48, 0.64, 1],
            repeat: Infinity,
            ease: [0.45, 0, 0.55, 1],
          }}
          className="pointer-events-none absolute left-1/2 top-[57%] sm:top-[56%] -translate-x-1/2 -translate-y-1/2 z-[1] w-24 h-24 sm:w-36 sm:h-36 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(255,255,255,0.7) 0%, rgba(201,194,227,0.48) 28%, rgba(139,124,199,0.2) 58%, rgba(14,11,29,0) 75%)',
          }}
        />
      )}
    </section>
  );
}

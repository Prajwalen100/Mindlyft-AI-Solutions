import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';

interface HomeSilkCtaBannerProps {
  onStartProject: () => void;
}

export function HomeSilkCtaBanner({ onStartProject }: HomeSilkCtaBannerProps) {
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
    let dpr = 1;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const drawSilkWaves = (now: number) => {
      const t = now * 0.001;
      ctx.clearRect(0, 0, width, height);

      // Deep dark void base
      const base = ctx.createLinearGradient(0, 0, width, height);
      base.addColorStop(0, '#0E0B1D');
      base.addColorStop(0.55, '#1B1336');
      base.addColorStop(1, '#2A1E4D');
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, width, height);

      // Silky diagonal violet-amethyst ribbons sweeping cleanly from right/top-right
      const ribbonConfigs = [
        { offset: -0.18, amp: 48, freq: 2.1, speed: 0.42, alpha: 0.34, col: '#5A3B8C' },
        { offset: -0.05, amp: 58, freq: 1.7, speed: 0.34, alpha: 0.28, col: '#8B7CC7' },
        { offset: 0.1, amp: 44, freq: 2.4, speed: 0.5, alpha: 0.22, col: '#C9C2E3' },
        { offset: 0.25, amp: 52, freq: 1.9, speed: 0.38, alpha: 0.3, col: '#5A3B8C' },
      ];

      ribbonConfigs.forEach((cfg, rIdx) => {
        ctx.save();
        const grad = ctx.createLinearGradient(width * 0.25, 0, width, height);
        grad.addColorStop(0, 'rgba(14, 11, 29, 0)');
        grad.addColorStop(0.45, cfg.col);
        grad.addColorStop(1, '#2A1E4D');
        ctx.fillStyle = grad;
        ctx.globalAlpha = cfg.alpha;

        ctx.beginPath();
        ctx.moveTo(0, height);
        for (let x = 0; x <= width; x += 24) {
          const nx = x / Math.max(1, width);
          const sweep =
            height * (0.78 - nx * 0.62 + cfg.offset) +
            Math.sin(nx * Math.PI * cfg.freq + t * cfg.speed + rIdx * 1.1) * cfg.amp +
            Math.cos(nx * Math.PI * 3.2 - t * 0.28) * (cfg.amp * 0.32);
          ctx.lineTo(x, sweep);
        }
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fill();

        // Crisp luminous silk edge line
        ctx.globalAlpha = Math.min(0.48, cfg.alpha + 0.12);
        ctx.strokeStyle = rIdx === 1 || rIdx === 2 ? '#C9C2E3' : '#8B7CC7';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        for (let x = 0; x <= width; x += 24) {
          const nx = x / Math.max(1, width);
          const sweep =
            height * (0.78 - nx * 0.62 + cfg.offset) +
            Math.sin(nx * Math.PI * cfg.freq + t * cfg.speed + rIdx * 1.1) * cfg.amp +
            Math.cos(nx * Math.PI * 3.2 - t * 0.28) * (cfg.amp * 0.32);
          if (x === 0) ctx.moveTo(x, sweep);
          else ctx.lineTo(x, sweep);
        }
        ctx.stroke();
        ctx.restore();
      });

      // Soft left-side scrim ensuring headline contrast stays ultra-crisp
      const leftScrim = ctx.createLinearGradient(0, 0, width * 0.65, 0);
      leftScrim.addColorStop(0, 'rgba(14, 11, 29, 0.84)');
      leftScrim.addColorStop(1, 'rgba(14, 11, 29, 0)');
      ctx.fillStyle = leftScrim;
      ctx.fillRect(0, 0, width, height);

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(drawSilkWaves);
      }
    };

    drawSilkWaves(performance.now());
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [prefersReduced]);

  return (
    <section className="py-12 sm:py-14 bg-[#0E0B1D] text-white">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="relative rounded-3xl overflow-hidden border border-[#3A3A52] min-h-[300px] sm:min-h-[340px] flex items-center shadow-[0_32px_90px_-28px_rgba(90,59,140,0.6)]">
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="absolute inset-0 w-full h-full z-0"
          />

          <div className="relative z-10 p-8 sm:p-14 lg:p-16 max-w-2xl">
            <h2 className="font-display font-bold text-3xl sm:text-5xl leading-[1.1] tracking-tight text-white mb-7">
              We turn bold ideas into powerful digital realities.
            </h2>

            <button
              type="button"
              onClick={onStartProject}
              className="btn-shimmer inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full text-sm sm:text-base font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] border border-[#C9C2E3]/35 shadow-[0_0_30px_-6px_rgba(139,124,199,0.75)] hover:brightness-110 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Let&apos;s work together</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

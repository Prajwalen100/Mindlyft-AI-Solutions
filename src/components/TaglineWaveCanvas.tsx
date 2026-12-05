import { useEffect, useRef } from 'react';

interface TaglineWaveCanvasProps {
  className?: string;
}

export function TaglineWaveCanvas({ className = '' }: TaglineWaveCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let W = container.clientWidth || window.innerWidth;
    let H = container.clientHeight || 420;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = 0;
    let resizeTimer = 0;
    let isVisible = true;
    let t = 0;

    const setup = () => {
      W = container.clientWidth || window.innerWidth;
      H = container.clientHeight || 420;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const computePoint = (u: number, sn: number, time: number) => {
      const offsetNorm = sn - 0.5;
      // Sweeping S-ribbon matching lower-left crest -> soft center dip -> graceful upper-right climb
      const sweepY =
        H * 0.84 -
        Math.sin(u * Math.PI * 1.18) * (H * 0.24) -
        Math.pow(u, 2.2) * (H * 0.82);

      const undulate =
        Math.sin(u * 4.6 - time * 0.65 + sn * 2.5) * (H * 0.065) +
        Math.cos(u * 7.8 + time * 0.45 - sn * 1.7) * (H * 0.028);

      const twist = Math.sin(u * 3.4 + time * 0.5) * 0.42 + 0.88;
      const ribbonSpread = offsetNorm * (H * 0.46) * twist * (0.68 + u * 0.42);

      return {
        x: -24 + u * (W + 48),
        y: sweepY + undulate + ribbonSpread,
      };
    };

    const drawFrame = (time: number) => {
      ctx.clearRect(0, 0, W, H);

      const strandCount = 34;
      const steps = 115;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      for (let s = 0; s < strandCount; s++) {
        const sn = s / (strandCount - 1);
        const edgeGlow = Math.pow(Math.sin(sn * Math.PI), 0.72);
        const alpha = 0.09 + edgeGlow * 0.22 + (s % 4 === 0 ? 0.08 : 0);

        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const pt = computePoint(u, sn, time);
          if (i === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }

        ctx.lineWidth = s % 4 === 0 ? 1.25 : 0.85;
        ctx.strokeStyle = `rgba(232, 236, 250, ${alpha})`;
        ctx.stroke();

        if (s % 2 === 0) {
          ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.65, alpha * 1.9)})`;
          for (let i = 0; i <= steps; i += 2) {
            const u = i / steps;
            const pulse = 0.5 + 0.5 * Math.sin(u * 15 - time * 2.1 + s * 0.8);
            if (pulse > 0.32) {
              const pt = computePoint(u, sn, time);
              ctx.fillRect(pt.x - 0.7, pt.y - 0.7, 1.45, 1.45);
            }
          }
        }
      }

      ctx.restore();
    };

    const tick = () => {
      if (isVisible) {
        drawFrame(t);
        t += 0.012;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.02 }
    );
    observer.observe(container);

    const start = () => {
      window.cancelAnimationFrame(rafId);
      setup();
      if (prefersReduced) {
        drawFrame(0.8);
      } else {
        tick();
      }
    };

    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(start, 150);
    };
    window.addEventListener('resize', onResize);

    start();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(resizeTimer);
      observer.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      style={{
        background:
          'radial-gradient(60% 70% at 50% 50%, rgba(95, 55, 215, 0.08) 0%, rgba(3, 4, 13, 0) 75%), #03040D',
      }}
    >
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />
    </div>
  );
}

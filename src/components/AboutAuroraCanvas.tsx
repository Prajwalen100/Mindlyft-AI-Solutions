import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

interface AboutAuroraCanvasProps {
  className?: string;
  palette?: 'default' | 'violet';
}

interface DriftNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  phase: number;
  hue: 'violet' | 'blue' | 'cyan';
}

export function AboutAuroraCanvas({
  className = '',
  palette = 'default',
}: AboutAuroraCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let isVisible = true;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let pointerX = -9999;
    let pointerY = -9999;

    const nodes: DriftNode[] = [];

    const buildNodes = (w: number, h: number) => {
      nodes.length = 0;
      const targetCount = Math.min(54, Math.max(26, Math.floor((w * h) / 22000)));
      const hues: DriftNode['hue'][] = ['violet', 'blue', 'cyan'];
      for (let i = 0; i < targetCount; i++) {
        const angle = (i / targetCount) * Math.PI * 2 + (i % 5) * 0.4;
        const speed = 0.22 + (i % 4) * 0.09;
        nodes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: 1.6 + (i % 3) * 0.85,
          phase: i * 0.65,
          hue: hues[i % hues.length],
        });
      }
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      height = parent.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildNodes(width, height);
    };

    resize();

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
    };

    const handlePointerLeave = () => {
      pointerX = -9999;
      pointerY = -9999;
    };

    const parentEl = canvas.parentElement;
    parentEl?.addEventListener('pointermove', handlePointerMove, { passive: true });
    parentEl?.addEventListener('pointerleave', handlePointerLeave);
    window.addEventListener('resize', resize);

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    const drawFrame = (timeMs: number) => {
      const t = timeMs * 0.001;
      ctx.clearRect(0, 0, width, height);

      const isViolet = palette === 'violet';

      // 1. Flowing Aurora Ribbon Waves across canvas
      const waveConfigs = isViolet
        ? [
            { amp: height * 0.14, freq: 0.0042, speed: 0.55, yBase: height * 0.34, color: 'rgba(90, 59, 140, 0.28)', width: 1.8 },
            { amp: height * 0.17, freq: 0.0034, speed: -0.42, yBase: height * 0.52, color: 'rgba(139, 124, 199, 0.25)', width: 2.0 },
            { amp: height * 0.11, freq: 0.0052, speed: 0.68, yBase: height * 0.68, color: 'rgba(201, 194, 227, 0.18)', width: 1.4 },
          ]
        : [
            { amp: height * 0.14, freq: 0.0042, speed: 0.55, yBase: height * 0.34, color: 'rgba(139, 92, 246, 0.22)', width: 1.8 },
            { amp: height * 0.17, freq: 0.0034, speed: -0.42, yBase: height * 0.52, color: 'rgba(68, 127, 231, 0.24)', width: 2.0 },
            { amp: height * 0.11, freq: 0.0052, speed: 0.68, yBase: height * 0.68, color: 'rgba(56, 189, 248, 0.18)', width: 1.4 },
          ];

      for (let wIdx = 0; wIdx < waveConfigs.length; wIdx++) {
        const cfg = waveConfigs[wIdx];
        ctx.beginPath();
        for (let x = -20; x <= width + 20; x += 18) {
          const yOffset =
            Math.sin(x * cfg.freq + t * cfg.speed + wIdx * 1.4) * cfg.amp +
            Math.cos(x * cfg.freq * 0.55 - t * cfg.speed * 0.8) * (cfg.amp * 0.4);
          const y = cfg.yBase + yOffset;
          if (x === -20) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = cfg.color;
        ctx.lineWidth = cfg.width;
        ctx.stroke();

        // Soft luminous aurora fill under wave
        ctx.lineTo(width + 20, height);
        ctx.lineTo(-20, height);
        ctx.closePath();
        const ribbonGrad = ctx.createLinearGradient(0, cfg.yBase - cfg.amp, 0, height);
        ribbonGrad.addColorStop(
          0,
          isViolet
            ? wIdx === 0
              ? 'rgba(90, 59, 140, 0.12)'
              : wIdx === 1
                ? 'rgba(139, 124, 199, 0.09)'
                : 'rgba(201, 194, 227, 0.06)'
            : wIdx === 0
              ? 'rgba(95, 55, 215, 0.08)'
              : wIdx === 1
                ? 'rgba(68, 127, 231, 0.08)'
                : 'rgba(56, 189, 248, 0.06)'
        );
        ribbonGrad.addColorStop(1, 'rgba(14, 11, 29, 0)');
        ctx.fillStyle = ribbonGrad;
        ctx.fill();
      }

      // 2. Drifting Neural Constellation Nodes & Proximity Synapses
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!prefersReduced) {
          n.x += n.vx;
          n.y += n.vy;

          if (n.x < -10) n.x = width + 10;
          if (n.x > width + 10) n.x = -10;
          if (n.y < -10) n.y = height + 10;
          if (n.y > height + 10) n.y = -10;

          if (pointerX > -999) {
            const dx = pointerX - n.x;
            const dy = pointerY - n.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 170 && dist > 8) {
              n.x += (dx / dist) * 0.35;
              n.y += (dy / dist) * 0.35;
            }
          }
        }
      }

      const maxLinkDist = 155;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < maxLinkDist) {
            const alpha = (1 - d / maxLinkDist) * 0.24;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = isViolet
              ? `rgba(201, 194, 227, ${alpha})`
              : `rgba(125, 211, 252, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const pulse = 0.65 + 0.35 * Math.sin(t * 2.1 + n.phase);
        const rgb = isViolet
          ? n.hue === 'violet'
            ? '90, 59, 140'
            : n.hue === 'blue'
              ? '139, 124, 199'
              : '201, 194, 227'
          : n.hue === 'violet'
            ? '167, 139, 250'
            : n.hue === 'blue'
              ? '96, 165, 250'
              : '110, 231, 255';

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.radius * 2.6, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${0.14 * pulse})`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${0.75 * pulse})`;
        ctx.fill();
      }
    };

    const renderLoop = (now: number) => {
      if (isVisible) {
        drawFrame(now);
      }
      if (!prefersReduced) {
        animId = window.requestAnimationFrame(renderLoop);
      }
    };

    drawFrame(0);
    if (!prefersReduced) {
      animId = window.requestAnimationFrame(renderLoop);
    }

    return () => {
      window.cancelAnimationFrame(animId);
      parentEl?.removeEventListener('pointermove', handlePointerMove);
      parentEl?.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('resize', resize);
      observer.disconnect();
    };
  }, [prefersReduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block ${className}`}
    />
  );
}

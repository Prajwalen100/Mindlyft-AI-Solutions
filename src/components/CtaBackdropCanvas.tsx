import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

interface CtaBackdropCanvasProps {
  className?: string;
}

interface DriftStar {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  alpha: number;
  twinklePhase: number;
  hue: 'violet' | 'blue' | 'white';
}

interface OrbitNode {
  orbitIndex: number;
  angle: number;
  speed: number;
  size: number;
}

export function CtaBackdropCanvas({ className = '' }: CtaBackdropCanvasProps) {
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

    const pointer = { x: 0.5, y: 0.5, active: false };

    const stars: DriftStar[] = Array.from({ length: 78 }, (_, idx) => {
      const sideBias = idx % 3 === 0 ? (idx % 2 === 0 ? 0.14 : 0.86) : Math.random();
      return {
        x: idx % 3 === 0 ? sideBias + (Math.random() - 0.5) * 0.22 : Math.random(),
        y: Math.random(),
        radius: 0.8 + Math.random() * 1.6,
        speedY: 0.008 + Math.random() * 0.014,
        alpha: 0.25 + Math.random() * 0.55,
        twinklePhase: Math.random() * Math.PI * 2,
        hue: idx % 3 === 0 ? 'violet' : idx % 3 === 1 ? 'blue' : 'white',
      };
    });

    const orbitNodes: OrbitNode[] = [
      { orbitIndex: 0, angle: 0.2, speed: 0.22, size: 3.2 },
      { orbitIndex: 0, angle: 3.3, speed: 0.22, size: 2.6 },
      { orbitIndex: 1, angle: 1.4, speed: -0.15, size: 3.0 },
      { orbitIndex: 1, angle: 4.5, speed: -0.15, size: 2.4 },
    ];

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

    const onMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointer.x = (e.clientX - rect.left) / rect.width;
      pointer.y = (e.clientY - rect.top) / rect.height;
      pointer.active = true;
    };
    const onMouseLeave = () => {
      pointer.active = false;
    };

    const parentEl = canvas.parentElement;
    parentEl?.addEventListener('mousemove', onMouseMove);
    parentEl?.addEventListener('mouseleave', onMouseLeave);

    let last = performance.now();

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now * 0.001;

      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;

      // 1. Peripheral aurora waves along top & bottom edges (center text zone stays unobstructed)
      const drawAuroraRibbon = (
        baseY: number,
        amplitude: number,
        phaseOffset: number,
        colorTop: string,
        colorBottom: string
      ) => {
        ctx.save();
        const grad = ctx.createLinearGradient(0, baseY - amplitude * 2, 0, baseY + amplitude * 2);
        grad.addColorStop(0, colorTop);
        grad.addColorStop(1, colorBottom);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (let x = 0; x <= width; x += 24) {
          const normX = x / Math.max(1, width);
          const y =
            baseY +
            Math.sin(normX * Math.PI * 2.4 + t * 0.55 + phaseOffset) * amplitude +
            Math.cos(normX * Math.PI * 4.2 - t * 0.35) * (amplitude * 0.35);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.restore();
      };

      drawAuroraRibbon(
        height * 0.11,
        14,
        0,
        'rgba(95, 55, 215, 0.32)',
        'rgba(68, 127, 231, 0.06)'
      );
      drawAuroraRibbon(
        height * 0.14,
        11,
        1.7,
        'rgba(68, 127, 231, 0.24)',
        'rgba(95, 55, 215, 0.04)'
      );
      drawAuroraRibbon(
        height * 0.89,
        14,
        2.9,
        'rgba(68, 127, 231, 0.28)',
        'rgba(95, 55, 215, 0.06)'
      );

      // 2. Wide outer-perimeter elliptical orbital arcs framing the CTA without crossing center text
      const orbits = [
        { rx: Math.max(width * 0.43, 340), ry: Math.max(height * 0.44, 175), tilt: -0.06 },
        { rx: Math.max(width * 0.54, 440), ry: Math.max(height * 0.56, 225), tilt: 0.05 },
      ];

      orbits.forEach((orb, idx) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(orb.tilt);
        ctx.beginPath();
        ctx.ellipse(0, 0, orb.rx, orb.ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle =
          idx === 0 ? 'rgba(95, 55, 215, 0.22)' : 'rgba(68, 127, 231, 0.15)';
        ctx.lineWidth = 1;
        ctx.setLineDash(idx === 1 ? [5, 10] : []);
        ctx.stroke();
        ctx.restore();
      });

      // Light nodes gliding along outer elliptical tracks
      orbitNodes.forEach((node) => {
        if (!prefersReduced) {
          node.angle += node.speed * dt;
        }
        const orb = orbits[node.orbitIndex];
        const cosT = Math.cos(orb.tilt);
        const sinT = Math.sin(orb.tilt);
        const lx = Math.cos(node.angle) * orb.rx;
        const ly = Math.sin(node.angle) * orb.ry;
        const px = cx + lx * cosT - ly * sinT;
        const py = cy + lx * sinT + ly * cosT;

        const glow = ctx.createRadialGradient(px, py, 0, px, py, node.size * 6);
        glow.addColorStop(
          0,
          node.orbitIndex === 0 ? 'rgba(137, 180, 255, 0.85)' : 'rgba(151, 117, 255, 0.8)'
        );
        glow.addColorStop(1, 'rgba(68, 127, 231, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(px, py, node.size * 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(px, py, node.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
      });

      // 3. Drifting starfield dimmed inside central headline safe-zone for crisp contrast
      stars.forEach((star) => {
        if (!prefersReduced) {
          star.y -= star.speedY * dt;
          if (star.y < -0.02) star.y = 1.02;
        }

        const sx = star.x * width;
        const sy = star.y * height;

        // Safe-zone attenuation near middle text band
        const dxCenter = Math.abs(star.x - 0.5) / 0.28;
        const dyCenter = Math.abs(star.y - 0.48) / 0.28;
        const centerDist = Math.sqrt(dxCenter * dxCenter + dyCenter * dyCenter);
        const safeAttenuation = centerDist < 1 ? 0.18 + centerDist * 0.82 : 1;

        let pointerBoost = 0;
        if (pointer.active) {
          const pdx = sx - pointer.x * width;
          const pdy = sy - pointer.y * height;
          const dist = Math.sqrt(pdx * pdx + pdy * pdy);
          if (dist < 170) pointerBoost = (1 - dist / 170) * 0.35;
        }

        const twinkle = 0.65 + 0.35 * Math.sin(t * 1.9 + star.twinklePhase);
        const alpha = Math.min(0.95, (star.alpha * twinkle + pointerBoost) * safeAttenuation);

        ctx.fillStyle =
          star.hue === 'violet'
            ? `rgba(148, 118, 255, ${alpha.toFixed(3)})`
            : star.hue === 'blue'
            ? `rgba(116, 173, 255, ${alpha.toFixed(3)})`
            : `rgba(255, 255, 255, ${alpha.toFixed(3)})`;

        ctx.beginPath();
        ctx.arc(sx, sy, star.radius, 0, Math.PI * 2);
        ctx.fill();
      });

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame(performance.now());

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      parentEl?.removeEventListener('mousemove', onMouseMove);
      parentEl?.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [prefersReduced]);

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />;
}

import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

interface AboutAuroraCanvasProps {
  className?: string;
}

interface HexCell {
  cx: number;
  cy: number;
  phase: number;
}

export function AboutAuroraCanvas({ className = '' }: AboutAuroraCanvasProps) {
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

    const hexRadius = 38;
    const cells: HexCell[] = [];

    const buildGrid = (w: number, h: number) => {
      cells.length = 0;
      const horizStep = hexRadius * 1.5;
      const vertStep = hexRadius * Math.sqrt(3);
      const cols = Math.ceil(w / horizStep) + 2;
      const rows = Math.ceil(h / vertStep) + 2;

      for (let col = -1; col < cols; col++) {
        for (let row = -1; row < rows; row++) {
          const cx = col * horizStep;
          const cy = row * vertStep + (col % 2 !== 0 ? vertStep * 0.5 : 0);
          cells.push({
            cx,
            cy,
            phase: (col * 0.42 + row * 0.31) % (Math.PI * 2),
          });
        }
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
      buildGrid(width, height);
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

    const drawHex = (cx: number, cy: number, r: number) => {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
    };

    const drawFrame = (timeMs: number) => {
      const t = timeMs * 0.0012;
      ctx.clearRect(0, 0, width, height);

      const centerX = width * 0.5;
      const centerY = height * 0.5;

      // Orbiting dual luminous plasma pools
      const pool1X = centerX + Math.cos(t * 0.45) * (width * 0.24);
      const pool1Y = centerY + Math.sin(t * 0.35) * (height * 0.2);
      const grad1 = ctx.createRadialGradient(pool1X, pool1Y, 0, pool1X, pool1Y, width * 0.38);
      grad1.addColorStop(0, 'rgba(139, 92, 246, 0.34)');
      grad1.addColorStop(0.5, 'rgba(95, 55, 215, 0.14)');
      grad1.addColorStop(1, 'rgba(95, 55, 215, 0)');
      ctx.fillStyle = grad1;
      ctx.fillRect(0, 0, width, height);

      const pool2X = centerX - Math.cos(t * 0.4) * (width * 0.26);
      const pool2Y = centerY - Math.sin(t * 0.32) * (height * 0.22);
      const grad2 = ctx.createRadialGradient(pool2X, pool2Y, 0, pool2X, pool2Y, width * 0.36);
      grad2.addColorStop(0, 'rgba(56, 189, 248, 0.26)');
      grad2.addColorStop(0.5, 'rgba(68, 127, 231, 0.12)');
      grad2.addColorStop(1, 'rgba(68, 127, 231, 0)');
      ctx.fillStyle = grad2;
      ctx.fillRect(0, 0, width, height);

      // Sweeping diagonal luminous pulse across hexagonal grid
      const sweepPos = ((t * 140) % (width + height + 300)) - 150;

      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];
        const diag = cell.cx * 0.72 + cell.cy * 0.68;
        const distSweep = Math.abs(diag - sweepPos);
        const sweepEnergy = Math.max(0, 1 - distSweep / 170);

        const radialDist = Math.hypot(cell.cx - centerX, cell.cy - centerY);
        const ripple = 0.5 + 0.5 * Math.sin(radialDist * 0.022 - t * 2.2 + cell.phase * 0.25);

        let pointerEnergy = 0;
        if (pointerX > -999) {
          const dPtr = Math.hypot(cell.cx - pointerX, cell.cy - pointerY);
          pointerEnergy = Math.max(0, 1 - dPtr / 190);
        }

        const intensity = Math.min(1, sweepEnergy * 0.75 + ripple * 0.24 + pointerEnergy * 0.9);
        const strokeAlpha = 0.055 + intensity * 0.28;
        const fillAlpha = intensity > 0.45 ? (intensity - 0.45) * 0.16 : 0;

        drawHex(cell.cx, cell.cy, hexRadius - 2.5);
        ctx.strokeStyle =
          sweepEnergy > 0.35 || pointerEnergy > 0.35
            ? `rgba(125, 211, 252, ${strokeAlpha})`
            : `rgba(167, 139, 250, ${strokeAlpha})`;
        ctx.lineWidth = intensity > 0.55 ? 1.25 : 0.85;
        ctx.stroke();

        if (fillAlpha > 0.005) {
          ctx.fillStyle = `rgba(96, 165, 250, ${fillAlpha})`;
          ctx.fill();
        }
      }

      // Rotating dual-elliptical orbital rings behind center
      ctx.save();
      ctx.translate(centerX, centerY);
      for (let k = 0; k < 2; k++) {
        ctx.save();
        ctx.rotate((k === 0 ? 1 : -1) * t * 0.14 + k * 0.65);
        ctx.scale(1.65, 0.52);
        ctx.beginPath();
        ctx.arc(0, 0, Math.min(width, height) * (0.48 + k * 0.14), 0, Math.PI * 2);
        ctx.strokeStyle =
          k === 0 ? 'rgba(167, 139, 250, 0.24)' : 'rgba(125, 211, 252, 0.22)';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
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

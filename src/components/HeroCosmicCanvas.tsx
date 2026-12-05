import { useEffect, useRef } from 'react';

interface HeroCosmicCanvasProps {
  activeScene?: number;
  className?: string;
}

interface FlowParticle {
  x: number;
  y: number;
  px: number;
  py: number;
  l: number;
  s: number;
}

interface OrbitParticle {
  x: number;
  y: number;
  px: number;
  py: number;
  k: number;
  a: number;
  j: number;
  sp: number;
}

interface RidgeParticle {
  x: number;
  y: number;
  px: number;
  py: number;
  gx: number;
  gz: number;
  sp: number;
  born: boolean;
}

interface WarpParticle {
  x: number;
  y: number;
  px: number;
  py: number;
  a: number;
  r: number;
  v: number;
}

const STREAM_COLORS = [
  'rgba(56, 189, 248, 0.72)',
  'rgba(68, 127, 231, 0.72)',
  'rgba(95, 55, 215, 0.72)',
  'rgba(167, 139, 250, 0.62)',
];

const SCENE_DURATION_MS = 5500;
const SCENE_COUNT = 6;

export function HeroCosmicCanvas({ activeScene, className = '' }: HeroCosmicCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const trailCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const geomCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const controlledSceneRef = useRef<number | undefined>(activeScene);

  useEffect(() => {
    controlledSceneRef.current = activeScene;
  }, [activeScene]);

  useEffect(() => {
    const container = containerRef.current;
    const trailCanvas = trailCanvasRef.current;
    const geomCanvas = geomCanvasRef.current;
    if (!container || !trailCanvas || !geomCanvas) return;

    const trailCtx = trailCanvas.getContext('2d');
    const geomCtx = geomCanvas.getContext('2d');
    if (!trailCtx || !geomCtx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let W = container.clientWidth || window.innerWidth;
    let H = container.clientHeight || window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let cx = W / 2;
    let cy = H * 0.48;
    let M = Math.min(W, H) * 0.55;
    let count = Math.round(Math.min(1050, Math.max(420, (W * H) / 1850)));

    let t = 0;
    let curScene = 0;
    let rafId = 0;
    let resizeTimer = 0;
    let isVisible = true;
    const startTime = performance.now();
    const weights = [1, 0, 0, 0, 0, 0];

    let flowParticles: FlowParticle[] = [];
    let orbitParticles: OrbitParticle[] = [];
    let ridgeParticles: RidgeParticle[] = [];
    let warpParticles: WarpParticle[] = [];

    const rand = Math.random;

    const initFlow = (p: FlowParticle) => {
      p.x = rand() * W;
      p.y = rand() * H;
      p.px = p.x;
      p.py = p.y;
      p.l = 80 + rand() * 200;
      p.s = 0.8 + rand() * 1.1;
    };

    const stepFlow = (p: FlowParticle): boolean => {
      const x = p.x;
      const y = p.y;
      const angle =
        Math.sin(x * 0.0023 + t * 0.2) * 1.6 +
        Math.cos(y * 0.0031 - t * 0.17) * 1.6 +
        Math.sin((x - y) * 0.0014 + t * 0.12) * 1.2;
      const dx = x - cx;
      const dy = y - cy;
      const swirl = Math.exp(-(Math.hypot(dx, dy) + 1) / M);
      const tangentAngle = Math.atan2(dy, dx) + 2.2;
      const vx = Math.cos(angle) * (1 - swirl * 0.75) + Math.cos(tangentAngle) * swirl * 0.95;
      const vy = Math.sin(angle) * (1 - swirl * 0.75) + Math.sin(tangentAngle) * swirl * 0.95;
      const mag = Math.hypot(vx, vy) || 1;
      p.x = x + (vx / mag) * p.s * 1.6;
      p.y = y + (vy / mag) * p.s * 1.6;
      p.l -= 1;
      return p.l > 0 && p.x > -20 && p.x < W + 20 && p.y > -20 && p.y < H + 20;
    };

    const initOrbit = (p: OrbitParticle, i: number) => {
      p.k = i % 7;
      p.a = rand() * Math.PI * 2;
      p.j = 1 + (rand() - 0.5) * 0.04;
      p.sp = 0.012 / (1 + p.k * 0.35);
      stepOrbit(p);
      p.px = p.x;
      p.py = p.y;
    };

    const stepOrbit = (p: OrbitParticle): boolean => {
      p.a += p.sp;
      const r = (0.1 + 0.075 * p.k) * Math.min(W, H) * 1.12 * p.j;
      const phase = t * 0.3 + p.k * 0.5;
      const tilt = 0.5 + 0.3 * Math.sin(t * 0.35 + p.k * 0.4);
      const ex = r * Math.cos(p.a);
      const ey = r * Math.sin(p.a) * tilt;
      p.x = cx + ex * Math.cos(phase) - ey * Math.sin(phase);
      p.y = cy + ex * Math.sin(phase) + ey * Math.cos(phase);
      return true;
    };

    const initRidge = (p: RidgeParticle) => {
      p.gx = rand() * 2 - 1;
      p.gz = p.born ? 0 : rand();
      p.born = true;
      p.sp = 0.0022 + rand() * 0.0008;
      stepRidge(p);
      p.px = p.x;
      p.py = p.y;
    };

    const stepRidge = (p: RidgeParticle): boolean => {
      p.gz += p.sp;
      const s = Math.pow(p.gz, 1.6) * 1.2 + 0.04;
      const wave =
        Math.sin(p.gx * 5 + t * 1.3 + p.gz * 7) * 0.6 + Math.sin(p.gx * 9 - t * 0.9) * 0.4;
      p.x = cx + p.gx * W * 0.75 * s;
      p.y = H * 0.58 + H * 0.62 * s - wave * s * H * 0.2;
      return p.gz < 1;
    };

    const initWarp = (p: WarpParticle) => {
      p.a = rand() * Math.PI * 2;
      p.r = rand() * 40 + 4;
      p.v = 1.012 + rand() * 0.02;
      stepWarp(p);
      p.px = p.x;
      p.py = p.y;
    };

    const stepWarp = (p: WarpParticle): boolean => {
      p.r = p.r * p.v + 0.4;
      p.x = cx + Math.cos(p.a) * p.r * 1.25;
      p.y = cy + Math.sin(p.a) * p.r * 0.8;
      return p.x > -30 && p.x < W + 30 && p.y > -30 && p.y < H + 30;
    };

    const setupCanvases = () => {
      W = container.clientWidth || window.innerWidth;
      H = container.clientHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cx = W / 2;
      cy = H * 0.48;
      M = Math.min(W, H) * 0.55;
      count = Math.round(Math.min(1050, Math.max(420, (W * H) / 1850)));

      for (const cv of [trailCanvas, geomCanvas]) {
        cv.width = W * dpr;
        cv.height = H * dpr;
        cv.style.width = `${W}px`;
        cv.style.height = `${H}px`;
      }

      trailCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      trailCtx.clearRect(0, 0, W, H);
      geomCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      geomCtx.clearRect(0, 0, W, H);

      flowParticles = Array.from({ length: count }, () => {
        const p: FlowParticle = { x: 0, y: 0, px: 0, py: 0, l: 0, s: 1 };
        initFlow(p);
        stepFlow(p);
        p.px = p.x;
        p.py = p.y;
        return p;
      });

      orbitParticles = Array.from({ length: count }, (_, i) => {
        const p: OrbitParticle = { x: 0, y: 0, px: 0, py: 0, k: 0, a: 0, j: 1, sp: 0.01 };
        initOrbit(p, i);
        return p;
      });

      ridgeParticles = Array.from({ length: count }, () => {
        const p: RidgeParticle = {
          x: 0,
          y: 0,
          px: 0,
          py: 0,
          gx: 0,
          gz: 0,
          sp: 0.0025,
          born: false,
        };
        initRidge(p);
        return p;
      });

      warpParticles = Array.from({ length: count }, () => {
        const p: WarpParticle = { x: 0, y: 0, px: 0, py: 0, a: 0, r: 10, v: 1.02 };
        initWarp(p);
        return p;
      });
    };

    const drawWireframeTerrain = (ctx: CanvasRenderingContext2D, alpha: number, timeVal: number) => {
      const cols = 34;
      const rows = 20;
      const horizonY = H * 0.45;
      const grid: Array<Array<{ x: number; y: number }>> = [];

      for (let r = 0; r <= rows; r++) {
        const rowPts: Array<{ x: number; y: number }> = [];
        const depth = r / rows; // 0 = far horizon, 1 = foreground
        const persp = Math.pow(depth, 1.85);
        const spreadX = W * (0.18 + persp * 1.15);
        const baseY = horizonY + persp * (H * 0.7);

        for (let c = 0; c <= cols; c++) {
          const u = c / cols - 0.5;
          const wave =
            Math.sin(u * 6.5 + timeVal * 2.1 + depth * 4.5) * 0.55 +
            Math.cos(u * 10.5 - timeVal * 1.4 + depth * 6.2) * 0.35;
          const hill = Math.exp(-u * u * 3.5) * 0.65;
          const elevation = (wave * 0.48 - hill * 0.55) * H * 0.24 * (0.12 + persp);
          rowPts.push({
            x: cx + u * spreadX,
            y: baseY + elevation,
          });
        }
        grid.push(rowPts);
      }

      ctx.save();
      ctx.lineWidth = 1.15;

      for (let r = 0; r < rows; r++) {
        const depth = r / rows;
        const fadeEdge = Math.min(1, depth * 3.2) * (1 - Math.max(0, depth - 0.88) * 4);
        const rowAlpha = alpha * Math.max(0.04, Math.min(0.85, fadeEdge * 0.78));

        const grad = ctx.createLinearGradient(0, horizonY, W, H);
        grad.addColorStop(0, `rgba(68, 127, 231, ${rowAlpha})`);
        grad.addColorStop(0.55, `rgba(95, 55, 215, ${rowAlpha})`);
        grad.addColorStop(1, `rgba(195, 107, 240, ${rowAlpha * 0.9})`);
        ctx.strokeStyle = grad;

        ctx.beginPath();
        for (let c = 0; c <= cols; c++) {
          const pt = grid[r][c];
          if (c === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.stroke();
      }

      for (let c = 0; c <= cols; c++) {
        const u = Math.abs(c / cols - 0.5) * 2;
        const colAlpha = alpha * Math.max(0.1, 0.72 * (1 - u * 0.6));
        ctx.strokeStyle = `rgba(95, 102, 245, ${colAlpha})`;
        ctx.beginPath();
        for (let r = 0; r <= rows; r++) {
          const pt = grid[r][c];
          if (r === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.stroke();
      }
      ctx.restore();
    };

    const drawGlassDiscRing = (ctx: CanvasRenderingContext2D, alpha: number, timeVal: number) => {
      const discCount = 38;
      const ringRadius = Math.min(W, H) * 0.27;
      const discs: Array<{
        x: number;
        y: number;
        z: number;
        rx: number;
        ry: number;
        rot: number;
        hueMix: number;
      }> = [];

      for (let i = 0; i < discCount; i++) {
        const angle = (i / discCount) * Math.PI * 2 + timeVal * 0.42;
        const spiralOffset = Math.sin(angle * 2 + timeVal * 0.9) * 0.14;
        const r = ringRadius * (0.92 + spiralOffset);

        const x3d = Math.cos(angle) * r;
        const y3d = Math.sin(angle) * r * 0.88;
        const z3d = Math.sin(angle * 2 - timeVal * 0.7) * (ringRadius * 0.34);

        const perspective = 1 + z3d / (ringRadius * 3.4);
        const discSize = Math.min(W, H) * 0.068 * perspective;
        const tiltRatio = 0.34 + 0.58 * Math.abs(Math.cos(angle * 1.5 + timeVal * 0.85));

        discs.push({
          x: cx + x3d * 1.12,
          y: cy + y3d * 0.86 + Math.cos(angle + timeVal * 0.5) * 14,
          z: z3d,
          rx: discSize,
          ry: discSize * tiltRatio,
          rot: angle + Math.PI * 0.32,
          hueMix: 0.5 + 0.5 * Math.sin(angle + timeVal * 0.6),
        });
      }

      discs.sort((a, b) => a.z - b.z);

      ctx.save();
      for (const d of discs) {
        const depthAlpha = alpha * (0.55 + 0.35 * ((d.z / ringRadius + 0.4) / 0.8));
        const rCol = Math.round(68 + d.hueMix * 68);
        const gCol = Math.round(115 - d.hueMix * 45);
        const bCol = Math.round(235 - d.hueMix * 15);

        ctx.save();
        ctx.translate(d.x, d.y);
        ctx.rotate(d.rot);

        ctx.beginPath();
        ctx.ellipse(0, 0, Math.max(2, d.rx), Math.max(2, d.ry), 0, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${Math.min(0.28, depthAlpha * 0.28)})`;
        ctx.fill();
        ctx.lineWidth = 1.25;
        ctx.strokeStyle = `rgba(${Math.min(255, rCol + 60)}, ${Math.min(255, gCol + 45)}, 255, ${Math.min(0.85, depthAlpha * 0.78)})`;
        ctx.stroke();

        ctx.restore();
      }
      ctx.restore();
    };

    const renderParticleScenes = (fadeTrails: boolean) => {
      if (fadeTrails) {
        trailCtx.globalCompositeOperation = 'destination-out';
        trailCtx.globalAlpha = 1;
        trailCtx.fillStyle = 'rgba(0, 0, 0, 0.085)';
        trailCtx.fillRect(0, 0, W, H);
      }

      trailCtx.globalCompositeOperation = 'lighter';
      trailCtx.lineWidth = 1.15;

      const drawGroup = (
        weight: number,
        len: number,
        stepFn: (idx: number) => { px: number; py: number; x: number; y: number; alive: boolean },
        resetFn: (idx: number) => void
      ) => {
        if (weight < 0.01) return;
        trailCtx.globalAlpha = weight;
        for (let c = 0; c < 4; c++) {
          trailCtx.strokeStyle = STREAM_COLORS[c];
          trailCtx.beginPath();
          for (let k = c; k < len; k += 4) {
            const res = stepFn(k);
            if (!res.alive) {
              resetFn(k);
              continue;
            }
            trailCtx.moveTo(res.px, res.py);
            trailCtx.lineTo(res.x, res.y);
          }
          trailCtx.stroke();
        }
      };

      // Scene 0: Streamline Vortex
      drawGroup(
        weights[0],
        flowParticles.length,
        (idx) => {
          const p = flowParticles[idx];
          p.px = p.x;
          p.py = p.y;
          const alive = stepFlow(p);
          return { px: p.px, py: p.py, x: p.x, y: p.y, alive };
        },
        (idx) => {
          initFlow(flowParticles[idx]);
        }
      );

      // Scene 1: Orbital Rings
      drawGroup(
        weights[1],
        orbitParticles.length,
        (idx) => {
          const p = orbitParticles[idx];
          p.px = p.x;
          p.py = p.y;
          const alive = stepOrbit(p);
          return { px: p.px, py: p.py, x: p.x, y: p.y, alive };
        },
        (idx) => {
          initOrbit(orbitParticles[idx], idx);
        }
      );

      // Scene 2: Particle Wave Mountain
      drawGroup(
        weights[2],
        ridgeParticles.length,
        (idx) => {
          const p = ridgeParticles[idx];
          p.px = p.x;
          p.py = p.y;
          const alive = stepRidge(p);
          return { px: p.px, py: p.py, x: p.x, y: p.y, alive };
        },
        (idx) => {
          initRidge(ridgeParticles[idx]);
        }
      );

      // Scene 3: Radial Warp Streaks
      drawGroup(
        weights[3],
        warpParticles.length,
        (idx) => {
          const p = warpParticles[idx];
          p.px = p.x;
          p.py = p.y;
          const alive = stepWarp(p);
          return { px: p.px, py: p.py, x: p.x, y: p.y, alive };
        },
        (idx) => {
          initWarp(warpParticles[idx]);
        }
      );
    };

    const renderGeometricScenes = () => {
      geomCtx.clearRect(0, 0, W, H);
      if (weights[4] > 0.01) {
        drawWireframeTerrain(geomCtx, weights[4], t * 1.45);
      }
      if (weights[5] > 0.01) {
        drawGlassDiscRing(geomCtx, weights[5], t * 1.35);
      }
    };

    const tick = () => {
      if (isVisible) {
        const controlled = controlledSceneRef.current;
        if (typeof controlled === 'number') {
          curScene = ((controlled % SCENE_COUNT) + SCENE_COUNT) % SCENE_COUNT;
        } else {
          const elapsedMs = performance.now() - startTime;
          curScene = Math.floor(elapsedMs / SCENE_DURATION_MS) % SCENE_COUNT;
        }

        for (let i = 0; i < SCENE_COUNT; i++) {
          const prev = weights[i];
          const next = Math.max(0, Math.min(1, prev + (i === curScene ? 0.025 : -0.025)));
          if (prev < 0.01 && next >= 0.01) {
            if (i === 0) flowParticles.forEach(initFlow);
            if (i === 1) orbitParticles.forEach(initOrbit);
            if (i === 2) ridgeParticles.forEach(initRidge);
            if (i === 3) warpParticles.forEach(initWarp);
          }
          weights[i] = next;
        }

        renderParticleScenes(true);
        renderGeometricScenes();
        t += 0.004;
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
      setupCanvases();
      if (prefersReduced) {
        weights.fill(0);
        weights[0] = 1;
        for (let i = 0; i < 220; i++) {
          renderParticleScenes(false);
          t += 0.004;
        }
      } else {
        // Pre-warm initial trails so hero animation is immediately visible on first paint
        for (let i = 0; i < 55; i++) {
          renderParticleScenes(true);
          t += 0.004;
        }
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
          'radial-gradient(70vmax 45vmax at 50% 68%, rgba(95, 55, 215, 0.26), transparent 72%), #03040D',
      }}
    >
      <canvas ref={trailCanvasRef} className="absolute inset-0 w-full h-full block" />
      <canvas ref={geomCanvasRef} className="absolute inset-0 w-full h-full block" />
    </div>
  );
}

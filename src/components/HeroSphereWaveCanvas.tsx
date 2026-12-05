import { useEffect, useRef } from 'react';

interface HeroSphereWaveCanvasProps {
  className?: string;
}

interface SphereVertex {
  x: number;
  y: number;
  z: number;
  seed: number;
  isHub: boolean;
}

interface SphereEdge {
  a: number;
  b: number;
}

interface OrbitBadge {
  lat: number;
  lon: number;
  radiusScale: number;
  kind: 'chart' | 'team' | 'neural' | 'layers' | 'globe' | 'code';
  accent: string;
}

interface DustParticle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
  tint: string;
}

function seeded(i: number): number {
  const n = Math.sin(i * 127.1 + 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function drawMiniGlyph(
  ctx: CanvasRenderingContext2D,
  kind: OrbitBadge['kind'],
  size: number,
  color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(1.1, size * 0.11);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const s = size * 0.44;
  if (kind === 'chart') {
    // Rising bar chart inside node
    const w = s * 0.36;
    ctx.fillRect(-s * 0.72, s * 0.1, w, s * 0.6);
    ctx.fillRect(-s * 0.18, -s * 0.25, w, s * 0.95);
    ctx.fillRect(s * 0.36, -s * 0.65, w, s * 1.35);
  } else if (kind === 'team') {
    // Connected network trio
    ctx.beginPath();
    ctx.arc(0, -s * 0.32, s * 0.26, 0, Math.PI * 2);
    ctx.arc(-s * 0.56, s * 0.22, s * 0.2, 0, Math.PI * 2);
    ctx.arc(s * 0.56, s * 0.22, s * 0.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.52, s * 0.72);
    ctx.quadraticCurveTo(0, s * 0.25, s * 0.52, s * 0.72);
    ctx.stroke();
  } else if (kind === 'neural') {
    // Central hub + 3 linked satellites
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-s * 0.65, -s * 0.45);
    ctx.moveTo(0, 0);
    ctx.lineTo(s * 0.65, -s * 0.45);
    ctx.moveTo(0, 0);
    ctx.lineTo(0, s * 0.72);
    ctx.stroke();
    for (const [px, py, r] of [
      [0, 0, s * 0.24],
      [-s * 0.65, -s * 0.45, s * 0.16],
      [s * 0.65, -s * 0.45, s * 0.16],
      [0, s * 0.72, s * 0.16],
    ] as const) {
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'layers') {
    // Stacked isometric diamond layers
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.65);
    ctx.lineTo(s * 0.75, -s * 0.2);
    ctx.lineTo(0, s * 0.22);
    ctx.lineTo(-s * 0.75, -s * 0.2);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.75, s * 0.24);
    ctx.lineTo(0, s * 0.68);
    ctx.lineTo(s * 0.75, s * 0.24);
    ctx.stroke();
  } else if (kind === 'globe') {
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.68, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.32, s * 0.68, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.68, 0);
    ctx.lineTo(s * 0.68, 0);
    ctx.stroke();
  } else {
    // Code chevrons
    ctx.beginPath();
    ctx.moveTo(-s * 0.28, -s * 0.42);
    ctx.lineTo(-s * 0.72, 0);
    ctx.lineTo(-s * 0.28, s * 0.42);
    ctx.moveTo(s * 0.28, -s * 0.42);
    ctx.lineTo(s * 0.72, 0);
    ctx.lineTo(s * 0.28, s * 0.42);
    ctx.stroke();
  }

  ctx.restore();
}

export function HeroSphereWaveCanvas({ className = '' }: HeroSphereWaveCanvasProps) {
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
    let H = container.clientHeight || window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = 0;
    let resizeTimer = 0;
    let isVisible = true;
    let time = 0;
    let pointerX = 0;
    let pointerY = 0;
    let smoothPointerX = 0;
    let smoothPointerY = 0;

    // Build Fibonacci geodesic point distribution on a unit sphere
    const vertexCount = 92;
    const vertices: SphereVertex[] = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < vertexCount; i++) {
      const y = 1 - (i / (vertexCount - 1)) * 2;
      const rad = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      vertices.push({
        x: Math.cos(theta) * rad,
        y,
        z: Math.sin(theta) * rad,
        seed: seeded(i + 1),
        isHub: i % 6 === 0,
      });
    }

    // Triangulate / connect nearest neighbors to form wireframe geodesic network
    const edges: SphereEdge[] = [];
    const maxEdgeDist = 0.56;
    for (let i = 0; i < vertexCount; i++) {
      for (let j = i + 1; j < vertexCount; j++) {
        const dx = vertices[i].x - vertices[j].x;
        const dy = vertices[i].y - vertices[j].y;
        const dz = vertices[i].z - vertices[j].z;
        const dist = Math.hypot(dx, dy, dz);
        if (dist < maxEdgeDist) {
          edges.push({ a: i, b: j });
        }
      }
    }

    const badges: OrbitBadge[] = [
      { lat: -0.25, lon: 0.35, radiusScale: 0.92, kind: 'chart', accent: '#60A5FA' },
      { lat: 0.15, lon: 1.45, radiusScale: 0.88, kind: 'team', accent: '#818CF8' },
      { lat: 0.52, lon: -0.75, radiusScale: 0.95, kind: 'neural', accent: '#38BDF8' },
      { lat: -0.58, lon: 2.3, radiusScale: 0.9, kind: 'layers', accent: '#C084FC' },
      { lat: 0.35, lon: 3.1, radiusScale: 0.94, kind: 'globe', accent: '#60A5FA' },
      { lat: -0.1, lon: 4.35, radiusScale: 0.96, kind: 'code', accent: '#A78BFA' },
    ];

    let dust: DustParticle[] = [];

    const setup = () => {
      W = container.clientWidth || window.innerWidth;
      H = container.clientHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      dust = Array.from({ length: 65 }, (_, i) => ({
        x: seeded(i * 3 + 1) * W,
        y: seeded(i * 3 + 2) * H,
        r: 0.7 + seeded(i * 3 + 3) * 1.9,
        vx: (seeded(i * 7 + 4) - 0.35) * 0.22,
        vy: (seeded(i * 7 + 5) - 0.5) * 0.16,
        alpha: 0.18 + seeded(i * 7 + 6) * 0.55,
        phase: seeded(i * 11) * Math.PI * 2,
        tint: i % 3 === 0 ? '192, 132, 252' : i % 2 === 0 ? '96, 165, 250' : '165, 180, 252',
      }));
    };

    const drawFrame = (t: number) => {
      ctx.clearRect(0, 0, W, H);

      smoothPointerX += (pointerX - smoothPointerX) * 0.06;
      smoothPointerY += (pointerY - smoothPointerY) * 0.06;

      const isDesktop = W >= 1024;
      const sphereCenterX = isDesktop ? W * 0.255 : W * 0.5;
      const sphereCenterY = isDesktop ? H * 0.5 : H * 0.34;
      const sphereRadius = isDesktop
        ? Math.min(W * 0.175, H * 0.295, 240)
        : Math.min(W * 0.31, H * 0.21, 155);

      // Subtle periodic shimmer pulse matching the reference recording
      const shimmerCycle = 0.88 + 0.12 * Math.sin(t * 0.95);

      // 1. Ambient Cosmic Dust & Bokhe Motes
      for (const p of dust) {
        if (!prefersReduced) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x > W + 16) p.x = -16;
          if (p.x < -16) p.x = W + 16;
          if (p.y > H + 16) p.y = -16;
          if (p.y < -16) p.y = H + 16;
        }
        const twinkle = 0.55 + 0.45 * Math.sin(t * 1.7 + p.phase);
        ctx.fillStyle = `rgba(${p.tint}, ${p.alpha * twinkle})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Radiant Atmospheric Glow Behind Sphere & Ribbon Exit
      const sphereGlow = ctx.createRadialGradient(
        sphereCenterX,
        sphereCenterY,
        sphereRadius * 0.12,
        sphereCenterX,
        sphereCenterY,
        sphereRadius * 1.95
      );
      sphereGlow.addColorStop(0, `rgba(68, 127, 231, ${0.34 * shimmerCycle})`);
      sphereGlow.addColorStop(0.45, `rgba(95, 55, 215, ${0.22 * shimmerCycle})`);
      sphereGlow.addColorStop(0.8, 'rgba(95, 55, 215, 0.05)');
      sphereGlow.addColorStop(1, 'rgba(3, 4, 13, 0)');
      ctx.fillStyle = sphereGlow;
      ctx.beginPath();
      ctx.arc(sphereCenterX, sphereCenterY, sphereRadius * 1.95, 0, Math.PI * 2);
      ctx.fill();

      // 3. Flowing Energy Ribbon Waves Streaming From Sphere Across Right Side
      const waveStartX = sphereCenterX + sphereRadius * 0.15;
      const waveEndX = W + 40;
      const waveSpan = Math.max(240, waveEndX - waveStartX);
      const ribbonCount = 28;
      const ribbonSteps = 90;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      for (let r = 0; r < ribbonCount; r++) {
        const rn = r / (ribbonCount - 1);
        const ribbonOffset = rn - 0.5;
        const centerBand = Math.pow(Math.sin(rn * Math.PI), 0.72);
        const strandAlpha = (0.09 + centerBand * 0.25 + (r % 5 === 0 ? 0.09 : 0)) * shimmerCycle;

        const grad = ctx.createLinearGradient(waveStartX, sphereCenterY, W, sphereCenterY);
        grad.addColorStop(0, `rgba(56, 189, 248, ${strandAlpha * 0.85})`);
        grad.addColorStop(0.28, `rgba(68, 127, 231, ${strandAlpha * 1.05})`);
        grad.addColorStop(0.65, `rgba(139, 92, 246, ${strandAlpha * 1.2})`);
        grad.addColorStop(1, `rgba(192, 132, 252, ${strandAlpha * 0.35})`);

        ctx.beginPath();
        for (let s = 0; s <= ribbonSteps; s++) {
          const u = s / ribbonSteps;
          const x = waveStartX + u * waveSpan;

          // Pinch inside sphere at u=0, fan gently across right half, taper softly at far right
          const fanEnvelope = Math.sin(Math.min(1, u * 1.25) * Math.PI * 0.5) * (1 - u * 0.28);
          const harmonic1 =
            Math.sin(u * 5.2 - t * 1.35 + rn * 3.1) * (sphereRadius * 0.42) * fanEnvelope;
          const harmonic2 =
            Math.cos(u * 9.0 + t * 0.9 - rn * 2.2) * (sphereRadius * 0.18) * fanEnvelope;
          const twist =
            ribbonOffset *
            sphereRadius *
            1.15 *
            (0.24 + 0.92 * Math.sin(u * Math.PI * 0.85)) *
            (0.75 + 0.32 * Math.cos(u * 4.4 - t * 0.8));

          const baseAxisY =
            sphereCenterY +
            (isDesktop ? -u * H * 0.02 : H * 0.18 * u) +
            smoothPointerY * 14 * u;

          const y = baseAxisY + harmonic1 + harmonic2 + twist;
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        ctx.lineWidth = r % 5 === 0 ? 1.5 : 0.95;
        ctx.strokeStyle = grad;
        ctx.stroke();

        // Luminous data motes drifting along key wave strands
        if (r % 3 === 0) {
          for (let m = 0; m < 3; m++) {
            const u = ((t * 0.16 + rn * 0.7 + m * 0.33) % 1);
            const x = waveStartX + u * waveSpan;
            const fanEnvelope = Math.sin(Math.min(1, u * 1.25) * Math.PI * 0.5) * (1 - u * 0.28);
            const harmonic1 =
              Math.sin(u * 5.2 - t * 1.35 + rn * 3.1) * (sphereRadius * 0.42) * fanEnvelope;
            const harmonic2 =
              Math.cos(u * 9.0 + t * 0.9 - rn * 2.2) * (sphereRadius * 0.18) * fanEnvelope;
            const twist =
              ribbonOffset *
              sphereRadius *
              1.15 *
              (0.24 + 0.92 * Math.sin(u * Math.PI * 0.85)) *
              (0.75 + 0.32 * Math.cos(u * 4.4 - t * 0.8));
            const baseAxisY =
              sphereCenterY +
              (isDesktop ? -u * H * 0.02 : H * 0.18 * u) +
              smoothPointerY * 14 * u;
            const y = baseAxisY + harmonic1 + harmonic2 + twist;

            const moteAlpha = Math.sin(u * Math.PI) * 0.8 * shimmerCycle;
            ctx.fillStyle = `rgba(224, 231, 255, ${moteAlpha})`;
            ctx.beginPath();
            ctx.arc(x, y, 1.55, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      ctx.restore();

      // 4. Rotate & Project 3D Network Sphere Vertices
      const rotY = t * 0.28 + smoothPointerX * 0.25;
      const rotX = 0.22 * Math.sin(t * 0.19) + smoothPointerY * 0.18;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      const projectPoint = (px: number, py: number, pz: number, rScale = 1) => {
        const rx = px * cosY - pz * sinY;
        const rz1 = px * sinY + pz * cosY;
        const ry = py * cosX - rz1 * sinX;
        const rz = py * sinX + rz1 * cosX;
        const perspective = 3.2 / (3.2 - rz * 0.72);
        return {
          sx: sphereCenterX + rx * sphereRadius * rScale * perspective,
          sy: sphereCenterY + ry * sphereRadius * rScale * perspective,
          z: rz,
          perspective,
        };
      };

      const projected = vertices.map((v) => projectPoint(v.x, v.y, v.z));

      // Subtle Orbital Halo Rings framing the sphere
      ctx.save();
      for (const ring of [
        { scale: 1.07, tilt: -0.35, speed: 0.25, color: 'rgba(96, 165, 250, 0.22)' },
        { scale: 1.15, tilt: 0.42, speed: -0.18, color: 'rgba(167, 139, 250, 0.18)' },
      ]) {
        ctx.beginPath();
        ctx.ellipse(
          sphereCenterX,
          sphereCenterY,
          sphereRadius * ring.scale,
          sphereRadius * ring.scale * 0.44,
          ring.tilt + Math.sin(t * ring.speed) * 0.08,
          0,
          Math.PI * 2
        );
        ctx.lineWidth = 1;
        ctx.strokeStyle = ring.color;
        ctx.stroke();
      }
      ctx.restore();

      // Draw Geodesic Wireframe Edges (depth-faded)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const edge of edges) {
        const a = projected[edge.a];
        const b = projected[edge.b];
        const avgZ = (a.z + b.z) * 0.5;
        const depth = Math.max(0.08, Math.min(1, (avgZ + 1.05) * 0.48));
        const edgeAlpha = (0.08 + depth * 0.42) * shimmerCycle;
        const useViolet = (edge.a + edge.b) % 3 === 0;

        ctx.strokeStyle = useViolet
          ? `rgba(139, 92, 246, ${edgeAlpha})`
          : `rgba(56, 189, 248, ${edgeAlpha})`;
        ctx.lineWidth = avgZ > 0 ? 1.05 : 0.65;
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.stroke();
      }

      // Draw Sphere Vertex Dots
      for (let i = 0; i < vertices.length; i++) {
        const pt = projected[i];
        const v = vertices[i];
        const depth = Math.max(0.1, Math.min(1, (pt.z + 1) * 0.5));
        const dotR = (v.isHub ? 2.6 : 1.55) * pt.perspective;
        const pulse = 0.72 + 0.28 * Math.sin(t * 2.2 + v.seed * 12);
        const alpha = (0.2 + depth * 0.75) * pulse * shimmerCycle;

        ctx.fillStyle =
          i % 4 === 0
            ? `rgba(192, 132, 252, ${alpha})`
            : `rgba(125, 211, 252, ${alpha})`;
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, dotR, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 5. Project & Render Embedded Interactive-Style Circular Icon Nodes on Sphere (Back to Front)
      const badgeDrawList = badges
        .map((badge) => {
          const bx = Math.cos(badge.lat) * Math.cos(badge.lon);
          const by = Math.sin(badge.lat);
          const bz = Math.cos(badge.lat) * Math.sin(badge.lon);
          const proj = projectPoint(bx, by, bz, badge.radiusScale);
          return { badge, proj };
        })
        .sort((a, b) => a.proj.z - b.proj.z);

      for (const { badge, proj } of badgeDrawList) {
        const frontFactor = Math.max(0.18, Math.min(1, (proj.z + 1.05) * 0.52));
        const nodeRadius =
          (isDesktop ? 16 : 12) * (0.72 + frontFactor * 0.42) * proj.perspective;

        ctx.save();
        ctx.globalAlpha = (0.26 + frontFactor * 0.74) * shimmerCycle;

        // Soft outer radial halo
        const halo = ctx.createRadialGradient(
          proj.sx,
          proj.sy,
          nodeRadius * 0.3,
          proj.sx,
          proj.sy,
          nodeRadius * 1.9
        );
        halo.addColorStop(0, `${badge.accent}55`);
        halo.addColorStop(1, 'rgba(3, 4, 13, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(proj.sx, proj.sy, nodeRadius * 1.9, 0, Math.PI * 2);
        ctx.fill();

        // Frosted Dark Glass Badge Circle
        ctx.fillStyle = 'rgba(13, 18, 46, 0.86)';
        ctx.beginPath();
        ctx.arc(proj.sx, proj.sy, nodeRadius, 0, Math.PI * 2);
        ctx.fill();

        ctx.lineWidth = proj.z > 0 ? 1.5 : 1.0;
        ctx.strokeStyle = badge.accent;
        ctx.stroke();

        // Crisp Vector Glyph inside Badge
        ctx.translate(proj.sx, proj.sy);
        drawMiniGlyph(ctx, badge.kind, nodeRadius * 1.05, '#E0E7FF');
        ctx.restore();
      }
    };

    const tick = () => {
      if (isVisible) {
        drawFrame(time);
        time += 0.016;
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

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const start = () => {
      window.cancelAnimationFrame(rafId);
      setup();
      if (prefersReduced) {
        drawFrame(1.4);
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
      window.removeEventListener('pointermove', onPointerMove);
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
          'radial-gradient(64% 72% at 26% 50%, rgba(68, 127, 231, 0.16) 0%, rgba(95, 55, 215, 0.14) 38%, rgba(3, 4, 13, 0) 76%), #060718',
      }}
    >
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />
    </div>
  );
}

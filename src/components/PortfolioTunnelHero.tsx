import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import aiLabImg from '../assets/images/dept_ai_lab_1795861592932.jpg';
import appDevImg from '../assets/images/dept_app_dev_1796290020392.jpg';
import devionxOpticsImg from '../assets/images/case_devionx_tech_1796293389598.jpg';
import enterpriseGridImg from '../assets/images/case_enterprise_grid_1796293392150.jpg';
import vrampAutoImg from '../assets/images/case_vramp_automation_1796293390649.jpg';

interface PortfolioSlide {
  num: string;
  k: string;
  h: string;
  s: string;
  c: number;
  image: string;
}

const TAU = Math.PI * 2;

const SLIDES: PortfolioSlide[] = [
  {
    num: '01',
    k: 'Innovation',
    h: 'Ideas turned into AI products',
    s: 'We research, prototype and launch new AI products with you, fast.',
    c: 0xffc93c,
    image: devionxOpticsImg,
  },
  {
    num: '02',
    k: 'IT Solutions',
    h: 'Software and IT solutions',
    s: 'Custom software, cloud and support, built with AI at the core.',
    c: 0x4d9bff,
    image: appDevImg,
  },
  {
    num: '03',
    k: 'AI Automation',
    h: 'Automation that works for you',
    s: 'AI agents and workflows that take over repetitive work across your teams.',
    c: 0xb06bff,
    image: vrampAutoImg,
  },
  {
    num: '04',
    k: 'Data & Analytics',
    h: 'Data that explains itself',
    s: 'Dashboards and predictions that turn company data into clear decisions.',
    c: 0x38e1ff,
    image: enterpriseGridImg,
  },
  {
    num: '05',
    k: 'Generative AI',
    h: 'Assistants trained on your knowledge',
    s: 'Chat and content assistants built on your own documents and data.',
    c: 0xff6b8b,
    image: aiLabImg,
  },
];

const N = SLIDES.length;
const GAP = 9;
const SIDE = 3.25;
const RS = 6;
const NR = 14;
const STAR_COUNT = 650;

const side = (n: number) => (((n % 2) + 2) % 2 ? SIDE : -SIDE);
const smoothstep = (p: number) => p * p * (3 - 2 * p);

function drawRectCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  sx: number,
  sy: number,
  w: number,
  h: number
) {
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  if (!iw || !ih) return;
  const scale = Math.max(w / iw, h / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  const dx = sx + (w - dw) * 0.5;
  const dy = sy + (h - dh) * 0.5;
  ctx.drawImage(img, dx, dy, dw, dh);
}

function drawCardTexture(
  ctx: CanvasRenderingContext2D,
  p: PortfolioSlide,
  i: number,
  img?: HTMLImageElement
) {
  const W = 768;
  const Hh = 480;
  const cut = 38;
  const col = `#${new THREE.Color().setHex(p.c, THREE.LinearSRGBColorSpace).getHexString(THREE.LinearSRGBColorSpace)}`;

  const traceFrame = (inset = 0) => {
    const c = Math.max(8, cut - inset * 0.4);
    ctx.beginPath();
    ctx.moveTo(c + inset, inset);
    ctx.lineTo(W - inset, inset);
    ctx.lineTo(W - inset, Hh - c - inset);
    ctx.lineTo(W - c - inset, Hh - inset);
    ctx.lineTo(inset, Hh - inset);
    ctx.lineTo(inset, c + inset);
    ctx.closePath();
  };

  ctx.clearRect(0, 0, W, Hh);
  ctx.save();
  traceFrame();
  ctx.clip();

  // Deep cyber glass base gradient fallback
  const g = ctx.createLinearGradient(0, 0, W, Hh);
  g.addColorStop(0, '#0e1530');
  g.addColorStop(0.55, '#070b1a');
  g.addColorStop(1, '#03050c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, Hh);

  // Full-card realistic dark futuristic image
  if (img && img.complete && img.naturalWidth > 0) {
    drawRectCoverImage(ctx, img, 0, 0, W, Hh);
  }

  // Subtle ambient neon color glow to harmonize image with tunnel palette
  const glow = ctx.createRadialGradient(W * 0.72, Hh * 0.42, 0, W * 0.72, Hh * 0.42, 460);
  glow.addColorStop(0, `${col}2a`);
  glow.addColorStop(0.6, `${col}0e`);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, Hh);

  // Subtle readability feather behind top-left HUD badge and bottom-left title
  const topLeftFade = ctx.createRadialGradient(135, 54, 12, 135, 54, 240);
  topLeftFade.addColorStop(0, 'rgba(4, 7, 18, 0.72)');
  topLeftFade.addColorStop(1, 'rgba(4, 7, 18, 0)');
  ctx.fillStyle = topLeftFade;
  ctx.fillRect(0, 0, W, Hh);

  const bottomFade = ctx.createLinearGradient(0, Hh * 0.42, 0, Hh);
  bottomFade.addColorStop(0, 'rgba(4, 7, 18, 0)');
  bottomFade.addColorStop(0.55, 'rgba(4, 7, 18, 0.54)');
  bottomFade.addColorStop(1, 'rgba(3, 5, 14, 0.9)');
  ctx.fillStyle = bottomFade;
  ctx.fillRect(0, 0, W, Hh);

  // Light holographic grid & scanlines over the card surface
  ctx.strokeStyle = `${col}14`;
  ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, Hh);
    ctx.stroke();
  }
  for (let y = 0; y < Hh; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(255, 255, 255, 0.02)';
  for (let y = 0; y < Hh; y += 4) {
    ctx.fillRect(0, y, W, 1);
  }

  // Top-left glass specular highlight
  const sheen = ctx.createLinearGradient(0, 0, W * 0.55, Hh * 0.5);
  sheen.addColorStop(0, 'rgba(255, 255, 255, 0.1)');
  sheen.addColorStop(0.5, 'rgba(255, 255, 255, 0.02)');
  sheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, W, Hh);

  // Top HUD status + index tag
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.arc(52, 52, 5, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#ffffffcc';
  ctx.font = '600 14px Sora,system-ui,sans-serif';
  ctx.fillText(`MINDLYFT // ${p.num}`, 68, 57);

  // Card title
  ctx.fillStyle = '#fff';
  ctx.font = '400 38px Sora,system-ui,sans-serif';
  ctx.fillText(p.k, 44, Hh - 68);

  // Progress underline
  ctx.fillStyle = '#ffffff24';
  ctx.fillRect(44, Hh - 42, 300, 3);
  ctx.fillStyle = col;
  ctx.fillRect(44, Hh - 42, 90 + i * 42, 3);
  ctx.restore();

  // Inner glass bezel border
  traceFrame(10);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Crisp outer chamfer border
  traceFrame();
  ctx.strokeStyle = `${col}c8`;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Glowing corner brackets
  ctx.strokeStyle = col;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cut, 2);
  ctx.lineTo(132, 2);
  ctx.moveTo(2, cut);
  ctx.lineTo(2, 118);
  ctx.moveTo(W - cut, Hh - 2);
  ctx.lineTo(W - 132, Hh - 2);
  ctx.moveTo(W - 2, Hh - cut);
  ctx.lineTo(W - 2, Hh - 118);
  ctx.stroke();
}

function createOctagonalGeo(halfW: number, yBottom: number, yTop: number, bevel: number) {
  const pts = [
    [-halfW + bevel, yBottom],
    [halfW - bevel, yBottom],
    [halfW, yBottom + bevel],
    [halfW, yTop - bevel],
    [halfW - bevel, yTop],
    [-halfW + bevel, yTop],
    [-halfW, yTop - bevel],
    [-halfW, yBottom + bevel],
  ];
  return new THREE.BufferGeometry().setFromPoints(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)));
}

export function PortfolioTunnelHero() {
  const heroRef = useRef<HTMLElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [displayedSlide, setDisplayedSlide] = useState(0);
  const [textOut, setTextOut] = useState(false);

  const shownRef = useRef(0);

  useEffect(() => {
    const heroEl = heroRef.current;
    const container = mountRef.current;
    if (!heroEl || !container) return;

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    // Match Three.js r128 color & tone pipeline strictly
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x040614, 0);

    const canvasEl = renderer.domElement;
    canvasEl.style.position = 'absolute';
    canvasEl.style.inset = '0';
    canvasEl.style.width = '100%';
    canvasEl.style.height = '100%';
    canvasEl.style.display = 'block';
    container.appendChild(canvasEl);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x040614, 0.036);

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);

    const glowCanvas = document.createElement('canvas');
    glowCanvas.width = 128;
    glowCanvas.height = 128;
    const gx = glowCanvas.getContext('2d');
    if (gx) {
      const gg = gx.createRadialGradient(64, 64, 0, 64, 64, 64);
      gg.addColorStop(0, 'rgba(255,255,255,1)');
      gg.addColorStop(0.35, 'rgba(255,255,255,.35)');
      gg.addColorStop(1, 'rgba(255,255,255,0)');
      gx.fillStyle = gg;
      gx.fillRect(0, 0, 128, 128);
    }
    const glowTex = new THREE.CanvasTexture(glowCanvas);

    // Crisp radial dot texture for futuristic warp particles
    const dotCanvas = document.createElement('canvas');
    dotCanvas.width = 64;
    dotCanvas.height = 64;
    const dtx = dotCanvas.getContext('2d');
    if (dtx) {
      const dg = dtx.createRadialGradient(32, 32, 0, 32, 32, 32);
      dg.addColorStop(0, 'rgba(255,255,255,1)');
      dg.addColorStop(0.4, 'rgba(255,255,255,0.55)');
      dg.addColorStop(1, 'rgba(255,255,255,0)');
      dtx.fillStyle = dg;
      dtx.fillRect(0, 0, 64, 64);
    }
    const dotTex = new THREE.CanvasTexture(dotCanvas);

    const cardGeo = new THREE.PlaneGeometry(4.4, 2.75);
    const maxAniso = Math.min(4, renderer.capabilities.getMaxAnisotropy());

    let disposed = false;

    const cards = SLIDES.map((p, i) => {
      const canvas = document.createElement('canvas');
      canvas.width = 768;
      canvas.height = 480;
      const ctx = canvas.getContext('2d')!;

      const img = new Image();
      img.decoding = 'async';
      const tex = new THREE.CanvasTexture(canvas);
      tex.anisotropy = maxAniso;

      img.onload = () => {
        if (disposed) return;
        drawCardTexture(ctx, p, i, img);
        tex.needsUpdate = true;
      };
      img.src = p.image;

      drawCardTexture(ctx, p, i, img);

      const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 1 });
      const mesh = new THREE.Mesh(cardGeo, mat);

      const spriteMat = new THREE.SpriteMaterial({
        map: glowTex,
        color: new THREE.Color().setHex(p.c, THREE.LinearSRGBColorSpace),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.46,
      });
      const gl = new THREE.Sprite(spriteMat);
      gl.scale.set(9.4, 6.6, 1);
      gl.position.z = -0.12;
      mesh.add(gl);

      mesh.rotation.y = -side(i) * 0.085;
      scene.add(mesh);
      return { m: mesh, mat, t: tex, k: canvas, ctx, p, i, img, gl, glMat: spriteMat };
    });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (disposed) return;
        cards.forEach((c) => {
          drawCardTexture(c.ctx, c.p, c.i, c.img);
          c.t.needsUpdate = true;
        });
      });
    }

    // Chamfered octagonal cyber-corridor rings + inner HUD contour rings
    const octGeo = createOctagonalGeo(8.5, -4.5, 3.8, 1.45);
    const innerOctGeo = createOctagonalGeo(8.15, -4.18, 3.48, 1.35);

    const rings = Array.from({ length: NR }, () => {
      const mat = new THREE.LineBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.52,
      });
      const innerMat = new THREE.LineBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.18,
      });
      const line = new THREE.LineLoop(octGeo, mat);
      const innerLine = new THREE.LineLoop(innerOctGeo, innerMat);
      innerLine.position.z = -0.45;
      scene.add(line);
      scene.add(innerLine);
      return { line, mat, innerLine, innerMat };
    });

    // 4 Longitudinal corner laser guide rails
    const railPoints: THREE.Vector3[] = [];
    const railCorners = [
      [-8.5, 3.8 - 1.45],
      [8.5, 3.8 - 1.45],
      [-8.5, -4.5 + 1.45],
      [8.5, -4.5 + 1.45],
    ];
    railCorners.forEach(([x, y]) => {
      railPoints.push(new THREE.Vector3(x, y, 10));
      railPoints.push(new THREE.Vector3(x, y, -NR * RS));
    });
    const railGeo = new THREE.BufferGeometry().setFromPoints(railPoints);
    const railMat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.14,
    });
    const rails = new THREE.LineSegments(railGeo, railMat);
    scene.add(rails);

    // Warp starfield / cyber data particles streaming through the tunnel
    const starPositions = new Float32Array(STAR_COUNT * 3);
    for (let i = 0; i < STAR_COUNT; i++) {
      const angle = Math.random() * TAU;
      const rad = 2.8 + Math.random() * 6.5;
      starPositions[i * 3] = Math.cos(angle) * rad * 1.35;
      starPositions[i * 3 + 1] = Math.sin(angle) * rad * 0.72 - 0.35;
      starPositions[i * 3 + 2] = 8 - Math.random() * 82;
    }
    const starGeo = new THREE.BufferGeometry();
    const starPosAttr = new THREE.BufferAttribute(starPositions, 3);
    starPosAttr.setUsage(THREE.DynamicDrawUsage);
    starGeo.setAttribute('position', starPosAttr);
    const starMat = new THREE.PointsMaterial({
      map: dotTex,
      size: 0.14,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: new THREE.Color().setHex(SLIDES[0].c, THREE.LinearSRGBColorSpace),
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    const grid = new THREE.GridHelper(130, 110, 0xffffff, 0xffffff);
    grid.position.y = -4.5;
    const gridMat = grid.material as THREE.LineBasicMaterial;
    gridMat.transparent = true;
    gridMat.opacity = 0.11;
    scene.add(grid);

    const pal = new THREE.Color().setHex(SLIDES[0].c, THREE.LinearSRGBColorSpace);
    const targetCol = new THREE.Color();

    let cur = 0;
    let elapsed = 0;
    let boostVel = 0;
    let textSwapId: number | null = null;
    let mx = 0;
    let my = 0;
    let swipeStartX: number | null = null;
    let frameId = 0;
    let lastW = 0;
    let lastH = 0;

    const setActiveSlide = (nextIdx: number) => {
      const a = ((nextIdx % N) + N) % N;
      if (a === shownRef.current) return;
      shownRef.current = a;
      setTextOut(true);
      if (textSwapId !== null) window.clearTimeout(textSwapId);
      textSwapId = window.setTimeout(() => {
        if (disposed) return;
        setDisplayedSlide(a);
        setTextOut(false);
      }, 240);
    };

    const nudge = (delta: number) => {
      boostVel += delta * 2.4;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        nudge(1);
      }
      if (e.key === 'ArrowLeft') {
        nudge(-1);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      swipeStartX = e.clientX;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (swipeStartX !== null && Math.abs(e.clientX - swipeStartX) > 50) {
        nudge(e.clientX < swipeStartX ? 1 : -1);
      }
      swipeStartX = null;
    };

    const onPointerMove = (e: PointerEvent) => {
      mx = e.clientX / Math.max(window.innerWidth, 1) - 0.5;
      my = e.clientY / Math.max(window.innerHeight, 1) - 0.5;
    };

    const updateSize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      if (w <= 0 || h <= 0) return;
      if (w === lastW && h === lastH) return;
      lastW = w;
      lastH = h;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };

    updateSize();
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);
    window.addEventListener('resize', updateSize);
    window.addEventListener('keydown', onKeyDown);
    heroEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      let polls = 0;
      const poll = () => {
        if (disposed) return;
        polls += 1;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED && polls < 30) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const stepFrame = () => {
      if (disposed) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      const rect = heroEl.getBoundingClientRect();
      const inView =
        !document.hidden &&
        rect.width > 0 &&
        rect.height > 0 &&
        rect.bottom > 0 &&
        rect.top < window.innerHeight;

      if (inView) {
        updateSize();
        elapsed += dt;

        // Continuous, steady forward tunnel flow (no stop-and-go tick)
        const advance = still ? 0 : dt * 0.42 + boostVel * dt;
        if (!still) {
          cur += advance;
          boostVel *= Math.exp(-dt * 4.5);
        }

        const nearestSlide = ((Math.round(cur) % N) + N) % N;
        if (nearestSlide !== shownRef.current) {
          setActiveSlide(nearestSlide);
        }

        targetCol.setHex(SLIDES[shownRef.current].c, THREE.LinearSRGBColorSpace);
        pal.lerp(targetCol, 1 - Math.exp(-dt * 4.2));

        const f0 = Math.floor(cur);
        const fr = cur - f0;
        const w = (n: number) => side(((n % N) + N) % N);
        const camX = w(f0) + (w(f0 + 1) - w(f0)) * smoothstep(fr);
        const nar = camera.aspect < 1 ? 1.65 : 1;

        cards.forEach((c) => {
          const r = (((c.i - cur + 1) % N) + N) % N - 1;
          const nearFade = r < -0.22 ? Math.max(0, 1 - (-0.22 - r) / 0.55) : 1;
          const hoverY = -0.08 + Math.sin(elapsed * 1.45 + c.i * 1.35) * 0.08;
          c.m.position.set(side(c.i), hoverY, -r * GAP);
          c.m.scale.setScalar(0.96);
          c.m.rotation.y = -side(c.i) * 0.085 + mx * 0.06;
          c.m.rotation.z = Math.sin(elapsed * 0.9 + c.i) * 0.015;
          c.mat.color.setScalar(0.38 + 0.62 * Math.max(0, 1 - Math.abs(r) * 0.85));
          c.mat.opacity = nearFade;
          c.glMat.opacity = 0.48 * Math.max(0, 1 - Math.abs(r) * 0.78) * nearFade;
        });

        rings.forEach(({ line, mat, innerLine, innerMat }, k) => {
          const d = (((k * RS - cur * GAP) % (NR * RS)) + NR * RS) % (NR * RS);
          const z = 6 - d;
          line.position.set(0, 0, z);
          innerLine.position.set(0, 0, z - 0.45);
          const edgeFade = z > 1 ? Math.max(0, 1 - (z - 1) / 5) : 1;
          mat.color.copy(pal);
          mat.opacity = 0.52 * edgeFade;
          innerMat.color.copy(pal);
          innerMat.opacity = 0.18 * edgeFade;
        });

        // Stream warp stars smoothly forward along Z
        const starSpeed = still ? 0 : Math.max(2.2, 6.5 + boostVel * 14) * dt;
        for (let i = 0; i < STAR_COUNT; i++) {
          const zi = i * 3 + 2;
          starPositions[zi] += starSpeed;
          if (starPositions[zi] > 10) {
            starPositions[zi] -= 82;
          }
        }
        starPosAttr.needsUpdate = true;
        starMat.color.copy(pal);

        railMat.color.copy(pal);
        gridMat.color.copy(pal);
        heroEl.style.setProperty('--g', `#${pal.getHexString(THREE.LinearSRGBColorSpace)}`);

        camera.position.set(camX * 0.9 + mx * 1.1, 0.52 - my * 0.45, 9.6 * nar);
        camera.lookAt(camX * 0.9, -0.18, -20);

        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(stepFrame);
      } else {
        frameId = window.requestAnimationFrame(stepFrame);
      }
    };

    stepFrame();

    return () => {
      disposed = true;
      if (textSwapId !== null) window.clearTimeout(textSwapId);
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateSize);
      window.removeEventListener('keydown', onKeyDown);
      heroEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointermove', onPointerMove);

      cardGeo.dispose();
      glowTex.dispose();
      dotTex.dispose();
      octGeo.dispose();
      innerOctGeo.dispose();
      railGeo.dispose();
      railMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      grid.geometry.dispose();
      gridMat.dispose();
      cards.forEach((c) => {
        c.t.dispose();
        c.mat.dispose();
        c.glMat.dispose();
      });
      rings.forEach((r) => {
        r.mat.dispose();
        r.innerMat.dispose();
      });
      renderer.dispose();
      if (canvasEl.parentNode === container) {
        container.removeChild(canvasEl);
      }
    };
  }, []);

  const currentSlide = SLIDES[displayedSlide];

  const handleExplorePortfolio = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const target = document.getElementById('portfolio-metrics');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      ref={heroRef}
      aria-label="Our portfolio"
      className="relative w-full h-[100dvh] min-h-[600px] overflow-hidden bg-[#040614] text-[#f2f6fb]"
      style={
        {
          '--g': '#ffc93c',
          touchAction: 'pan-y',
          fontFamily: 'Sora, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
          background:
            'radial-gradient(68% 58% at 50% 42%, color-mix(in srgb, var(--g) 15%, #0a102b) 0%, #040614 64%, #02030a 100%)',
        } as React.CSSProperties
      }
    >
      {/* Full-Screen WebGL Cyber Tunnel Canvas */}
      <div ref={mountRef} aria-hidden="true" className="absolute inset-0 w-full h-full z-0" />

      {/* Atmospheric Horizon Veil + Top Navbar Clear Feather */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none z-[1]"
        style={{
          background:
            'linear-gradient(to bottom, rgba(4, 6, 20, 0.85) 0px, rgba(4, 6, 20, 0.42) 68px, transparent 130px), linear-gradient(to top, rgba(4, 6, 20, 0.94) 0%, rgba(4, 6, 20, 0.72) 24%, transparent 56%), radial-gradient(62% 38% at 50% 104%, color-mix(in srgb, var(--g) 28%, transparent), transparent 100%)',
        }}
      />

      {/* Clean Copy Overlay */}
      <div
        aria-live="polite"
        className="absolute inset-0 z-[3] flex flex-col items-center justify-end text-center pointer-events-none"
        style={{
          padding: '40px 20px calc(44px + env(safe-area-inset-bottom, 0px))',
        }}
      >
        <h1
          className="pointer-events-auto m-0 font-normal tracking-[-0.02em] leading-[1.15] max-w-[28ch] text-[#f2f6fb]"
          style={{
            fontFamily: 'Sora, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
            fontSize: 'clamp(22px, 2.2vw, 32px)',
            textShadow: '0 2px 24px rgba(0, 0, 0, 0.9)',
            opacity: textOut ? 0 : 1,
            filter: textOut ? 'blur(5px)' : 'none',
            transform: textOut ? 'translateY(4px)' : 'none',
            transition: 'opacity 0.3s ease, filter 0.3s ease, transform 0.3s ease',
          }}
        >
          {currentSlide.h}
        </h1>

        <p
          className="pointer-events-auto max-w-[48ch] leading-[1.55] font-normal"
          style={{
            margin: '10px 0 0',
            color: '#b8c4d8',
            fontSize: 'clamp(13px, 1.05vw, 15px)',
            textShadow: '0 2px 14px rgba(0, 0, 0, 0.9)',
            transition: 'opacity 0.3s ease, filter 0.3s ease, transform 0.3s ease',
            opacity: textOut ? 0 : 1,
            filter: textOut ? 'blur(5px)' : 'none',
            transform: textOut ? 'translateY(4px)' : 'none',
          }}
        >
          {currentSlide.s}
        </p>

        {/* Scroll Cue */}
        <a
          href="#portfolio-metrics"
          onClick={handleExplorePortfolio}
          className="pointer-events-auto mt-4 inline-flex flex-col items-center gap-1 text-[13px] font-medium text-white/80 hover:text-white transition-colors"
        >
          <span>Explore work</span>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-4 h-4"
            style={{ animation: 'ptfChevronNudge 1.8s ease-in-out infinite' }}
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </a>
      </div>

      <style>{`
        @keyframes ptfChevronNudge {
          50% { transform: translateY(3px); }
        }
      `}</style>
    </section>
  );
}

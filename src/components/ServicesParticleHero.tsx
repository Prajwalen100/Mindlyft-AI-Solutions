import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface ServiceHeroSlide {
  num: string;
  k: string;
  pre: string;
  bold: string;
  post: string;
  s: string;
  href: string;
  targetId: string;
}

const TAU = Math.PI * 2;
const AUTO_MS = 2000;
const COUNT = 7000;
const RING_COUNT = 900;
const CAMZ = 9;
const HALF = Math.tan(THREE.MathUtils.degToRad(21)) * CAMZ;

const SLIDES: ServiceHeroSlide[] = [
  {
    num: '01',
    k: 'Web development',
    pre: 'Websites that ',
    bold: 'work as hard',
    post: ' as you do',
    s: 'Fast, secure and responsive websites and web apps built to convert.',
    href: '#web',
    targetId: 'website-development',
  },
  {
    num: '02',
    k: 'Mobile apps',
    pre: 'Mobile apps ',
    bold: 'people love',
    post: ' to use',
    s: 'Smooth Android and iOS apps, from first prototype to store launch.',
    href: '#mobile',
    targetId: 'app-development',
  },
  {
    num: '03',
    k: 'Cloud & DevOps',
    pre: 'Cloud that ',
    bold: 'ships faster',
    post: '',
    s: 'Migration, automation and CI/CD for faster, safer releases.',
    href: '#cloud',
    targetId: 'ai-integration-engineering',
  },
  {
    num: '04',
    k: 'AI & automation',
    pre: 'AI that ',
    bold: 'actually works',
    post: '',
    s: 'Practical AI, chatbots and workflows that save hours every week.',
    href: '#ai',
    targetId: 'ai-automation-rpa',
  },
  {
    num: '05',
    k: 'IT infrastructure',
    pre: 'Infrastructure that ',
    bold: 'scales with you',
    post: '',
    s: 'Networks, servers and integrations designed to grow with your team.',
    href: '#infra',
    targetId: 'ai-strategy',
  },
  {
    num: '06',
    k: 'Support',
    pre: 'A team that ',
    bold: 'stays with you',
    post: '',
    s: 'Monitoring, updates and responsive support long after launch.',
    href: '#support',
    targetId: 'ai-outsourcing-teams',
  },
];

const N = SLIDES.length;

type Vec3 = [number, number, number];
type Blob = [number, number, number, number];

interface ShapeData {
  segs: Array<[Vec3, Vec3]>;
  cum: number[];
  tot: number;
  blobs: Blob[];
}

function sph(): Vec3 {
  const u = Math.random() * 2 - 1;
  const a = Math.random() * TAU;
  const s = Math.sqrt(1 - u * u);
  return [s * Math.cos(a), u, s * Math.sin(a)];
}

function arc(
  cx: number,
  cy: number,
  z: number,
  rx: number,
  ry: number,
  a0: number,
  a1: number,
  n = 40
): Vec3[] {
  const o: Vec3[] = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    o.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a), z]);
  }
  return o;
}

function circ(cx: number, cy: number, z: number, q: number): Vec3[] {
  return arc(cx, cy, z, q, q, 0, TAU, 36);
}

function rr(cx: number, cy: number, w: number, h: number, q: number, z: number): Vec3[] {
  const P = Math.PI;
  const a: Vec3[] = [
    ...arc(cx + w - q, cy - h + q, z, q, q, -P / 2, 0, 8),
    ...arc(cx + w - q, cy + h - q, z, q, q, 0, P / 2, 8),
    ...arc(cx - w + q, cy + h - q, z, q, q, P / 2, P, 8),
    ...arc(cx - w + q, cy - h + q, z, q, q, P, 1.5 * P, 8),
  ];
  a.push(a[0]);
  return a;
}

function bx(
  cx: number,
  cy: number,
  cz: number,
  hx: number,
  hy: number,
  hz: number
): Vec3[][] {
  const c: Vec3[] = [];
  for (let i = 0; i < 8; i++) {
    c.push([
      cx + (i & 1 ? hx : -hx),
      cy + (i & 2 ? hy : -hy),
      cz + (i & 4 ? hz : -hz),
    ]);
  }
  const o: Vec3[][] = [];
  for (let i = 0; i < 8; i++) {
    for (const b of [1, 2, 4]) {
      if (!(i & b)) o.push([c[i], c[i | b]]);
    }
  }
  return o;
}

function bez(a: Vec3, c: Vec3, b: Vec3, n: number): Vec3[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const u = 1 - t;
    return [
      u * u * a[0] + 2 * u * t * c[0] + t * t * b[0],
      u * u * a[1] + 2 * u * t * c[1] + t * t * b[1],
      u * u * a[2] + 2 * u * t * c[2] + t * t * b[2],
    ];
  });
}

function buildShape(strokes: Vec3[][], blobs: Blob[] = []): ShapeData {
  const segs: Array<[Vec3, Vec3]> = [];
  const cum: number[] = [];
  let tot = 0;
  for (const s of strokes) {
    for (let i = 0; i < s.length - 1; i++) {
      const a = s[i];
      const b = s[i + 1];
      const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      if (L < 1e-6) continue;
      tot += L;
      segs.push([a, b]);
      cum.push(tot);
    }
  }
  return { segs, cum, tot, blobs };
}

function pickShapePoint(sh: ShapeData): Vec3 {
  if (sh.blobs.length && Math.random() < 0.2) {
    const b = sh.blobs[(Math.random() * sh.blobs.length) | 0];
    const s = sph();
    const k = b[3] * (0.3 + 0.7 * Math.cbrt(Math.random()));
    return [b[0] + s[0] * k, b[1] + s[1] * k, b[2] + s[2] * k];
  }
  const t = Math.random() * sh.tot;
  let lo = 0;
  let hi = sh.cum.length - 1;
  while (lo < hi) {
    const m = (lo + hi) >> 1;
    if (sh.cum[m] < t) lo = m + 1;
    else hi = m;
  }
  const g = sh.segs[lo];
  const u = Math.random();
  return [
    g[0][0] + (g[1][0] - g[0][0]) * u + (Math.random() - 0.5) * 0.035,
    g[0][1] + (g[1][1] - g[0][1]) * u + (Math.random() - 0.5) * 0.035,
    g[0][2] + (g[1][2] - g[0][2]) * u + (Math.random() - 0.5) * 0.035,
  ];
}

function createShapes(): ShapeData[] {
  // 1 Web: browser window with </>
  const web = buildShape(
    [
      rr(0, 0, 2.9, 2.1, 0.35, 0),
      rr(0.55, -0.25, 2.7, 1.9, 0.3, -0.7),
      [
        [-2.9, 1.2, 0],
        [2.9, 1.2, 0],
      ],
      rr(0.7, 1.65, 1.7, 0.2, 0.2, 0),
      [
        [-0.6, 0.7, 0.5],
        [-1.5, 0, 0.5],
        [-0.6, -0.7, 0.5],
      ],
      [
        [0.6, 0.7, 0.5],
        [1.5, 0, 0.5],
        [0.6, -0.7, 0.5],
      ],
      [
        [0.28, 0.9, 0.5],
        [-0.28, -0.9, 0.5],
      ],
      [
        [-2.4, -1.35, 0.2],
        [-0.8, -1.35, 0.2],
      ],
      [
        [0.8, -1.35, 0.2],
        [2.4, -1.35, 0.2],
      ],
      [
        [-2.4, -1.65, 0.2],
        [-1.3, -1.65, 0.2],
      ],
    ],
    [
      [-2.5, 1.65, 0, 0.12],
      [-2.1, 1.65, 0, 0.12],
      [-1.7, 1.65, 0, 0.12],
    ]
  );

  // 2 Mobile: phone + app grid + chat bubble
  const ph: Vec3[][] = [
    rr(0, 0, 1.35, 2.5, 0.4, 0),
    rr(0, 0, 1.35, 2.5, 0.4, -0.35),
    [
      [-0.45, 2.05, 0],
      [0.45, 2.05, 0],
    ],
    [
      [-0.45, -2.1, 0],
      [0.45, -2.1, 0],
    ],
    rr(0, -0.95, 1.0, 0.4, 0.15, 0),
    rr(1.95, 1.4, 0.85, 0.5, 0.25, 0.9),
    [
      [1.4, 0.95, 0.9],
      [1.15, 0.6, 0.9],
      [1.7, 0.92, 0.9],
    ],
  ];
  for (const x of [-0.7, 0, 0.7]) {
    for (const y of [1.3, 0.6, -0.1]) {
      ph.push(rr(x, y, 0.24, 0.24, 0.08, 0));
    }
  }
  const mob = buildShape(ph, [
    [1.6, 1.4, 0.9, 0.1],
    [1.95, 1.4, 0.9, 0.1],
    [2.3, 1.4, 0.9, 0.1],
  ]);

  // 3 Cloud: outline + upload arrow + data streams
  const CC: Array<[number, number, number]> = [
    [-1.3, -0.35, 1.0],
    [0, 0.2, 1.45],
    [1.35, -0.3, 1.0],
  ];
  const cl: Vec3[][] = [];
  CC.forEach((c, ci) => {
    let run: Vec3[] = [];
    for (let i = 0; i <= 90; i++) {
      const a = (i / 90) * TAU;
      const p: Vec3 = [c[0] + c[2] * Math.cos(a), c[1] + c[2] * Math.sin(a), 0];
      const keep =
        p[1] >= -1.3 &&
        CC.every((q, qi) => qi === ci || Math.hypot(p[0] - q[0], p[1] - q[1]) > q[2]);
      if (keep) run.push(p);
      else {
        if (run.length > 1) cl.push(run);
        run = [];
      }
    }
    if (run.length > 1) cl.push(run);
  });
  cl.push(
    [
      [-1.25, -1.3, 0],
      [1.3, -1.3, 0],
    ],
    [
      [0, -0.75, 0.3],
      [0, 0.95, 0.3],
    ],
    [
      [-0.5, 0.45, 0.3],
      [0, 1, 0.3],
      [0.5, 0.45, 0.3],
    ],
    arc(0, -0.2, 0, 3.3, 0.55, 0, TAU, 60)
  );
  for (const x of [-1.1, 0, 1.1]) {
    cl.push([
      [x, -2.5, 0.2],
      [x, -1.7, 0.2],
    ]);
  }
  const cloud = buildShape(cl, [
    [-1.1, -2.2, 0.2, 0.1],
    [0, -1.9, 0.2, 0.1],
    [1.1, -2.4, 0.2, 0.1],
    [3.3, -0.2, 0, 0.12],
  ]);

  // 4 AI: neural network
  const LY: Array<[number, number[]]> = [
    [-2.6, [-1.3, 0, 1.3]],
    [-0.87, [-1.95, -0.65, 0.65, 1.95]],
    [0.87, [-1.95, -0.65, 0.65, 1.95]],
    [2.6, [-0.7, 0.7]],
  ];
  const nd: Vec3[][] = LY.map((l, li) =>
    l[1].map((y, k) => [l[0], y, Math.sin(li * 3 + k * 2) * 0.5])
  );
  const ai: Vec3[][] = [];
  for (let li = 0; li < 3; li++) {
    for (const a of nd[li]) {
      for (const b of nd[li + 1]) {
        ai.push([a, b]);
      }
    }
  }
  const ainet = buildShape(
    ai,
    nd.flat().map((p): Blob => [p[0], p[1], p[2], 0.24])
  );

  // 5 Infrastructure: three server racks
  const sv: Vec3[][] = [];
  const sb: Blob[] = [];
  for (const cy of [-1.5, 0, 1.5]) {
    sv.push(
      ...bx(0, cy, 0, 2.4, 0.55, 1),
      [
        [0.3, cy + 0.2, 1],
        [2, cy + 0.2, 1],
      ],
      [
        [0.3, cy - 0.2, 1],
        [2, cy - 0.2, 1],
      ]
    );
    sb.push(
      [-1.9, cy + 0.2, 1, 0.1],
      [-1.5, cy + 0.2, 1, 0.1],
      [-1.9, cy - 0.2, 1, 0.1]
    );
  }
  const srv = buildShape(sv, sb);

  // 6 Support: headset with mic
  const hs: Vec3[][] = [
    arc(0, 0.2, 0, 2, 2.1, 0, Math.PI, 50),
    arc(0, 0.2, 0, 1.75, 1.85, 0, Math.PI, 50),
    rr(-2, -0.55, 0.45, 0.85, 0.3, 0),
    rr(-2, -0.55, 0.45, 0.85, 0.3, 0.4),
    rr(2, -0.55, 0.45, 0.85, 0.3, 0),
    rr(2, -0.55, 0.45, 0.85, 0.3, 0.4),
    bez([2, -1.4, 0.2], [1.9, -2.5, 0.2], [0.4, -2.3, 0.2], 24),
    circ(0.3, -2.3, 0.2, 0.22),
    arc(-2.4, -0.55, 0.2, 0.5, 0.9, Math.PI * 0.7, Math.PI * 1.3, 12),
    arc(-2.8, -0.55, 0.2, 0.5, 1.1, Math.PI * 0.75, Math.PI * 1.25, 12),
  ];
  const sup = buildShape(hs, [[0.3, -2.3, 0.2, 0.14]]);

  return [web, mob, cloud, ainet, srv, sup];
}

interface ServicesParticleHeroProps {
  onSelectService?: (serviceId: string) => void;
  onTalkToUs?: () => void;
}

export function ServicesParticleHero({
  onSelectService,
  onTalkToUs,
}: ServicesParticleHeroProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const bloomRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);

  const [displayedSlide, setDisplayedSlide] = useState(0);
  const [textOut, setTextOut] = useState(false);

  const shownRef = useRef(-1);

  useEffect(() => {
    const heroEl = heroRef.current;
    const container = mountRef.current;
    if (!heroEl || !container) return;

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const shapes = createShapes();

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
        antialias: false,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0x000000, 0);

    const canvasEl = renderer.domElement;
    canvasEl.style.position = 'absolute';
    canvasEl.style.inset = '0';
    canvasEl.style.width = '100%';
    canvasEl.style.height = '100%';
    canvasEl.style.display = 'block';
    container.appendChild(canvasEl);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);

    const dk = document.createElement('canvas');
    dk.width = dk.height = 64;
    const dx = dk.getContext('2d');
    if (dx) {
      const dg = dx.createRadialGradient(32, 32, 0, 32, 32, 32);
      dg.addColorStop(0, 'rgba(255,255,255,1)');
      dg.addColorStop(0.35, 'rgba(255,255,255,.55)');
      dg.addColorStop(1, 'rgba(255,255,255,0)');
      dx.fillStyle = dg;
      dx.fillRect(0, 0, 64, 64);
    }
    const discTex = new THREE.CanvasTexture(dk);

    const group = new THREE.Group();
    scene.add(group);

    const sS = new Float32Array(COUNT);
    const cS = new Float32Array(COUNT);
    const pos = new Float32Array(COUNT * 3);
    const vel = new Float32Array(COUNT * 3);
    const tgt = new Float32Array(COUNT * 3);
    const col = new Float32Array(COUNT * 3);
    const ctg = new Float32Array(COUNT * 3);
    const seed = new Float32Array(COUNT);
    const kArr = new Float32Array(COUNT);
    const cArr = new Float32Array(COUNT);

    for (let i = 0; i < COUNT; i++) {
      const a = Math.random() * TAU;
      const rad = 3 + Math.random() * 8;
      pos[i * 3] = Math.cos(a) * rad;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 8;
      pos[i * 3 + 2] = Math.sin(a) * rad * 0.6 - 4;
      seed[i] = Math.random();
      kArr[i] = 170 + seed[i] * 130;
      cArr[i] = 2 * Math.sqrt(kArr[i]);
      sS[i] = Math.sin(seed[i] * TAU);
      cS[i] = Math.cos(seed[i] * TAU);
      col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = 0.3;
    }

    const geo = new THREE.BufferGeometry();
    const posAttr = new THREE.BufferAttribute(pos, 3);
    posAttr.setUsage(THREE.DynamicDrawUsage);
    const colAttr = new THREE.BufferAttribute(col, 3);
    colAttr.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('position', posAttr);
    geo.setAttribute('color', colAttr);

    const ptsMat = new THREE.PointsMaterial({
      map: discTex,
      size: 0.09,
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const pts = new THREE.Points(geo, ptsMat);
    group.add(pts);

    // Orbiting halo ring of dust
    const rpos = new Float32Array(RING_COUNT * 3);
    for (let i = 0; i < RING_COUNT; i++) {
      const a = Math.random() * TAU;
      const rad = 3.9 + Math.random() * 1.5 + Math.random() * 0.5;
      rpos[i * 3] = Math.cos(a) * rad;
      rpos[i * 3 + 1] = (Math.random() - 0.5) * 0.3;
      rpos[i * 3 + 2] = Math.sin(a) * rad;
    }
    const rgeo = new THREE.BufferGeometry();
    rgeo.setAttribute('position', new THREE.BufferAttribute(rpos, 3));
    const haloMat = new THREE.PointsMaterial({
      map: discTex,
      size: 0.07,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: new THREE.Color().setHex(0xc9c2e3, THREE.LinearSRGBColorSpace),
    });
    const halo = new THREE.Points(rgeo, haloMat);
    const haloGroup = new THREE.Group();
    haloGroup.rotation.set(0.55, 0, 0.3);
    haloGroup.add(halo);
    group.add(haloGroup);

    const c1 = new THREE.Color().setHex(0x5a3b8c, THREE.LinearSRGBColorSpace);
    const c2 = new THREE.Color().setHex(0x8b7cc7, THREE.LinearSRGBColorSpace);
    const c3 = new THREE.Color().setHex(0xc9c2e3, THREE.LinearSRGBColorSpace);
    const tc = new THREE.Color();
    const lv = new THREE.Vector3();

    let colT = 0;
    let timerId: number | null = null;
    let textSwapId: number | null = null;
    let frameId = 0;
    let disposed = false;
    let elapsed = 0;
    let mx = 0;
    let my = 0;
    let smx = 0;
    let smy = 0;
    let wide = true;
    let gs = 1;
    const mw = { x: 1e3, y: 1e3 };
    let lastW = 0;
    let lastH = 0;

    const setTargets = (a: number, burst: boolean) => {
      const sh = shapes[a];
      for (let i = 0; i < COUNT; i++) {
        const p = pickShapePoint(sh);
        const ix = i * 3;
        tgt[ix] = p[0] + (Math.random() - 0.5) * 0.04;
        tgt[ix + 1] = p[1] + (Math.random() - 0.5) * 0.04;
        tgt[ix + 2] = p[2] + (Math.random() - 0.5) * 0.04;
        const t = Math.min(1, Math.max(0, (p[1] + 2.6) / 5.2));
        if (seed[i] > 0.93) tc.copy(c3);
        else if (seed[i] < 0.14) tc.copy(c1).lerp(c2, t);
        else tc.copy(c2).lerp(c3, t * 0.9);
        ctg[ix] = tc.r;
        ctg[ix + 1] = tc.g;
        ctg[ix + 2] = tc.b;

        if (burst) {
          const dx0 = pos[ix];
          const dy0 = pos[ix + 1];
          const L = Math.hypot(dx0, dy0) + 0.001;
          const f = 0.2 + Math.random() * 0.5;
          vel[ix] += (dx0 / L) * f - pos[ix + 2] * 0.14;
          vel[ix + 1] += (dy0 / L) * f;
          vel[ix + 2] += pos[ix] * 0.14;
        }
      }
    };

    const setText = (a: number, instant: boolean) => {
      if (textSwapId !== null) window.clearTimeout(textSwapId);
      if (instant) {
        setDisplayedSlide(a);
        setTextOut(false);
        return;
      }
      setTextOut(true);
      textSwapId = window.setTimeout(() => {
        if (disposed) return;
        setDisplayedSlide(a);
        setTextOut(false);
      }, 90);
    };

    const select = (a: number, instant = false) => {
      if (a === shownRef.current) return;
      shownRef.current = a;
      colT = instant ? 3 : 1;
      setTargets(a, !instant);
      setText(a, instant);
      [bloomRef.current, ringRef.current].forEach((el) => {
        if (!el) return;
        el.classList.remove('sh-kick');
        void el.offsetWidth;
        el.classList.add('sh-kick');
      });
    };

    const step = (d: number) => select((((shownRef.current + d) % N) + N) % N);
    const restart = () => {
      if (timerId !== null) window.clearInterval(timerId);
      if (!still) {
        timerId = window.setInterval(() => step(1), AUTO_MS);
      }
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
      wide = camera.aspect > 1.1;
      gs = wide ? Math.min(1, camera.aspect / 1.7) * 0.92 : Math.min(0.66, camera.aspect * 0.7);
      group.scale.setScalar(gs);
      group.position.set(wide ? HALF * camera.aspect * 0.4 : 0, wide ? 0 : HALF * 0.34, 0);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        step(1);
        restart();
      }
      if (e.key === 'ArrowLeft') {
        step(-1);
        restart();
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      mx = e.clientX / Math.max(window.innerWidth, 1) - 0.5;
      my = e.clientY / Math.max(window.innerHeight, 1) - 0.5;
      const b = canvasEl.getBoundingClientRect();
      if (b.width > 0 && b.height > 0) {
        mw.x = ((e.clientX - b.left) / b.width - 0.5) * 2 * HALF * camera.aspect;
        mw.y = -((e.clientY - b.top) / b.height - 0.5) * 2 * HALF;
      }
    };

    const onPointerLeave = () => {
      mw.x = 1e3;
      mw.y = 1e3;
    };

    updateSize();
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);
    window.addEventListener('resize', updateSize);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    heroEl.addEventListener('pointerleave', onPointerLeave);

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

    select(0, true);
    restart();

    const stepFrame = () => {
      if (disposed) return;

      const dt = Math.min(clock.getDelta(), 0.033);
      const rect = heroEl.getBoundingClientRect();
      const inView =
        !document.hidden &&
        rect.width > 0 &&
        rect.height > 0 &&
        rect.bottom > 0 &&
        rect.top < window.innerHeight;

      if (inView) {
        updateSize();
        elapsed += dt * (still ? 0 : 1);

        const sk = 1 - Math.exp(-dt * 5);
        smx += (mx - smx) * sk;
        smy += (my - smy) * sk;

        if (mw.x < 500) {
          group.updateMatrixWorld(true);
          lv.set(mw.x, mw.y, 0);
          pts.worldToLocal(lv);
        } else {
          lv.set(1e3, 1e3, 1e3);
        }

        const rrDist = 1.8;
        const rr2 = rrDist * rrDist;
        const ck = 1 - Math.exp(-dt * 6);
        const mOn = lv.x < 500;
        const s1 = Math.sin(elapsed * 1.4);
        const c1Wave = Math.cos(elapsed * 1.4);
        const s2 = Math.sin(elapsed * 1.2);
        const c2Wave = Math.cos(elapsed * 1.2);
        const doCol = colT > 0;
        colT -= dt;

        for (let i = 0; i < COUNT; i++) {
          const ix = i * 3;
          const iy = ix + 1;
          const iz = ix + 2;
          const k = kArr[i];
          const damp = Math.exp(-dt * cArr[i]);
          const ss = sS[i];
          const cc = cS[i];

          vel[ix] += (tgt[ix] - pos[ix] + (s1 * cc + c1Wave * ss) * 0.02) * k * dt;
          vel[iy] += (tgt[iy] - pos[iy] + (c2Wave * cc - s2 * ss) * 0.02) * k * dt;
          vel[iz] += (tgt[iz] - pos[iz]) * k * dt;

          if (mOn) {
            const dxp = pos[ix] - lv.x;
            const dyp = pos[iy] - lv.y;
            const dzp = pos[iz] - lv.z;
            const d2 = dxp * dxp + dyp * dyp + dzp * dzp;
            if (d2 < rr2) {
              const d = Math.sqrt(d2) + 0.001;
              const f = (1 - d / rrDist) * 85 * dt;
              vel[ix] += (dxp / d) * f;
              vel[iy] += (dyp / d) * f;
              vel[iz] += (dzp / d) * f;
            }
          }

          vel[ix] *= damp;
          vel[iy] *= damp;
          vel[iz] *= damp;
          pos[ix] += vel[ix] * dt;
          pos[iy] += vel[iy] * dt;
          pos[iz] += vel[iz] * dt;

          if (doCol) {
            col[ix] += (ctg[ix] - col[ix]) * ck;
            col[iy] += (ctg[iy] - col[iy]) * ck;
            col[iz] += (ctg[iz] - col[iz]) * ck;
          }
        }
        posAttr.needsUpdate = true;
        if (doCol) colAttr.needsUpdate = true;

        pts.rotation.y = Math.sin(elapsed * 0.55) * 0.55 + smx * 0.4;
        pts.rotation.x = 0.08 - smy * 0.2 + Math.sin(elapsed * 0.4) * 0.05;
        halo.rotation.y = -elapsed * 0.22;
        haloGroup.rotation.z = 0.3 + Math.sin(elapsed * 0.5) * 0.08;

        camera.position.set(smx * 1.2, -smy * 0.8, CAMZ);
        camera.lookAt(group.position.x * 0.4, group.position.y * 0.4, 0);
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
      if (timerId !== null) window.clearInterval(timerId);
      if (textSwapId !== null) window.clearTimeout(textSwapId);
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateSize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointermove', onPointerMove);
      heroEl.removeEventListener('pointerleave', onPointerLeave);

      geo.dispose();
      ptsMat.dispose();
      rgeo.dispose();
      haloMat.dispose();
      discTex.dispose();
      renderer.dispose();
      if (canvasEl.parentNode === container) {
        container.removeChild(canvasEl);
      }
    };
  }, []);

  const currentSlide = SLIDES[displayedSlide];

  const handleExploreService = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (onSelectService) {
      onSelectService(currentSlide.targetId);
    }
    const target =
      document.getElementById(currentSlide.targetId) ||
      document.getElementById('services-showcase');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleTalkToUs = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (onTalkToUs) {
      onTalkToUs();
      return;
    }
    const target = document.getElementById('services-cta');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      ref={heroRef}
      aria-label="Our services"
      className="sh-hero relative w-full h-[100dvh] min-h-[640px] overflow-hidden text-white border-b border-[#3A3A52]/70"
      style={
        {
          '--c1': '#5A3B8C',
          '--c2': '#8B7CC7',
          '--c3': '#2A1E4D',
          '--c4': '#C9C2E3',
          fontFamily: 'Sora, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
          background:
            'radial-gradient(80% 60% at 70% 45%, rgba(68, 127, 231, 0.16), transparent 70%), radial-gradient(60% 50% at 10% 100%, rgba(28, 48, 96, 0.45), transparent 70%), #03040D',
        } as React.CSSProperties
      }
    >
      <div ref={bloomRef} aria-hidden="true" className="sh-fx sh-bloom" />
      <div ref={ringRef} aria-hidden="true" className="sh-fx sh-ring" />

      {/* 3D Line-Art Particle Canvas */}
      <div ref={mountRef} aria-hidden="true" className="absolute inset-0 w-full h-full z-0" />

      <div aria-hidden="true" className="sh-veil" />

      <div aria-hidden="true" className={`sh-big${textOut ? ' sh-out' : ''}`}>
        {currentSlide.num}
      </div>

      <div className="sh-copy" aria-live="polite">
        <div className="sh-eyebrow">Our services</div>
        <h1 className={textOut ? 'sh-out' : ''}>
          {currentSlide.pre}
          <b>{currentSlide.bold}</b>
          {currentSlide.post}
        </h1>
        <p className={`sh-sub${textOut ? ' sh-out' : ''}`}>{currentSlide.s}</p>
        <div className="sh-row">
          <a className="sh-go" href={currentSlide.href} onClick={handleExploreService}>
            Explore this service
          </a>
          <a className="sh-ghost" href="#contact" onClick={handleTalkToUs}>
            Talk to us
          </a>
        </div>
      </div>

      <style>{`
        .sh-fx {
          position: absolute;
          left: 50%;
          top: 34%;
          width: min(70vmin, 700px);
          aspect-ratio: 1;
          translate: -50% -50%;
          border-radius: 50%;
          pointer-events: none;
        }
        .sh-bloom {
          background: radial-gradient(circle, rgba(139, 124, 199, 0.5), transparent 65%);
          filter: blur(28px);
        }
        .sh-bloom.sh-kick {
          animation: shKick 0.5s ease-out;
        }
        .sh-ring {
          border: 1px solid var(--c4);
          opacity: 0;
        }
        .sh-ring.sh-kick {
          animation: shPing 0.7s ease-out;
        }
        @keyframes shKick {
          0% { scale: 0.7; opacity: 1; }
          100% { scale: 1.4; opacity: 0.2; }
        }
        @keyframes shPing {
          0% { scale: 0.35; opacity: 0.7; }
          100% { scale: 1.25; opacity: 0; }
        }
        .sh-veil {
          position: absolute;
          inset: 0;
          pointer-events: none;
          background:
            linear-gradient(to top, rgba(14, 11, 29, 0.96) 0%, rgba(14, 11, 29, 0.8) 34%, transparent 62%),
            radial-gradient(80% 70% at 50% 45%, transparent 55%, rgba(14, 11, 29, 0.75) 100%);
        }
        .sh-big {
          position: absolute;
          z-index: 1;
          left: clamp(10px, 4vw, 60px);
          top: 50%;
          translate: 0 -58%;
          font-weight: 600;
          font-size: clamp(160px, 26vw, 380px);
          line-height: 1;
          color: transparent;
          -webkit-text-stroke: 1px rgba(255, 255, 255, 0.12);
          pointer-events: none;
          transition: opacity 0.14s, filter 0.14s;
        }
        .sh-copy {
          position: absolute;
          z-index: 4;
          left: 50%;
          translate: -50% 0;
          bottom: calc(48px + env(safe-area-inset-bottom, 0px));
          width: min(620px, calc(100% - 40px));
          text-align: center;
        }
        .sh-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          color: #fff;
          text-shadow: 0 1px 10px rgba(0, 0, 0, 0.9);
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.22em;
          text-transform: uppercase;
        }
        .sh-eyebrow::before {
          content: "";
          width: 34px;
          height: 1px;
          background: var(--c4);
        }
        .sh-copy h1 {
          margin: 14px 0 0;
          font-family: Sora, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
          font-weight: 600;
          color: #fff;
          font-size: clamp(32px, 4.4vw, 60px);
          letter-spacing: -0.03em;
          line-height: 1.08;
          text-shadow: 0 2px 3px rgba(0, 0, 0, 0.8), 0 6px 40px rgba(0, 0, 0, 1);
          transition: opacity 0.14s, filter 0.14s, transform 0.14s;
        }
        .sh-copy h1 b {
          font-weight: 600;
          color: #fff;
        }
        .sh-sub {
          margin: 16px auto 0;
          color: #fff;
          font-weight: 400;
          font-size: clamp(15px, 1.3vw, 18px);
          line-height: 1.65;
          max-width: 44ch;
          text-shadow: 0 1px 3px rgba(0, 0, 0, 0.9), 0 2px 22px rgba(0, 0, 0, 1);
          transition: opacity 0.14s, filter 0.14s, transform 0.14s;
        }
        .sh-out {
          opacity: 0 !important;
          filter: blur(7px);
          transform: translateY(8px);
        }
        .sh-row {
          display: flex;
          gap: 12px;
          justify-content: center;
          margin-top: 22px;
        }
        .sh-go,
        .sh-ghost {
          display: inline-block;
          padding: 13px 26px;
          border-radius: 999px;
          font-weight: 600;
          font-size: 14px;
          text-decoration: none;
          transition: box-shadow 0.3s, transform 0.3s, background 0.3s;
        }
        .sh-go {
          background: linear-gradient(90deg, #5A3B8C, #8B7CC7);
          color: #fff;
          border: 1px solid rgba(201, 194, 227, 0.45);
          box-shadow: 0 0 30px rgba(90, 59, 140, 0.65);
        }
        .sh-go:hover {
          box-shadow: 0 0 46px rgba(139, 124, 199, 0.65);
          transform: translateY(-1px);
        }
        .sh-ghost {
          color: #fff;
          background: rgba(42, 30, 77, 0.45);
          border: 1px solid rgba(58, 58, 82, 0.9);
        }
        .sh-ghost:hover {
          background: rgba(90, 59, 140, 0.35);
          border-color: #8B7CC7;
        }
        @media (min-aspect-ratio: 11/10) {
          .sh-copy {
            left: clamp(24px, 7vw, 110px);
            bottom: auto;
            top: 50%;
            translate: 0 -52%;
            width: min(500px, 42vw);
            text-align: left;
          }
          .sh-row {
            justify-content: flex-start;
          }
          .sh-sub {
            margin-left: 0;
          }
          .sh-fx {
            left: 70%;
            top: 50%;
          }
          .sh-veil {
            background:
              linear-gradient(to right, rgba(14, 11, 29, 0.95) 0%, rgba(14, 11, 29, 0.82) 30%, rgba(14, 11, 29, 0.35) 52%, transparent 66%),
              radial-gradient(80% 70% at 50% 45%, transparent 55%, rgba(14, 11, 29, 0.75) 100%);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .sh-bloom.sh-kick,
          .sh-ring.sh-kick {
            animation: none;
          }
        }
      `}</style>
    </section>
  );
}

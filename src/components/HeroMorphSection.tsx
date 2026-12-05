import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface SceneConfig {
  n: string;
  h: string;
  s: string;
  pos: 'bl2' | 'tr2' | 'c2';
  caps?: boolean;
  cta?: boolean;
  c: [string, string];
  cam: [number, number, number];
  tilt?: number;
  spin?: number;
  wave?: number;
  ya?: number;
  ys?: number;
}

const TAU = Math.PI * 2;
const PI = Math.PI;
const HOLD = 3.2;
const MORPH = 1.9;

const SC: SceneConfig[] = [
  {
    n: 'Software',
    h: 'Software built around your business.',
    s: 'Web, mobile and enterprise apps, engineered to last.',
    pos: 'bl2',
    c: ['#ff5fa8', '#7a4bff'],
    cam: [0, 0, 14],
  },
  {
    n: 'IT solutions',
    h: 'IT solutions that *scale* with you.',
    s: 'Infrastructure, integration and support from one team.',
    pos: 'bl2',
    caps: true,
    c: ['#2fe6ff', '#5a6bff'],
    cam: [0, 0.4, 13],
  },
  {
    n: 'Cloud & AI',
    h: 'Cloud and AI, ready to launch.',
    s: 'Faster releases with DevOps, automation and AI that works.',
    pos: 'tr2',
    c: ['#8fb6ff', '#2d5bff'],
    cam: [0, 0, 14],
  },
  {
    n: 'Partnership',
    h: 'Your long-term technology partner.',
    s: 'From the first idea to ongoing support, we stay on the project.',
    pos: 'bl2',
    c: ['#5ff5da', '#1f9bff'],
    cam: [0, 0, 13],
  },
  {
    n: 'Infrastructure',
    h: 'Systems that *grow* with you.',
    s: 'Cloud-native architecture that scales from ten users to ten million.',
    pos: 'bl2',
    caps: true,
    c: ['#ffe9cf', '#3d5bff'],
    cam: [0, 0, 15],
    tilt: 0.95,
    spin: 1,
    ya: 0.1,
    ys: 0.2,
  },
  {
    n: 'AI',
    h: 'AI that works *for* you.',
    s: 'Assistants and automation built into the way your team already works.',
    pos: 'bl2',
    c: ['#a8efff', '#2f6bff'],
    cam: [0, 0.2, 13],
    ya: 0.3,
    ys: 0.6,
  },
  {
    n: 'Data',
    h: 'Data, always in motion.',
    s: 'Pipelines, analytics and integrations that keep information flowing.',
    pos: 'bl2',
    c: ['#c5e4ff', '#2a5bff'],
    cam: [0, 2, 13],
    tilt: 0.5,
    wave: 1,
    ya: 0.25,
    ys: 0.15,
  },
  {
    n: 'Integration',
    h: 'Everything, *connected*.',
    s: 'APIs, systems and teams working together as one.',
    pos: 'tr2',
    caps: true,
    c: ['#ffd27a', '#ff6a3d'],
    cam: [0, 0, 13.5],
    tilt: 0.25,
    ya: 1.2,
    ys: 0.4,
  },
  {
    n: 'Start',
    h: 'Let’s build it together.',
    s: 'Tell us what you need. We will take it from there.',
    pos: 'c2',
    cta: true,
    c: ['#ff4fb0', '#8a3dff'],
    cam: [0, 0, 14],
    spin: 1,
  },
];

const NS = SC.length;
const rnd = Math.random;
const gau = () => (rnd() + rnd() + rnd() + rnd() - 2) / 2;
const cl = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

const setParticle = (
  a: Float32Array,
  i: number,
  x: number,
  y: number,
  z: number,
  sz: number,
  t: number
) => {
  a[i * 4] = x;
  a[i * 4 + 1] = y;
  a[i * 4 + 2] = z;
  a[i * 4 + 3] = Math.floor(cl(t, 0, 0.999) * 8) * 10 + sz;
};

const dir = (): [number, number, number] => {
  const t = rnd() * TAU;
  const p = Math.acos(rnd() * 2 - 1);
  return [Math.sin(p) * Math.cos(t), Math.cos(p), Math.sin(p) * Math.sin(t)];
};

const bez = (P: Array<[number, number]>, u: number): [number, number] => {
  const m = 1 - u;
  const a = m * m * m;
  const b = 3 * m * m * u;
  const c = 3 * m * u * u;
  const d = u * u * u;
  return [
    a * P[0][0] + b * P[1][0] + c * P[2][0] + d * P[3][0],
    a * P[0][1] + b * P[1][1] + c * P[2][1] + d * P[3][1],
  ];
};

// 0 neon ribbons
function ribbons(a: Float32Array, N: number) {
  const Cs: Array<Array<[number, number]>> = [
    [
      [-9, -4.5],
      [-4, -1],
      [-3, 5.5],
      [1.5, 2],
    ],
    [
      [1.5, 2],
      [4.5, -0.5],
      [7, 0.5],
      [9.5, -2],
    ],
    [
      [-4.2, 6],
      [-5, 2.5],
      [-7, -0.5],
      [-9.5, -2.8],
    ],
    [
      [-2.5, -3.8],
      [1, -2.2],
      [5, -1.8],
      [8.5, -4.2],
    ],
    [
      [-9.5, 5.6],
      [-8.2, 5.3],
      [-7, 4.9],
      [-6.4, 4.3],
    ],
  ];
  const W = [3, 3, 3, 3, 0.6];
  const tot = W.reduce((p, q) => p + q);
  for (let i = 0; i < N; i++) {
    let r = rnd() * tot;
    let k = 0;
    while ((r -= W[k]) > 0) k++;
    const u = rnd();
    const p = bez(Cs[k], u);
    const h = rnd() < 0.1 ? 0.28 : 0.022 + 0.02 * rnd();
    setParticle(
      a,
      i,
      p[0] + gau() * h,
      p[1] + gau() * h,
      Math.sin(u * PI * 2 + k) * 0.9 + gau() * h,
      1 + rnd() * 0.6,
      (k % 2 ? 0.65 : 0.15) + u * 0.35 + gau() * 0.1
    );
  }
}

// 1 cyan burst: bow-tie jet + sparse dust
function burst(a: Float32Array, N: number) {
  const ax = [1, -0.28];
  const nl = Math.hypot(ax[0], ax[1]);
  const X = ax[0] / nl;
  const Y = ax[1] / nl;
  const PX = -1.4;
  const PY = -0.5;
  for (let i = 0; i < N; i++) {
    const q = rnd();
    if (q < 0.15) {
      setParticle(
        a,
        i,
        (rnd() * 2 - 1) * 9,
        (rnd() * 2 - 1) * 5,
        (rnd() * 2 - 1) * 4,
        1 + rnd() * 2.4,
        rnd() * 0.5
      );
    } else if (q < 0.2) {
      setParticle(a, i, PX + gau() * 0.18, PY + gau() * 0.1, gau() * 0.12, 2.8, 0);
    } else {
      const sd = rnd() < 0.6 ? -1 : 1;
      const t = Math.pow(rnd(), 1.5) * (sd < 0 ? 10 : 7);
      const hw = 0.06 + 0.3 * t;
      const o = gau() * hw * 0.6;
      setParticle(
        a,
        i,
        PX + X * t * sd - Y * o,
        PY + Y * t * sd + X * o,
        gau() * hw * 0.5,
        1.1 + rnd() * 1.2,
        0.05 + t / 12
      );
    }
  }
}

// 2 floating cells (dense spherical clusters)
function cells(a: Float32Array, N: number) {
  const cs: Array<[number, number, number, number]> = [];
  for (let k = 0; k < 14; k++) {
    const d = dir();
    const r = 2 + rnd() * 3.6;
    cs.push([d[0] * r * 1.4, d[1] * r * 0.9, d[2] * r, k < 2 ? 1 : 0.3 + 0.45 * rnd()]);
  }
  for (let i = 0; i < N; i++) {
    if (rnd() < 0.06) {
      setParticle(a, i, (rnd() * 2 - 1) * 9, (rnd() * 2 - 1) * 5, (rnd() * 2 - 1) * 5, 1, rnd());
      continue;
    }
    const c = cs[i % 14];
    const d = dir();
    const r = c[3] * Math.pow(rnd(), 0.4);
    setParticle(a, i, c[0] + d[0] * r, c[1] + d[1] * r, c[2] + d[2] * r, 1 + rnd() * 1.1, 0.3 + rnd() * 0.7);
  }
}

// 3 teal shell with glowing rim and halo
function shell(a: Float32Array, N: number) {
  for (let i = 0; i < N; i++) {
    const d = dir();
    const q = rnd();
    let r: number;
    if (q < 0.42) r = 2.5 + gau() * 0.07;
    else if (q < 0.5) r = rnd() * 2.3;
    else r = 2.5 + Math.abs(gau()) * 2.8 + rnd() * 0.6;
    setParticle(
      a,
      i,
      d[0] * r,
      d[1] * r,
      d[2] * r,
      r < 2.7 ? 1.5 : 0.8 + rnd() * 0.8,
      cl((r - 2.5) / 3.2, 0, 1) * 0.9 + rnd() * 0.1
    );
  }
}

// 4 spiral galaxy
function galaxy(a: Float32Array, N: number) {
  for (let i = 0; i < N; i++) {
    if (rnd() < 0.16) {
      const d = dir();
      const r = Math.pow(rnd(), 1.6) * 1.5;
      setParticle(a, i, d[0] * r, d[1] * r * 0.6, d[2] * r, 1.6 + rnd() * 1.2, 1);
      continue;
    }
    const r = 0.5 + 8 * Math.pow(rnd(), 1.05);
    const an = ((i % 4) * TAU) / 4 + r * 0.55 + gau() * (0.22 + 0.05 * r);
    setParticle(
      a,
      i,
      Math.cos(an) * r,
      gau() * (0.18 * Math.exp(-r * 0.2) + 0.04),
      Math.sin(an) * r,
      0.8 + rnd() * 1.1,
      1 - r / 8.5 + gau() * 0.08
    );
  }
}

// 5 particle robot (surface-sampled parts)
type RobotPart =
  | ['b', [number, number, number], [number, number, number], number, number, number, number]
  | ['s', [number, number, number], number, number, number, number, number]
  | ['c', [number, number, number], number, number, number, number, number];

function robot(a: Float32Array, N: number) {
  const P: RobotPart[] = [
    ['b', [0, 1.2, 0], [2.7, 2.2, 2.1], 0, 26, 1, 0.25],
    ['s', [-0.62, 1.4, 1.05], 0.24, 0, 4, 1.7, 1],
    ['s', [0.62, 1.4, 1.05], 0.24, 0, 4, 1.7, 1],
    ['b', [0, 0.62, 1.06], [1.2, 0.14, 0.05], 0, 2.5, 1.6, 0.9],
    ['c', [0, 2.95, 0], 0.05, 0.7, 1.2, 1.2, 0.5],
    ['s', [0, 3.35, 0], 0.2, 0, 2.5, 1.7, 1],
    ['s', [-1.45, 1.2, 0], 0.32, 0, 3, 1.4, 0.4],
    ['s', [1.45, 1.2, 0], 0.32, 0, 3, 1.4, 0.4],
    ['c', [0, -0.1, 0], 0.38, 0.5, 1.6, 1.1, 0.4],
    ['b', [0, -1.8, 0], [4.4, 2.2, 1.9], 0, 34, 1, 0.2],
    ['s', [0, -1.45, 0.97], 0.26, 0, 3, 1.7, 1],
    ['b', [0, -1.45, 0.96], [1.3, 0.9, 0.05], 0, 3, 1.2, 0.7],
  ];
  const W = P.reduce((t, q) => t + q[4], 0);
  let ix = 0;
  P.forEach((q, pi) => {
    const n = pi === P.length - 1 ? N - ix : Math.round((N * q[4]) / W);
    for (let j = 0; j < n && ix < N; j++, ix++) {
      let x = 0;
      let y = 0;
      let z = 0;
      const c = q[1];
      if (q[0] === 'b') {
        const d = q[2];
        const A = [d[1] * d[2], d[0] * d[2], d[0] * d[1]];
        const T = A[0] + A[1] + A[2];
        let r = rnd() * T;
        let ax = 0;
        if ((r -= A[0]) > 0) {
          ax = 1;
          if ((r -= A[1]) > 0) ax = 2;
        }
        const u = [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5];
        u[ax] = rnd() < 0.5 ? -0.5 : 0.5;
        x = c[0] + u[0] * d[0];
        y = c[1] + u[1] * d[1];
        z = c[2] + u[2] * d[2];
      } else if (q[0] === 's') {
        const d = dir();
        x = c[0] + d[0] * q[2];
        y = c[1] + d[1] * q[2];
        z = c[2] + d[2] * q[2];
      } else {
        const an = rnd() * TAU;
        x = c[0] + Math.cos(an) * q[2];
        z = c[2] + Math.sin(an) * q[2];
        y = c[1] + (rnd() - 0.5) * q[3];
      }
      setParticle(a, ix, x * 1.1 + 3.4, (y - 0.35) * 1.1, z * 1.1, q[5] * (0.8 + rnd() * 0.5), q[6] + gau() * 0.08);
    }
  });
}

// 6 flowing wave sheet (height is animated in the shader)
function wave(a: Float32Array, N: number) {
  for (let i = 0; i < N; i++) {
    const x = (rnd() * 2 - 1) * 11;
    const z = (rnd() * 2 - 1) * 7.5;
    setParticle(a, i, x, gau() * 0.03, z, 0.8 + Math.pow(rnd(), 2) * 1.6, 1 - Math.abs(x) / 12 + gau() * 0.1);
  }
}

// 7 glowing knot with an orbit ring
function knot(a: Float32Array, N: number) {
  for (let i = 0; i < N; i++) {
    if (i % 5 === 0) {
      const t = rnd() * TAU;
      const R = 4.6;
      const x = Math.cos(t) * R;
      const y = Math.sin(t) * R * 0.9;
      const z = Math.sin(t) * R * 0.42;
      setParticle(a, i, x + gau() * 0.04, y + gau() * 0.04, z + gau() * 0.04, 1 + rnd(), 0.3);
      continue;
    }
    const u = rnd() * TAU;
    const r = Math.cos(3 * u) + 2;
    const s = 0.12 + 0.1 * rnd();
    const x = r * Math.cos(2 * u) * 1.25;
    const y = r * Math.sin(2 * u) * 1.25;
    const z = -Math.sin(3 * u) * 2;
    setParticle(a, i, x + gau() * s, y + gau() * s, z + gau() * s, 1 + rnd() * 1.2, 0.5 + 0.5 * Math.sin(3 * u) + gau() * 0.05);
  }
}

// 8 magenta twin-vortex hourglass
function vortex(a: Float32Array, N: number) {
  for (let i = 0; i < N; i++) {
    const y = (rnd() < 0.5 ? -1 : 1) * Math.pow(rnd(), 1.35) * 4.4;
    const A = Math.abs(y) / 4.4;
    const r = (0.16 + Math.pow(A, 1.45) * 2.7) * (1 + gau() * (rnd() < 0.15 ? 0.6 : 0.1));
    const an = y * 3.2 + ((i % 5) * TAU) / 5 + gau() * 0.1;
    setParticle(a, i, Math.cos(an) * r, y + gau() * 0.03, Math.sin(an) * r, 1 + (1 - A) * 1.4 + rnd() * 0.6, 1 - A * 0.75);
  }
}

const SHAPE_GENERATORS = [ribbons, burst, cells, shell, galaxy, robot, wave, knot, vortex];

interface HeroMorphSectionProps {
  onStartProject?: () => void;
}

export function HeroMorphSection({ onStartProject }: HeroMorphSectionProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [displayedScene, setDisplayedScene] = useState(0);
  const [revealKey, setRevealKey] = useState(0);
  const [phaseClass, setPhaseClass] = useState<'aph-in' | 'aph-leave' | ''>('');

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

    const N = isSoftwareGl ? 18000 : 56000;
    const shapes = SHAPE_GENERATORS.map((f) => {
      const arr = new Float32Array(N * 4);
      f(arr, N);
      return arr;
    });

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: false,
        antialias: false,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }
    const dpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 1);

    const canvasEl = renderer.domElement;
    canvasEl.style.position = 'absolute';
    canvasEl.style.inset = '0';
    canvasEl.style.width = '100%';
    canvasEl.style.height = '100%';
    canvasEl.style.display = 'block';
    container.appendChild(canvasEl);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200);
    camera.position.set(0, 0, 14);

    const g = new THREE.BufferGeometry();
    const aA = new THREE.BufferAttribute(new Float32Array(shapes[0]), 4).setUsage(THREE.DynamicDrawUsage);
    const aB = new THREE.BufferAttribute(new Float32Array(shapes[0]), 4).setUsage(THREE.DynamicDrawUsage);
    const rr = new Float32Array(N * 4);
    for (let i = 0; i < N * 4; i++) rr[i] = rnd();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    g.setAttribute('aA', aA);
    g.setAttribute('aB', aB);
    g.setAttribute('aR', new THREE.BufferAttribute(rr, 4));

    const makeColor = (h: string) => new THREE.Color().setStyle(h, THREE.LinearSRGBColorSpace);

    const U = {
      uMix: { value: 0 },
      uT: { value: 0 },
      uSpin: { value: 0 },
      uST: { value: 0 },
      uWave: { value: 0 },
      uPush: { value: 0 },
      uPx: { value: dpr },
      uM: { value: new THREE.Vector3(99, 99, 0) },
      uA1: { value: makeColor(SC[0].c[0]) },
      uA2: { value: makeColor(SC[0].c[1]) },
      uB1: { value: makeColor(SC[0].c[0]) },
      uB2: { value: makeColor(SC[0].c[1]) },
    };

    const mat = new THREE.ShaderMaterial({
      uniforms: U,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `attribute vec4 aA,aB,aR;uniform float uMix,uT,uSpin,uST,uPush,uPx,uWave;uniform vec3 uM,uA1,uA2,uB1,uB2;varying vec3 vCol;varying float vA;
void main(){
 float e=clamp((uMix-aR.z*.4)/.6,0.,1.);e=e*e*e*(e*(e*6.-15.)+10.);
 vec3 p=mix(aA.xyz,aB.xyz,e);
 float sA=mod(aA.w,10.),sB=mod(aB.w,10.),tA=floor(aA.w/10.)/7.,tB=floor(aB.w/10.)/7.,w=mix(sA,sB,e);
 float mid=sin(e*3.14159);
 p*=1.-.28*mid;
 p+=vec3(sin(aR.y*6.28+uT*1.2+p.y),cos(aR.w*9.+uT+p.x),sin(aR.x*7.+uT*.9))*mid*(1.5+aR.x*3.);
 float r=length(p.xz),an=uSpin*uST*.8/(r*.35+.55),c=cos(an),s=sin(an);p.xz=mat2(c,-s,s,c)*p.xz;
 p.y+=uWave*(sin(p.x*.6+uT*1.1)*.9+sin(p.z*.8-uT*.9)*.6+sin((p.x+p.z)*.4+uT*.7)*.4);
 p+=.05*vec3(sin(uT*(.4+aR.w)+aR.y*40.),cos(uT*(.5+aR.x)+aR.w*31.),sin(uT*.6+aR.z*23.));
 vec3 d=p-uM;float l=length(d.xy),f=exp(-l*l*.5)*uPush;vec2 n=d.xy/(l+1e-3);
 p.xy+=(n+vec2(-n.y,n.x)*1.2)*f*.9;p.z+=f*(aR.y-.4)*1.6;
 vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
 gl_PointSize=min((.9+aR.x*1.7)*w*uPx*(10./-mv.z)*(1.+f*.8),26.*uPx);
 vCol=mix(mix(uA2,uA1,tA),mix(uB2,uB1,tB),e);vA=(.4+.6*aR.w)*(.7+.3*w)+f*.4;}`,
      fragmentShader: `varying vec3 vCol;varying float vA;
void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;
 float core=exp(-d*d*9.),a=(exp(-d*d*4.5)+.22*exp(-d*d*1.3))*smoothstep(1.,.75,d);
 gl_FragColor=vec4(vCol*(.7+1.25*core),a*vA);}`,
    });

    const pts = new THREE.Points(g, mat);
    pts.frustumCulled = false;
    scene.add(pts);

    let disposed = false;
    let txt = -1;
    let tt: number | null = null;
    let rafA = 0;
    let rafB = 0;

    const buildText = (i: number) => {
      setDisplayedScene(i);
      setRevealKey((k) => k + 1);
      setPhaseClass('');
      window.cancelAnimationFrame(rafA);
      window.cancelAnimationFrame(rafB);
      rafA = window.requestAnimationFrame(() => {
        rafB = window.requestAnimationFrame(() => {
          if (!disposed) setPhaseClass('aph-in');
        });
      });
    };

    const showText = (i: number) => {
      if (i === txt) return;
      const first = txt < 0;
      txt = i;
      if (tt !== null) window.clearTimeout(tt);
      if (first) {
        buildText(i);
        return;
      }
      setPhaseClass('aph-leave');
      tt = window.setTimeout(() => {
        if (!disposed) buildText(i);
      }, 520);
    };

    let active = 0;
    let prev = 0;
    let morph = 1;
    let hold = 0;
    let T = 0;
    let mx = 0;
    let my = 0;
    let hasPtr = false;
    let frameId = 0;
    let lastW = 0;
    let lastH = 0;

    const go = (nextI: number) => {
      const i = ((nextI % NS) + NS) % NS;
      if (i === active && morph >= 1) return;
      (aA.array as Float32Array).set(morph >= 1 ? shapes[active] : (aB.array as Float32Array));
      (aB.array as Float32Array).set(shapes[i]);
      aA.needsUpdate = aB.needsUpdate = true;
      const from = morph >= 1 ? active : prev;
      prev = from;
      active = i;
      morph = 0;
      hold = 0;
      U.uA1.value.setStyle(SC[from].c[0], THREE.LinearSRGBColorSpace);
      U.uA2.value.setStyle(SC[from].c[1], THREE.LinearSRGBColorSpace);
      U.uB1.value.setStyle(SC[i].c[0], THREE.LinearSRGBColorSpace);
      U.uB2.value.setStyle(SC[i].c[1], THREE.LinearSRGBColorSpace);
      showText(i);
    };

    showText(0);
    (aA.array as Float32Array).set(shapes[0]);
    (aB.array as Float32Array).set(shapes[0]);

    const onPointerMove = (e: PointerEvent) => {
      mx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      my = -((e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
      hasPtr = true;
    };

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target?.closest('a,button')) {
        U.uPush.value = 2.8;
      }
    };

    const onPointerLeave = () => {
      hasPtr = false;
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
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    heroEl.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('pointerleave', onPointerLeave);

    const rc = new THREE.Raycaster();
    const pl = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const hit = new THREE.Vector3();
    const tgt = new THREE.Vector3(99, 99, 0);
    const cp = new THREE.Vector3();
    const clk = new THREE.Clock();

    const onVisibilityChange = () => {
      if (!document.hidden) clk.getDelta();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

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

      const dt = Math.min(clk.getDelta(), 0.05);
      const rect = heroEl.getBoundingClientRect();
      const inView =
        !document.hidden &&
        rect.width > 0 &&
        rect.height > 0 &&
        rect.bottom > 0 &&
        rect.top < window.innerHeight;

      if (inView) {
        updateSize();
        const P = SC[active];
        T += dt * (still ? 0.15 : 1.5);
        morph = Math.min(1, morph + dt / MORPH);
        if (morph >= 1 && !still) {
          hold += dt;
          if (hold > HOLD) go(active + 1);
        }

        U.uMix.value = morph;
        U.uT.value = T;
        U.uSpin.value += ((P.spin || 0) - U.uSpin.value) * (1 - Math.exp(-dt * 2.2));
        U.uST.value += dt * U.uSpin.value * (still ? 0.15 : 1);
        if (U.uSpin.value < 0.005) U.uST.value = 0;
        U.uWave.value += ((P.wave || 0) - U.uWave.value) * (1 - Math.exp(-dt * 2.5));

        const wide = camera.aspect < 1 ? 1.7 : 1;
        cp.set(P.cam[0] + mx * 1.1, P.cam[1] - my * 0.7, P.cam[2] * wide);
        camera.position.lerp(cp, 1 - Math.exp(-dt * 2.8));
        camera.lookAt(0, 0, 0);

        const yt = Math.sin(T * (P.ys || 0.18)) * (P.ya || 0.3) + mx * 0.2;
        pts.rotation.y += (yt - pts.rotation.y) * (1 - Math.exp(-dt * 3.2));
        pts.rotation.x += ((P.tilt || 0) - my * 0.1 - pts.rotation.x) * (1 - Math.exp(-dt * 2.8));
        pts.updateMatrixWorld();

        if (hasPtr) {
          rc.setFromCamera(new THREE.Vector2(mx, my), camera);
          if (rc.ray.intersectPlane(pl, hit)) {
            tgt.copy(pts.worldToLocal(hit.clone()));
          }
        } else {
          tgt.set(99, 99, 0);
        }

        U.uM.value.lerp(tgt, 1 - Math.exp(-dt * (hasPtr ? 14 : 3)));
        U.uPush.value += ((hasPtr ? 1 : 0) - U.uPush.value) * (1 - Math.exp(-dt * (U.uPush.value > 1.05 ? 3.5 : 6)));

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
      if (tt !== null) window.clearTimeout(tt);
      window.cancelAnimationFrame(rafA);
      window.cancelAnimationFrame(rafB);
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateSize);
      window.removeEventListener('pointermove', onPointerMove);
      heroEl.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibilityChange);

      g.dispose();
      mat.dispose();
      renderer.dispose();
      if (canvasEl.parentNode === container) {
        container.removeChild(canvasEl);
      }
    };
  }, []);

  const currentScene = SC[displayedScene];
  const words = currentScene.h.split(' ');

  const handleCtaClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (onStartProject) {
      onStartProject();
      return;
    }
    const el = document.getElementById('brand-statement');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      ref={heroRef}
      aria-label="Introduction"
      className="aph-stage relative w-full h-[100dvh] min-h-[560px] overflow-hidden bg-black text-[#f2f6fb]"
      style={
        {
          '--g': '#5b7cff',
          '--mono': '"Space Mono", ui-monospace, Menlo, Consolas, monospace',
          fontFamily: '"Inter Tight", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
        } as React.CSSProperties
      }
    >
      <div ref={mountRef} aria-hidden="true" className="absolute inset-0 w-full h-full z-0" />
      <div aria-hidden="true" className="aph-veil" />

      <div
        key={revealKey}
        aria-live="polite"
        className={`aph-copy aph-${currentScene.pos}${currentScene.caps ? ' aph-caps' : ''}${phaseClass ? ` ${phaseClass}` : ''}`}
      >
        <h1>
          {words.map((rawWord, k) => {
            const isItalic = rawWord[0] === '*';
            const cleanWord = rawWord.replace(/\*/g, '');
            return (
              <span
                key={`${revealKey}-${k}`}
                className="aph-w"
                style={{ '--d': `${k * 45}ms` } as React.CSSProperties}
              >
                <span>{isItalic ? <i>{cleanWord}</i> : cleanWord}</span>
              </span>
            );
          })}
        </h1>
        <p className="aph-sub">{currentScene.s}</p>
        <a
          className={`aph-cta${currentScene.cta ? ' aph-show' : ''}`}
          href="#start-project"
          onClick={handleCtaClick}
        >
          Start a project ↗
        </a>
      </div>

      <style>{`
        .aph-veil {
          position: absolute;
          inset: 0;
          pointer-events: none;
          background: radial-gradient(120% 90% at 50% 50%, transparent 55%, rgba(0, 0, 0, 0.75) 100%);
        }
        .aph-copy {
          position: absolute;
          z-index: 4;
          display: flex;
          flex-direction: column;
          pointer-events: none;
          max-width: min(640px, 86vw);
          transition: none;
        }
        .aph-copy > * {
          pointer-events: auto;
          position: relative;
        }
        .aph-copy::before {
          content: "";
          position: absolute;
          z-index: 0;
          inset: -70px -110px;
          background: radial-gradient(closest-side, rgba(0, 0, 0, 0.82) 0%, rgba(0, 0, 0, 0.6) 45%, rgba(0, 0, 0, 0) 100%);
          pointer-events: none;
        }
        .aph-copy.aph-bl2 {
          left: clamp(34px, 5vw, 80px);
          bottom: clamp(90px, 17vh, 170px);
          align-items: flex-start;
          text-align: left;
        }
        .aph-copy.aph-tr2 {
          right: clamp(34px, 5vw, 80px);
          top: clamp(104px, 22vh, 220px);
          align-items: flex-end;
          text-align: right;
        }
        .aph-copy.aph-c2 {
          left: 50%;
          top: 50%;
          transform: translate(-50%, -50%);
          align-items: center;
          text-align: center;
        }
        .aph-copy h1 {
          margin: 0;
          font-family: "Inter Tight", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
          font-weight: 500;
          font-size: clamp(30px, 4.6vw, 66px);
          letter-spacing: -0.03em;
          line-height: 1.04;
          color: #fff;
          text-shadow: 0 0 2px rgba(0, 0, 0, 0.9), 0 2px 18px rgba(0, 0, 0, 0.95), 0 6px 44px rgba(0, 0, 0, 0.9);
        }
        .aph-caps h1 {
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: -0.035em;
          line-height: 0.98;
          font-size: clamp(32px, 5.2vw, 76px);
        }
        .aph-copy h1 i {
          font-style: italic;
          font-weight: 700;
          padding-right: 0.06em;
        }
        .aph-w {
          display: inline-block;
          overflow: hidden;
          vertical-align: top;
          padding: 0 0.04em 0.14em;
          margin-right: 0.2em;
        }
        .aph-w > span {
          display: inline-block;
          transform: translateY(115%) skewY(7deg);
          opacity: 0;
          filter: blur(12px);
          transition:
            transform 0.65s cubic-bezier(0.2, 0.8, 0.2, 1) var(--d),
            opacity 0.5s ease var(--d),
            filter 0.6s ease var(--d);
        }
        .aph-in .aph-w > span {
          transform: none;
          opacity: 1;
          filter: none;
        }
        .aph-leave .aph-w > span {
          transform: translateY(-70%);
          opacity: 0;
          filter: blur(10px);
          transition-duration: 0.3s;
          transition-delay: calc(var(--d) * 0.35);
        }
        .aph-sub {
          margin: 18px 0 0;
          max-width: 42ch;
          font: 400 clamp(13px, 1.1vw, 15px) / 1.6 "Inter Tight", sans-serif;
          color: #f2f6ff;
          text-shadow: 0 1px 3px rgba(0, 0, 0, 0.95), 0 2px 18px rgba(0, 0, 0, 0.95);
          opacity: 0;
          transform: translateY(14px);
          filter: blur(6px);
          transition:
            opacity 0.6s ease 0.3s,
            transform 0.6s ease 0.3s,
            filter 0.6s ease 0.3s;
        }
        .aph-in .aph-sub {
          opacity: 1;
          transform: none;
          filter: none;
        }
        .aph-leave .aph-sub {
          opacity: 0;
          transition-duration: 0.3s;
          transition-delay: 0s;
        }
        .aph-cta {
          margin-top: 22px;
          font: 400 10px var(--mono);
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: #fff;
          text-decoration: none;
          border: 1px solid rgba(190, 205, 255, 0.55);
          padding: 10px 18px;
          border-radius: 999px;
          background: rgba(10, 14, 40, 0.45);
          backdrop-filter: blur(8px);
          opacity: 0;
          transform: translateY(14px);
          transition:
            opacity 0.6s ease 0.5s,
            transform 0.6s ease 0.5s,
            background 0.25s;
          display: none;
        }
        .aph-cta.aph-show {
          display: inline-block;
        }
        .aph-in .aph-cta {
          opacity: 1;
          transform: none;
        }
        .aph-leave .aph-cta {
          opacity: 0;
          transition-duration: 0.3s;
          transition-delay: 0s;
        }
        .aph-cta:hover {
          background: rgba(70, 100, 255, 0.4);
        }
        @media (max-width: 700px) {
          .aph-copy.aph-tr2 {
            right: 24px;
            top: 96px;
          }
          .aph-copy.aph-bl2 {
            left: 24px;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .aph-w > span,
          .aph-sub,
          .aph-cta {
            transition-duration: 0.01s !important;
            transition-delay: 0s !important;
          }
        }
      `}</style>
    </section>
  );
}

import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import * as THREE from 'three';

interface RnDHologramHeroProps {
  onOpenCollab: (topic?: string) => void;
  onScrollToDepartments: () => void;
}

interface LabMode {
  code: string;
  label: string;
  headline: string;
  spec: string;
}

const LAB_MODES: LabMode[] = [
  {
    code: '01',
    label: 'AI Lab',
    headline: 'Applied Neural Intelligence & Agentic Reasoning',
    spec: 'SYNAPTIC LATTICE · MULTIMODAL CORES',
  },
  {
    code: '02',
    label: 'Robotics',
    headline: 'Autonomous Kinematics & Precision Actuation',
    spec: '6-DOF ARTICULATION · SENSOR FUSION',
  },
  {
    code: '03',
    label: 'Drones',
    headline: 'Aerial Autonomy & Edge Vision Payloads',
    spec: 'QUAD-ROTOR TELEMETRY · LIDAR SLAM',
  },
  {
    code: '04',
    label: 'Prototyping',
    headline: 'Rapid CAD, PCB & Embedded Testbeds',
    spec: 'SILICON HARDWARE · DIGITAL TWINS',
  },
];

const TAU = Math.PI * 2;
const PARTICLE_COUNT = 5400;
const CYCLE_MS = 4400;

type Vec3 = [number, number, number];

function sampleSegment(a: Vec3, b: Vec3, jitter = 0.03): Vec3 {
  const t = Math.random();
  return [
    a[0] + (b[0] - a[0]) * t + (Math.random() - 0.5) * jitter,
    a[1] + (b[1] - a[1]) * t + (Math.random() - 0.5) * jitter,
    a[2] + (b[2] - a[2]) * t + (Math.random() - 0.5) * jitter,
  ];
}

function sampleRing(
  cx: number,
  cy: number,
  cz: number,
  rx: number,
  ry: number,
  rz = 0,
  tiltX = 0,
  jitter = 0.03
): Vec3 {
  const a = Math.random() * TAU;
  const x0 = rx * Math.cos(a);
  const y0 = ry * Math.sin(a);
  const y = y0 * Math.cos(tiltX) - rz * Math.sin(tiltX);
  const z = y0 * Math.sin(tiltX) + rz * Math.cos(tiltX);
  return [
    cx + x0 + (Math.random() - 0.5) * jitter,
    cy + y + (Math.random() - 0.5) * jitter,
    cz + z + (Math.random() - 0.5) * jitter,
  ];
}

function buildLabPointClouds(): {
  clouds: Float32Array[];
  hubs: Vec3[][];
} {
  const clouds: Float32Array[] = [];
  const hubs: Vec3[][] = [];

  // 01: AI LAB — Twin Cortical Neural Brain & Quantum Synaptic Core
  {
    const arr = new Float32Array(PARTICLE_COUNT * 3);
    const anchors: Vec3[] = [];
    for (let k = 0; k < 28; k++) {
      const phi = Math.acos(1 - (2 * (k + 0.5)) / 28);
      const theta = Math.PI * (1 + Math.sqrt(5)) * k;
      const r = 1.65;
      anchors.push([
        Math.sin(phi) * Math.cos(theta) * r,
        Math.cos(phi) * r * 0.88,
        Math.sin(phi) * Math.sin(theta) * r * 1.12,
      ]);
    }
    hubs.push(anchors);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const ix = i * 3;
      const pType = Math.random();
      let p: Vec3;
      if (pType < 0.52) {
        // Dual brain hemisphere cortical folds
        const side = i % 2 === 0 ? -1 : 1;
        const u = Math.random() * 2 - 1;
        const theta = Math.random() * TAU;
        const s = Math.sqrt(Math.max(0, 1 - u * u));
        const fold =
          1 +
          0.09 * Math.sin(theta * 6 + u * 5) +
          0.06 * Math.cos(theta * 9 - u * 4);
        const rx = 1.18 * fold;
        const ry = 1.38 * fold;
        const rz = 1.68 * fold;
        p = [
          side * (0.28 + Math.abs(s * Math.cos(theta)) * rx),
          u * ry,
          s * Math.sin(theta) * rz,
        ];
      } else if (pType < 0.78) {
        // Inner glowing synaptic filaments between anchor hubs
        const a = anchors[(Math.random() * anchors.length) | 0];
        const b = anchors[(Math.random() * anchors.length) | 0];
        p = sampleSegment(a, b, 0.045);
      } else {
        // Orbital neural containment rings
        const ringIdx = i % 3;
        const tilt = ringIdx === 0 ? 1.15 : ringIdx === 1 ? -0.85 : 0.35;
        p = sampleRing(0, 0, 0, 2.55, 2.55, 0, tilt, 0.05);
      }
      arr[ix] = p[0];
      arr[ix + 1] = p[1];
      arr[ix + 2] = p[2];
    }
    clouds.push(arr);
  }

  // 02: ROBOTICS — 6-DOF Articulated Precision Robotic Arm + Telemetry Base
  {
    const arr = new Float32Array(PARTICLE_COUNT * 3);
    const joints: Vec3[] = [
      [0, -1.9, 0],
      [0, -1.25, 0],
      [-0.85, 0.15, 0.25],
      [0.65, 1.35, -0.15],
      [1.45, 0.85, 0.1],
      [1.85, 0.35, 0.2],
    ];
    hubs.push(joints);

    const edges: Array<[Vec3, Vec3, number]> = [
      // Base cylinder struts
      [
        [-1.3, -2.05, -0.7],
        [1.3, -2.05, -0.7],
        0.04,
      ],
      [
        [-1.3, -2.05, 0.7],
        [1.3, -2.05, 0.7],
        0.04,
      ],
      // Shoulder & upper arm truss
      [
        [-0.18, -1.25, 0.2],
        [-1.02, 0.15, 0.4],
        0.05,
      ],
      [
        [0.18, -1.25, -0.2],
        [-0.68, 0.15, 0.08],
        0.05,
      ],
      [
        [-0.18, -1.25, -0.2],
        [-1.02, 0.15, -0.05],
        0.05,
      ],
      [
        [0.18, -1.25, 0.2],
        [-0.68, 0.15, 0.42],
        0.05,
      ],
      // Forearm dual actuator bars
      [
        [-0.95, 0.28, 0.35],
        [0.58, 1.48, 0.0],
        0.045,
      ],
      [
        [-0.75, 0.02, 0.12],
        [0.72, 1.22, -0.28],
        0.045,
      ],
      // Wrist & precision gripper
      [
        [0.65, 1.35, -0.15],
        [1.45, 0.85, 0.1],
        0.04,
      ],
      [
        [1.45, 0.85, 0.1],
        [1.92, 0.62, 0.38],
        0.03,
      ],
      [
        [1.45, 0.85, 0.1],
        [1.95, 0.18, 0.22],
        0.03,
      ],
      [
        [1.45, 0.85, 0.1],
        [1.82, 0.42, -0.28],
        0.03,
      ],
    ];

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const ix = i * 3;
      const r = Math.random();
      let p: Vec3;
      if (r < 0.24) {
        // Rotating turret pedestal rings
        const y = -2.05 + Math.random() * 0.78;
        const rad = y < -1.7 ? 1.45 : 0.92;
        p = sampleRing(0, y, 0, rad, 0.01, rad, Math.PI / 2, 0.04);
      } else if (r < 0.72) {
        const seg = edges[(Math.random() * edges.length) | 0];
        p = sampleSegment(seg[0], seg[1], seg[2]);
      } else if (r < 0.9) {
        // Glowing servo joint spheres
        const j = joints[(Math.random() * joints.length) | 0];
        const a = Math.random() * TAU;
        const b = Math.random() * 2 - 1;
        const s = Math.sqrt(1 - b * b);
        const rad = 0.28 + Math.random() * 0.1;
        p = [j[0] + s * Math.cos(a) * rad, j[1] + b * rad, j[2] + s * Math.sin(a) * rad];
      } else {
        // Kinematic work envelope arc
        p = sampleRing(0.1, 0.2, 0, 2.55, 2.1, 0, 0.4, 0.04);
      }
      arr[ix] = p[0];
      arr[ix + 1] = p[1];
      arr[ix + 2] = p[2];
    }
    clouds.push(arr);
  }

  // 03: AUTONOMOUS DRONES — Tactical Quad-Rotor Aerial UAV + LiDAR Cone
  {
    const arr = new Float32Array(PARTICLE_COUNT * 3);
    const motors: Vec3[] = [
      [-1.75, 0.25, -1.65],
      [1.75, 0.25, -1.65],
      [-1.75, 0.25, 1.65],
      [1.75, 0.25, 1.65],
    ];
    hubs.push([[0, 0.1, 0], [0, -0.45, 0.35], ...motors]);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const ix = i * 3;
      const r = Math.random();
      let p: Vec3;
      if (r < 0.36) {
        // 4 high-RPM spinning rotor discs + motor shrouds
        const m = motors[i % 4];
        const a = Math.random() * TAU;
        const ringBand = Math.random() < 0.55 ? 0.78 + Math.random() * 0.08 : Math.random() * 0.75;
        p = [
          m[0] + ringBand * Math.cos(a),
          m[1] + 0.12 + (Math.random() - 0.5) * 0.03,
          m[2] + ringBand * Math.sin(a),
        ];
      } else if (r < 0.58) {
        // Carbon X-frame arms & landing skids
        const m = motors[i % 4];
        if (Math.random() < 0.72) {
          p = sampleSegment([0, 0.05, 0], m, 0.06);
        } else {
          const sx = i % 2 === 0 ? -0.78 : 0.78;
          p = sampleSegment([sx, -0.82, -1.1], [sx, -0.82, 1.1], 0.03);
        }
      } else if (r < 0.8) {
        // Aerodynamic central fuselage & EO-IR gimbal
        const a = Math.random() * TAU;
        const u = Math.random() * 2 - 1;
        const s = Math.sqrt(1 - u * u);
        p = [s * Math.cos(a) * 0.65, u * 0.32 + 0.06, s * Math.sin(a) * 1.15];
      } else {
        // Downward LiDAR volumetric scan cone
        const depth = Math.random();
        const rad = 0.22 + depth * 1.7;
        const a = Math.random() * TAU;
        p = [
          rad * Math.cos(a),
          -0.35 - depth * 1.85,
          0.25 + rad * Math.sin(a),
        ];
      }
      arr[ix] = p[0];
      arr[ix + 1] = p[1];
      arr[ix + 2] = p[2];
    }
    clouds.push(arr);
  }

  // 04: PROTOTYPING — Quantum Torus Silicon Wafer & Levitating Gyro Core
  {
    const arr = new Float32Array(PARTICLE_COUNT * 3);
    const pinHubs: Vec3[] = [];
    for (let x = -1; x <= 1; x += 2) {
      for (let z = -1; z <= 1; z += 2) {
        pinHubs.push([x * 1.4, -0.95, z * 1.4]);
      }
    }
    pinHubs.push([0, 0.35, 0]);
    hubs.push(pinHubs);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const ix = i * 3;
      const r = Math.random();
      let p: Vec3;
      if (r < 0.45) {
        // Levitating parametric torus quantum core
        const u = Math.random() * TAU;
        const v = Math.random() * TAU;
        const R = 1.25;
        const tube = 0.38;
        p = [
          (R + tube * Math.cos(v)) * Math.cos(u),
          0.42 + tube * Math.sin(v) * 1.15,
          (R + tube * Math.cos(v)) * Math.sin(u),
        ];
      } else if (r < 0.78) {
        // Precision multi-layer PCB silicon wafer & circuit traces underneath
        const layer = Math.random() < 0.5 ? -1.05 : -1.45;
        const gx = ((Math.random() * 14) | 0) / 13 - 0.5;
        const gz = ((Math.random() * 14) | 0) / 13 - 0.5;
        if (Math.random() < 0.5) {
          p = [gx * 3.2, layer + (Math.random() - 0.5) * 0.03, (Math.random() - 0.5) * 3.2];
        } else {
          p = [(Math.random() - 0.5) * 3.2, layer + (Math.random() - 0.5) * 0.03, gz * 3.2];
        }
      } else {
        // Vertical holographic data pillars connecting PCB to torus core
        const side = i % 4;
        const px = side < 2 ? -1.45 : 1.45;
        const pz = side % 2 === 0 ? -1.45 : 1.45;
        p = sampleSegment([px, -1.45, pz], [px * 0.8, 1.35, pz * 0.8], 0.04);
      }
      arr[ix] = p[0];
      arr[ix + 1] = p[1];
      arr[ix + 2] = p[2];
    }
    clouds.push(arr);
  }

  return { clouds, hubs };
}

export function RnDHologramHero({
  onOpenCollab,
  onScrollToDepartments,
}: RnDHologramHeroProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const selectModeRef = useRef<((index: number) => void) | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const heroEl = heroRef.current;
    const container = mountRef.current;
    if (!heroEl || !container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const { clouds, hubs } = buildLabPointClouds();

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
    scene.fog = new THREE.FogExp2(0x040713, 0.045);

    const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 100);
    camera.position.set(0, 0.45, 9.2);

    // Glow disc sprite texture
    const spriteCanvas = document.createElement('canvas');
    spriteCanvas.width = 64;
    spriteCanvas.height = 64;
    const sCtx = spriteCanvas.getContext('2d');
    if (sCtx) {
      const grad = sCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, 'rgba(255,255,255,1)');
      grad.addColorStop(0.28, 'rgba(130,195,255,0.75)');
      grad.addColorStop(0.65, 'rgba(0,118,255,0.18)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 64, 64);
    }
    const discTex = new THREE.CanvasTexture(spriteCanvas);

    // Root holographic assembly group
    const rig = new THREE.Group();
    scene.add(rig);

    // 1. Morphing Particle Assembly
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const velocities = new Float32Array(PARTICLE_COUNT * 3);
    const colors = new Float32Array(PARTICLE_COUNT * 3);
    const seeds = new Float32Array(PARTICLE_COUNT);

    const colBlue = new THREE.Color().setHex(0x0076ff, THREE.LinearSRGBColorSpace);
    const colCyan = new THREE.Color().setHex(0x38bdf8, THREE.LinearSRGBColorSpace);
    const colViolet = new THREE.Color().setHex(0x7c5cff, THREE.LinearSRGBColorSpace);
    const colWhite = new THREE.Color().setHex(0xe8f3ff, THREE.LinearSRGBColorSpace);
    const tempCol = new THREE.Color();

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const ix = i * 3;
      positions[ix] = clouds[0][ix];
      positions[ix + 1] = clouds[0][ix + 1];
      positions[ix + 2] = clouds[0][ix + 2];
      seeds[i] = Math.random();

      if (seeds[i] > 0.92) tempCol.copy(colWhite);
      else if (seeds[i] > 0.52) tempCol.copy(colCyan).lerp(colBlue, Math.random());
      else tempCol.copy(colBlue).lerp(colViolet, Math.random() * 0.7);

      colors[ix] = tempCol.r;
      colors[ix + 1] = tempCol.g;
      colors[ix + 2] = tempCol.b;
    }

    const particleGeo = new THREE.BufferGeometry();
    const posAttr = new THREE.BufferAttribute(positions, 3);
    posAttr.setUsage(THREE.DynamicDrawUsage);
    particleGeo.setAttribute('position', posAttr);
    particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const particleMat = new THREE.PointsMaterial({
      map: discTex,
      size: 0.095,
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const pointsMesh = new THREE.Points(particleGeo, particleMat);
    rig.add(pointsMesh);

    // 2. Physical Holographic Gyroscope Rings & Containment Arcs
    const ringGeo1 = new THREE.TorusGeometry(2.85, 0.014, 12, 128);
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: new THREE.Color().setHex(0x2b7fff, THREE.LinearSRGBColorSpace),
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
    });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.rotation.set(Math.PI * 0.38, 0.25, 0);
    rig.add(ring1);

    const ringGeo2 = new THREE.TorusGeometry(3.25, 0.012, 12, 128);
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: new THREE.Color().setHex(0x38bdf8, THREE.LinearSRGBColorSpace),
      transparent: true,
      opacity: 0.3,
      blending: THREE.AdditiveBlending,
    });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.set(-Math.PI * 0.28, -0.45, 0.35);
    rig.add(ring2);

    // Precision tick circle on the base plane
    const tickPts: THREE.Vector3[] = [];
    for (let t = 0; t < 72; t++) {
      const a = (t / 72) * TAU;
      const rIn = t % 6 === 0 ? 2.45 : 2.68;
      const rOut = 2.85;
      tickPts.push(
        new THREE.Vector3(Math.cos(a) * rIn, -2.55, Math.sin(a) * rIn),
        new THREE.Vector3(Math.cos(a) * rOut, -2.55, Math.sin(a) * rOut)
      );
    }
    const tickGeo = new THREE.BufferGeometry().setFromPoints(tickPts);
    const tickMat = new THREE.LineBasicMaterial({
      color: new THREE.Color().setHex(0x38bdf8, THREE.LinearSRGBColorSpace),
      transparent: true,
      opacity: 0.38,
      blending: THREE.AdditiveBlending,
    });
    const tickRing = new THREE.LineSegments(tickGeo, tickMat);
    rig.add(tickRing);

    // 3. Perspective Cyber Floor Grid
    const floorGrid = new THREE.GridHelper(32, 36, 0x2b7fff, 0x101c42);
    floorGrid.position.set(0, -3.05, 0);
    const gridMaterials = Array.isArray(floorGrid.material)
      ? floorGrid.material
      : [floorGrid.material];
    gridMaterials.forEach((m) => {
      m.transparent = true;
      m.opacity = 0.26;
    });
    scene.add(floorGrid);

    // 4. Ambient Floating Telemetry Nodes around Lab Core
    const dustCount = 240;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      const a = Math.random() * TAU;
      const rad = 3.4 + Math.random() * 4.5;
      dustPos[i * 3] = Math.cos(a) * rad;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 6.5;
      dustPos[i * 3 + 2] = Math.sin(a) * rad - 1.5;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      map: discTex,
      size: 0.065,
      color: new THREE.Color().setHex(0x7cc4ff, THREE.LinearSRGBColorSpace),
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const dustField = new THREE.Points(dustGeo, dustMat);
    scene.add(dustField);

    // Dynamic glowing hub mesh inside the active hologram
    const hubGroup = new THREE.Group();
    const hubGeo = new THREE.SphereGeometry(0.06, 12, 12);
    const hubMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color().setHex(0x9be2ff, THREE.LinearSRGBColorSpace),
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
    });
    const hubMeshes: THREE.Mesh[] = [];
    for (let i = 0; i < 10; i++) {
      const m = new THREE.Mesh(hubGeo, hubMat);
      hubGroup.add(m);
      hubMeshes.push(m);
    }
    rig.add(hubGroup);

    let currentMode = 0;
    let pointerX = 0;
    let pointerY = 0;
    let smoothX = 0;
    let smoothY = 0;
    let lastW = 0;
    let lastH = 0;
    let disposed = false;
    let frameId = 0;
    let cycleId: number | null = null;
    let elapsed = 0;

    const applyMode = (nextMode: number, impulse = true) => {
      currentMode = ((nextMode % LAB_MODES.length) + LAB_MODES.length) % LAB_MODES.length;
      setActiveIndex(currentMode);

      const modeHubs = hubs[currentMode];
      hubMeshes.forEach((mesh, idx) => {
        if (idx < modeHubs.length) {
          mesh.visible = true;
          mesh.position.set(modeHubs[idx][0], modeHubs[idx][1], modeHubs[idx][2]);
        } else {
          mesh.visible = false;
        }
      });

      if (impulse) {
        for (let i = 0; i < PARTICLE_COUNT; i++) {
          const ix = i * 3;
          const x = positions[ix];
          const y = positions[ix + 1];
          const z = positions[ix + 2];
          const dist = Math.hypot(x, y, z) + 0.001;
          const boost = 0.6 + Math.random() * 1.1;
          velocities[ix] += (x / dist) * boost - z * 0.25;
          velocities[ix + 1] += (y / dist) * boost * 0.8;
          velocities[ix + 2] += (z / dist) * boost + x * 0.25;
        }
      }
    };

    selectModeRef.current = (idx: number) => {
      applyMode(idx, true);
      if (cycleId !== null) window.clearInterval(cycleId);
      if (!prefersReduced) {
        cycleId = window.setInterval(() => applyMode(currentMode + 1, true), CYCLE_MS);
      }
    };

    applyMode(0, false);
    if (!prefersReduced) {
      cycleId = window.setInterval(() => applyMode(currentMode + 1, true), CYCLE_MS);
    }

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

      const wide = camera.aspect > 1.08;
      rig.position.set(wide ? 2.25 : 0, wide ? 0.15 : 1.05, 0);
      rig.scale.setScalar(wide ? Math.min(1.02, camera.aspect * 0.56) : 0.68);
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      pointerY = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    };

    updateSize();
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);
    window.addEventListener('resize', updateSize);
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
        elapsed += dt * (prefersReduced ? 0 : 1);

        const sK = 1 - Math.exp(-dt * 4.5);
        smoothX += (pointerX - smoothX) * sK;
        smoothY += (pointerY - smoothY) * sK;

        const tgt = clouds[currentMode];
        const stiffness = 13.5;
        const damping = Math.exp(-dt * 7.2);

        for (let i = 0; i < PARTICLE_COUNT; i++) {
          const ix = i * 3;
          const iy = ix + 1;
          const iz = ix + 2;
          const ph = seeds[i] * TAU;
          const drift = prefersReduced ? 0 : 0.025;

          const tx = tgt[ix] + Math.sin(elapsed * 1.4 + ph) * drift;
          const ty = tgt[iy] + Math.cos(elapsed * 1.2 + ph) * drift;
          const tz = tgt[iz] + Math.sin(elapsed * 1.1 - ph) * drift;

          velocities[ix] = (velocities[ix] + (tx - positions[ix]) * stiffness * dt) * damping;
          velocities[iy] = (velocities[iy] + (ty - positions[iy]) * stiffness * dt) * damping;
          velocities[iz] = (velocities[iz] + (tz - positions[iz]) * stiffness * dt) * damping;

          positions[ix] += velocities[ix] * dt * 10;
          positions[iy] += velocities[iy] * dt * 10;
          positions[iz] += velocities[iz] * dt * 10;
        }
        posAttr.needsUpdate = true;

        const rotY = elapsed * 0.28 + smoothX * 0.45;
        const rotX = 0.08 - smoothY * 0.24;
        pointsMesh.rotation.set(rotX, rotY, 0);
        hubGroup.rotation.set(rotX, rotY, 0);

        ring1.rotation.z = elapsed * 0.35;
        ring1.rotation.y = 0.25 + smoothX * 0.3;
        ring2.rotation.z = -elapsed * 0.26;
        tickRing.rotation.y = -elapsed * 0.14;
        dustField.rotation.y = elapsed * 0.04;

        camera.position.set(smoothX * 0.65, 0.55 - smoothY * 0.38, 9.2);
        camera.lookAt(rig.position.x * 0.35, rig.position.y * 0.35 - 0.1, 0);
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
      selectModeRef.current = null;
      if (cycleId !== null) window.clearInterval(cycleId);
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateSize);
      window.removeEventListener('pointermove', onPointerMove);

      particleGeo.dispose();
      particleMat.dispose();
      ringGeo1.dispose();
      ringMat1.dispose();
      ringGeo2.dispose();
      ringMat2.dispose();
      tickGeo.dispose();
      tickMat.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      hubGeo.dispose();
      hubMat.dispose();
      discTex.dispose();
      renderer.dispose();
      if (canvasEl.parentNode === container) {
        container.removeChild(canvasEl);
      }
    };
  }, []);

  const currentMode = LAB_MODES[activeIndex];

  return (
    <section
      ref={heroRef}
      aria-label="Research and Development Holographic Showcase"
      className="relative w-full min-h-[680px] h-[100dvh] bg-[#040713] text-white overflow-hidden border-b border-white/10"
      style={{
        background:
          'radial-gradient(62% 58% at 72% 48%, rgba(0, 118, 255, 0.22), transparent 72%), radial-gradient(50% 45% at 22% 85%, rgba(95, 55, 215, 0.2), transparent 72%), #040713',
      }}
    >
      {/* Interactive 3D WebGL Hologram Canvas */}
      <div ref={mountRef} aria-hidden="true" className="absolute inset-0 w-full h-full z-0" />

      {/* Readability Vignette & Cinematic Depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            'linear-gradient(to right, rgba(4, 7, 19, 0.92) 0%, rgba(4, 7, 19, 0.72) 42%, rgba(4, 7, 19, 0.16) 76%, transparent 100%), linear-gradient(to top, rgba(4, 7, 19, 0.9) 0%, transparent 32%)',
        }}
      />

      {/* Editorial Foreground */}
      <div className="relative z-10 max-w-7xl mx-auto h-full px-5 sm:px-8 pt-24 pb-12 flex flex-col justify-end lg:justify-center">
        <div className="max-w-xl">
          <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-[56px] leading-[1.06] tracking-tight text-white text-balance mb-5">
            Research Today.{' '}
            <span className="bg-gradient-to-r from-[#38BDF8] via-[#2B7FFF] to-[#8D6BFF] bg-clip-text text-transparent">
              Innovate Tomorrow.
            </span>
          </h1>

          <p className="text-base sm:text-lg text-[#C7D3F2] leading-relaxed mb-8">
            {currentMode.headline} — uniting six engineering laboratories across applied AI,
            autonomous robotics, aerial UAV platforms, and rapid hardware prototyping.
          </p>

          <div className="flex flex-wrap gap-3.5">
            <button
              type="button"
              onClick={() => onOpenCollab('R&D Collaboration')}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm font-semibold text-white bg-[#0076FF] hover:bg-[#1984FF] shadow-[0_0_28px_-4px_rgba(0,118,255,0.75)] transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Collaborate With Our Labs</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onScrollToDepartments}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm font-semibold text-white border border-white/20 bg-white/[0.06] hover:bg-white/12 transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Explore All Departments</span>
              <ArrowDown className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

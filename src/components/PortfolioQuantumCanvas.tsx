import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export interface Portfolio3DSceneSpec {
  id: string;
  label: string;
  headline: string;
  accent: string;
}

export const PORTFOLIO_HERO_SCENES: Portfolio3DSceneSpec[] = [
  {
    id: 'neural-sphere',
    label: 'Neural Sphere',
    headline: 'We turn ideas into AI products',
    accent: '#22c55e',
  },
  {
    id: 'cloud-skyline',
    label: 'Scale Skyline',
    headline: 'IT services that scale with you',
    accent: '#3b82f6',
  },
  {
    id: 'milestone-tunnel',
    label: 'Milestone Tunnel',
    headline: 'Delivery built on clear milestones',
    accent: '#f5b312',
  },
  {
    id: 'crystal-helix',
    label: 'Crystal Helix',
    headline: 'Engineering that delivers real results',
    accent: '#8b5cf6',
  },
  {
    id: 'pyramid-field',
    label: 'Adaptive Field',
    headline: 'Custom AI, built around your business',
    accent: '#6d4aff',
  },
];

interface PortfolioQuantumCanvasProps {
  activeIndex: number;
  paused?: boolean;
  className?: string;
}

interface BuiltScene {
  group: THREE.Group;
  color: THREE.Color;
  materials: THREE.Material[];
  alpha: number;
  update: (time: number) => THREE.Vector3 | null;
}

// Reusable scratch math objects allocated once outside the animation loop (zero GC per frame)
const _dummy = new THREE.Object3D();
const _worldOut = new THREE.Vector3();
const _orbPos = new THREE.Vector3();
const _tintColor = new THREE.Color();
const _tmpColor = new THREE.Color();

function createRadialGlowTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.22, 'rgba(255, 255, 255, 0.85)');
    grad.addColorStop(0.5, 'rgba(190, 170, 255, 0.28)');
    grad.addColorStop(1, 'rgba(150, 120, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.max(1, maxAnisotropy);
  return tex;
}

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function PortfolioQuantumCanvas({
  activeIndex,
  paused = false,
  className = '',
}: PortfolioQuantumCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();

  const activeIndexRef = useRef(activeIndex);
  const pausedRef = useRef(paused);
  const reducedRef = useRef(Boolean(prefersReduced));

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    reducedRef.current = Boolean(prefersReduced);
  }, [prefersReduced]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();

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

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));

    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x030512, 0.032);

    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);

    // Studio PBR environment reflections via RoomEnvironment + PMREMGenerator
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Warm/cool 3-point studio lighting rig
    const keyLight = new THREE.DirectionalLight(0xfff5e6, 0.95);
    keyLight.position.set(4, 8, 8);
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(0x90b4ff, 0x050714, 0.42);
    scene.add(hemiLight);

    const rimLight = new THREE.PointLight(0xffffff, 1.45, 42);
    rimLight.position.set(-6, 3, 6);
    scene.add(rimLight);

    // Radiant traveling orb sprite + dynamic point light
    const glowTex = createRadialGlowTexture(renderer.capabilities.getMaxAnisotropy());
    const orbSpriteMat = new THREE.SpriteMaterial({
      map: glowTex,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true,
    });
    const orb = new THREE.Sprite(orbSpriteMat);
    orb.scale.set(1.9, 1.9, 1);
    scene.add(orb);

    const orbLight = new THREE.PointLight(0xffffff, 1.6, 9);
    scene.add(orbLight);

    const makeStudioMaterial = (
      hexColor: number,
      overrides: THREE.MeshPhysicalMaterialParameters = {}
    ): THREE.MeshPhysicalMaterial => {
      return new THREE.MeshPhysicalMaterial({
        color: hexColor,
        emissive: hexColor,
        emissiveIntensity: 0.08,
        metalness: 0.58,
        roughness: 0.22,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        envMapIntensity: 1.25,
        transparent: true,
        ...overrides,
      });
    };

    const builtScenes: BuiltScene[] = [];
    const registerScene = (
      hexColor: number,
      builder: (group: THREE.Group, color: THREE.Color) => (t: number) => THREE.Vector3 | null
    ) => {
      const group = new THREE.Group();
      scene.add(group);
      const baseColor = new THREE.Color(hexColor);
      const update = builder(group, baseColor);
      const matsSet = new Set<THREE.Material>();
      group.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.material) {
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => matsSet.add(m));
          } else {
            matsSet.add(mesh.material);
          }
        }
      });
      builtScenes.push({
        group,
        color: baseColor,
        materials: Array.from(matsSet),
        alpha: builtScenes.length === activeIndexRef.current ? 1 : 0,
        update,
      });
    };

    // Scene 1: Neural Sphere — 150 Fibonacci glossy nodes connected by glowing links
    registerScene(0x22c55e, (group, color) => {
      const N = 150;
      const points: THREE.Vector3[] = [];
      const goldenAngle = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < N; i++) {
        const y = 1 - (i / (N - 1)) * 2;
        const r = Math.sqrt(Math.max(0, 1 - y * y));
        const a = i * goldenAngle;
        points.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(3.7));
      }

      const sphereGeo = new THREE.SphereGeometry(0.2, 32, 24);
      const sphereMat = makeStudioMaterial(color.getHex(), { roughness: 0.14 });
      const im = new THREE.InstancedMesh(sphereGeo, sphereMat, N);
      im.frustumCulled = false;
      group.add(im);

      const linePts: THREE.Vector3[] = [];
      for (let i = 0; i < N; i++) {
        for (let j = i + 1; j < N; j++) {
          if (points[i].distanceTo(points[j]) < 1.15) {
            linePts.push(points[i], points[j]);
          }
        }
      }
      const lineGeo = new THREE.BufferGeometry().setFromPoints(linePts);
      const lineMat = new THREE.LineBasicMaterial({ color: 0x7dffb0, transparent: true });
      lineMat.userData.baseOpacity = 0.35;
      const links = new THREE.LineSegments(lineGeo, lineMat);
      group.add(links);
      group.rotation.x = 0.35;

      // Seed matrices for initial bounds safety
      for (let i = 0; i < N; i++) {
        _dummy.position.copy(points[i]);
        _dummy.scale.setScalar(1);
        _dummy.updateMatrix();
        im.setMatrixAt(i, _dummy.matrix);
      }
      im.instanceMatrix.needsUpdate = true;
      im.computeBoundingSphere();

      return (t: number) => {
        group.rotation.y = t * 0.25;
        for (let i = 0; i < N; i++) {
          _dummy.position.copy(points[i]);
          _dummy.rotation.set(0, 0, 0);
          const pulse = 0.8 + 0.5 * Math.pow(0.5 + 0.5 * Math.sin(t * 1.6 + i * 0.7), 2);
          _dummy.scale.setScalar(pulse);
          _dummy.updateMatrix();
          im.setMatrixAt(i, _dummy.matrix);
        }
        im.instanceMatrix.needsUpdate = true;
        return null;
      };
    });

    // Scene 2: Scale Skyline — 11x11 metallic server towers undulating beneath an orb
    registerScene(0x3b82f6, (group) => {
      const n = 11;
      const coords: Array<[number, number]> = [];
      for (let x = 0; x < n; x++) {
        for (let z = 0; z < n; z++) {
          coords.push([(x - 5) * 1.15, (z - 5) * 1.15]);
        }
      }
      const loColor = new THREE.Color(0x16306b);
      const hiColor = new THREE.Color(0x8fc2ff);
      const cylGeo = new THREE.CylinderGeometry(0.42, 0.42, 1, 36);
      const cylMat = makeStudioMaterial(0xffffff, {
        emissive: 0x0a1a40,
        emissiveIntensity: 0.5,
        metalness: 0.75,
        roughness: 0.18,
      });
      const im = new THREE.InstancedMesh(cylGeo, cylMat, n * n);
      im.frustumCulled = false;
      group.add(im);
      group.rotation.set(0.45, 0.5, 0);
      group.position.set(0, -1.2, -1);

      const waveHeight = (x: number, z: number, t: number) =>
        0.5 + 1.6 * (0.5 + 0.5 * Math.sin(x * 0.7 + t * 1.1) * Math.cos(z * 0.6 - t * 0.8));

      for (let i = 0; i < coords.length; i++) {
        const [px, pz] = coords[i];
        _dummy.position.set(px, 0.5, pz);
        _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        im.setMatrixAt(i, _dummy.matrix);
        im.setColorAt(i, loColor);
      }
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      im.computeBoundingSphere();

      return (t: number) => {
        for (let i = 0; i < coords.length; i++) {
          const [px, pz] = coords[i];
          const h = waveHeight(px, pz, t);
          _dummy.position.set(px, h * 0.5, pz);
          _dummy.rotation.set(0, 0, 0);
          _dummy.scale.set(1, h, 1);
          _dummy.updateMatrix();
          im.setMatrixAt(i, _dummy.matrix);
          _tmpColor.copy(loColor).lerp(hiColor, (h - 0.5) / 1.6);
          im.setColorAt(i, _tmpColor);
        }
        im.instanceMatrix.needsUpdate = true;
        if (im.instanceColor) im.instanceColor.needsUpdate = true;

        const ox = Math.sin(t * 0.5) * 4;
        const oz = Math.cos(t * 0.4) * 4;
        _worldOut.set(ox, waveHeight(ox, oz, t) + 0.9, oz);
        return group.localToWorld(_worldOut);
      };
    });

    // Scene 3: Milestone Tunnel — 16 golden hexagonal rings streaming past a luminous core
    registerScene(0xf5b312, (group, color) => {
      const K = 16;
      const rings: THREE.Mesh[] = [];
      const torusGeo = new THREE.TorusGeometry(2.6, 0.1, 16, 6);
      const torusMat = makeStudioMaterial(color.getHex(), {
        emissiveIntensity: 0.22,
        metalness: 0.92,
        roughness: 0.16,
      });
      for (let i = 0; i < K; i++) {
        const ring = new THREE.Mesh(torusGeo, torusMat);
        group.add(ring);
        rings.push(ring);
      }

      return (t: number) => {
        for (let i = 0; i < K; i++) {
          const ring = rings[i];
          ring.position.z = 7 - ((i * 2.4 + t * 2.6) % (K * 2.4));
          ring.rotation.z = t * 0.25 + i * 0.35;
          const s = 1 + Math.sin(t + i) * 0.04;
          ring.scale.setScalar(s);
        }
        _worldOut.set(Math.sin(t * 1.3) * 0.7, Math.cos(t * 1.7) * 0.5, -2);
        return group.localToWorld(_worldOut);
      };
    });

    // Scene 4: Crystal Helix — 70 faceted violet octahedral crystals
    registerScene(0x8b5cf6, (group, color) => {
      const N = 70;
      const geo = new THREE.OctahedronGeometry(0.34, 0);
      const crystalMat = makeStudioMaterial(color.getHex(), {
        metalness: 0.25,
        roughness: 0.06,
        iridescence: 0.35,
        iridescenceIOR: 1.35,
        opacity: 1,
      });
      const im = new THREE.InstancedMesh(geo, crystalMat, N);
      im.frustumCulled = false;
      group.add(im);
      group.rotation.z = 0.55;
      group.rotation.x = 0.2;

      for (let i = 0; i < N; i++) {
        const a = i * 0.42 + (i % 2) * Math.PI;
        const y = (i - N / 2) * 0.19;
        _dummy.position.set(Math.cos(a) * 2.3, y, Math.sin(a) * 2.3);
        _dummy.scale.set(1, 1.9, 1);
        _dummy.updateMatrix();
        im.setMatrixAt(i, _dummy.matrix);
      }
      im.instanceMatrix.needsUpdate = true;
      im.computeBoundingSphere();

      return (t: number) => {
        group.rotation.y = t * 0.35;
        for (let i = 0; i < N; i++) {
          const a = i * 0.42 + (i % 2) * Math.PI;
          const y = (i - N / 2) * 0.19;
          _dummy.position.set(Math.cos(a) * 2.3, y, Math.sin(a) * 2.3);
          _dummy.rotation.set(t + i, t * 0.7 + i * 0.3, 0);
          const s = 0.85 + 0.3 * Math.sin(t * 1.5 + i * 0.4);
          _dummy.scale.set(s, 1.9 * s, s);
          _dummy.updateMatrix();
          im.setMatrixAt(i, _dummy.matrix);
        }
        im.instanceMatrix.needsUpdate = true;
        return null;
      };
    });

    // Scene 5: Adaptive Pyramid Field — 17x17 4-sided metallic pyramids rippling beneath a traveling orb
    registerScene(0x6d4aff, (group) => {
      const n = 17;
      const coords: Array<[number, number]> = [];
      for (let x = 0; x < n; x++) {
        for (let z = 0; z < n; z++) {
          coords.push([(x - 8) * 0.95, (z - 8) * 0.95]);
        }
      }
      const loColor = new THREE.Color(0x2c1f86);
      const hiColor = new THREE.Color(0xd2c6ff);
      const coneGeo = new THREE.ConeGeometry(0.5, 1, 4);
      coneGeo.rotateY(Math.PI / 4);
      const coneMat = makeStudioMaterial(0xffffff, {
        emissive: 0x1d1260,
        emissiveIntensity: 0.5,
        metalness: 0.62,
        roughness: 0.24,
      });
      const im = new THREE.InstancedMesh(coneGeo, coneMat, n * n);
      im.frustumCulled = false;
      group.add(im);
      group.rotation.x = -0.18;
      group.position.set(0, -2.2, -3);

      for (let i = 0; i < coords.length; i++) {
        const [px, pz] = coords[i];
        _dummy.position.set(px, 0.4, pz);
        _dummy.scale.set(1, 0.8, 1);
        _dummy.updateMatrix();
        im.setMatrixAt(i, _dummy.matrix);
        im.setColorAt(i, loColor);
      }
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      im.computeBoundingSphere();

      return (t: number) => {
        const ox = Math.sin(t * 0.6) * 5;
        const oz = Math.cos(t * 0.45) * 4;
        for (let i = 0; i < coords.length; i++) {
          const [px, pz] = coords[i];
          const dx = px - ox;
          const dz = pz - oz;
          const h = Math.exp(-(dx * dx + dz * dz) * 0.18);
          _dummy.position.set(px, 0.4 + h * 0.7, pz);
          _dummy.rotation.set(0, 0, 0);
          _dummy.scale.set(1, 0.8 + h * 1.6, 1);
          _dummy.updateMatrix();
          im.setMatrixAt(i, _dummy.matrix);
          _tmpColor.copy(loColor).lerp(hiColor, h);
          im.setColorAt(i, _tmpColor);
        }
        im.instanceMatrix.needsUpdate = true;
        if (im.instanceColor) im.instanceColor.needsUpdate = true;
        _worldOut.set(ox, 2.2, oz);
        return group.localToWorld(_worldOut);
      };
    });

    const handleSize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 560;
      renderer.setSize(w, h, false);
      const aspect = w / Math.max(1, h);
      camera.aspect = aspect;
      camera.position.z = aspect < 1 ? 22 : 14.5;
      camera.updateProjectionMatrix();
    };
    handleSize();

    const resizeObserver = new ResizeObserver(handleSize);
    resizeObserver.observe(container);

    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      pointerX = e.clientX / Math.max(1, window.innerWidth) - 0.5;
      pointerY = e.clientY / Math.max(1, window.innerHeight) - 0.5;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let rafId = 0;
    let timeoutId = 0;
    let disposed = false;
    let lastNow = performance.now();
    let elapsed = 0;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (state === gl.UNSIGNALED) {
            timeoutId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            timeoutId = window.setTimeout(cb, 80);
          }
        };
        timeoutId = window.setTimeout(poll, 5);
      } else {
        timeoutId = window.setTimeout(cb, 80);
      }
    };

    const tick = () => {
      if (disposed) return;

      const now = performance.now();
      const dt = Math.min((now - lastNow) * 0.001, 0.05);
      lastNow = now;

      const timeScale = pausedRef.current ? 0 : reducedRef.current ? 0.2 : 1;
      elapsed += dt * timeScale;

      camera.position.x = THREE.MathUtils.damp(camera.position.x, pointerX * 1.85, 3.2, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, 2.2 - pointerY * 1.2, 3.2, dt);
      camera.lookAt(0, 0, 0);

      const targetIdx =
        ((activeIndexRef.current % builtScenes.length) + builtScenes.length) % builtScenes.length;

      let orbAlpha = 0;
      for (let i = 0; i < builtScenes.length; i++) {
        const s = builtScenes[i];
        const targetA = i === targetIdx ? 1 : 0;
        s.alpha = THREE.MathUtils.damp(s.alpha, targetA, 4.4, dt);
        s.group.visible = s.alpha > 0.01;
        if (!s.group.visible) continue;

        for (let mIdx = 0; mIdx < s.materials.length; mIdx++) {
          const m = s.materials[mIdx];
          const baseOp = typeof m.userData.baseOpacity === 'number' ? m.userData.baseOpacity : 1;
          m.opacity = s.alpha * baseOp;
        }
        s.group.scale.setScalar(0.88 + 0.12 * s.alpha);

        const pos = s.update(elapsed);
        if (pos && i === targetIdx) {
          _orbPos.copy(pos);
          orbAlpha = s.alpha;
        }
      }

      _tintColor.copy(builtScenes[targetIdx].color);
      const colorStep = 1 - Math.exp(-4.5 * dt);
      rimLight.color.lerp(_tintColor, colorStep);
      orbLight.color.lerp(_tintColor, colorStep);

      orb.visible = orbAlpha > 0.02;
      orbSpriteMat.opacity = orbAlpha;
      orb.position.copy(_orbPos);
      orbLight.position.copy(_orbPos);
      orbLight.intensity = 1.6 * orbAlpha;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timeoutId);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);

      scene.traverse((obj) => {
        const renderable = obj as THREE.Mesh | THREE.LineSegments | THREE.Sprite;
        if ('geometry' in renderable && renderable.geometry) {
          renderable.geometry.dispose();
        }
        if ('material' in renderable && renderable.material) {
          const mats = Array.isArray(renderable.material)
            ? renderable.material
            : [renderable.material];
          mats.forEach((m) => {
            const withMap = m as THREE.MeshPhysicalMaterial | THREE.SpriteMaterial;
            if (withMap.map) withMap.map.dispose();
            m.dispose();
          });
        }
      });

      glowTex.dispose();
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className={className} />;
}

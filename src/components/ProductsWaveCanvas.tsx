import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import * as THREE from 'three';

interface ProductsWaveCanvasProps {
  className?: string;
}

interface WaveLineEntry {
  geometry: THREE.BufferGeometry;
  positions: Float32Array;
  colors: Float32Array;
  z: number;
  depthFactor: number;
}

const NL = 70;
const NP = 260;
const FIELD_WIDTH = 30;
const FIELD_DEPTH = 15;

// Reusable scratch math objects allocated once outside the frame loop (zero per-frame GC)
const _plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const _raycaster = new THREE.Raycaster();
const _hit = new THREE.Vector3();
const _ndc = new THREE.Vector2(9, 9);
const _ripplePos = new THREE.Vector3(99, 0, 99);
const _tmpVec = new THREE.Vector3();
const _lookTarget = new THREE.Vector3(2.5, 0.2, 0);
const _purple = new THREE.Color(0x5a3b8c);
const _lavender = new THREE.Color(0xc9c2e3);
const _mixColor = new THREE.Color();

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};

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

export function ProductsWaveCanvas({ className = '' }: ProductsWaveCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();
  const reducedRef = useRef(Boolean(prefersReduced));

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
    renderer.toneMappingExposure = 1.05;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));

    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);

    const waveGroup = new THREE.Group();
    waveGroup.rotation.y = -0.32;
    scene.add(waveGroup);

    const lineMaterial = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const lines: WaveLineEntry[] = [];
    for (let l = 0; l < NL; l++) {
      const z = (l / (NL - 1) - 0.5) * FIELD_DEPTH;
      const positions = new Float32Array(NP * 3);
      const colors = new Float32Array(NP * 3);
      for (let p = 0; p < NP; p++) {
        positions[p * 3] = (p / (NP - 1) - 0.5) * FIELD_WIDTH;
        positions[p * 3 + 2] = z;
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      const lineObj = new THREE.Line(geometry, lineMaterial);
      lineObj.frustumCulled = false;
      waveGroup.add(lineObj);
      lines.push({
        geometry,
        positions,
        colors,
        z,
        depthFactor: 0.3 + 0.7 * (l / (NL - 1)),
      });
    }

    const handleSize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 600;
      const aspect = w / Math.max(1, h);
      renderer.setSize(w, h, false);
      camera.aspect = aspect;
      if (aspect > 1.1) {
        camera.position.set(0, 5.4, 14);
        _lookTarget.set(2.5, 0.2, 0);
      } else {
        camera.position.set(0, 6.5, 19);
        _lookTarget.set(0, 3.6, 0);
      }
      camera.lookAt(_lookTarget);
      camera.updateProjectionMatrix();
    };
    handleSize();

    const resizeObserver = new ResizeObserver(handleSize);
    resizeObserver.observe(container);

    _ndc.set(9, 9);
    _ripplePos.set(99, 0, 99);

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      _ndc.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
    };

    const onPointerLeave = () => {
      _ndc.set(9, 9);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let rafId = 0;
    let timeoutId = 0;
    let disposed = false;
    let lastNow = performance.now();
    let elapsed = 0;
    let introProgress = 0;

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

      elapsed += dt * (reducedRef.current ? 0.2 : 1);
      introProgress = Math.min(1, introProgress + dt / 2.6);
      const easeIntro = 1 - Math.pow(1 - introProgress, 3);
      lineMaterial.opacity = easeIntro * 0.72;

      camera.lookAt(_lookTarget);
      camera.updateMatrixWorld();
      waveGroup.updateMatrixWorld();

      _raycaster.setFromCamera(_ndc, camera);
      if (_raycaster.ray.intersectPlane(_plane, _hit)) {
        _tmpVec.copy(_hit);
        waveGroup.worldToLocal(_tmpVec);
        const rippleFollow = 1 - Math.exp(-7.2 * dt);
        _ripplePos.lerp(_tmpVec, rippleFollow);
      } else {
        const rippleDecay = 1 - Math.exp(-2.4 * dt);
        _ripplePos.lerp(_tmpVec.set(99, 0, 99), rippleDecay);
      }

      const sweepPulse = ((elapsed * 0.1) % 1.5) - 0.25;

      for (let l = 0; l < NL; l++) {
        const entry = lines[l];
        const z = entry.z;
        const pos = entry.positions;
        const col = entry.colors;

        for (let p = 0; p < NP; p++) {
          const u = p / (NP - 1);
          const x = (u - 0.5) * FIELD_WIDTH;
          const edgeMask = smoothstep(FIELD_WIDTH * 0.5, FIELD_WIDTH * 0.5 - 5, Math.abs(x));

          let y =
            (Math.sin(x * 0.42 + elapsed * 0.55 + z * 0.28) * 0.95 +
              Math.sin(x * 0.85 - elapsed * 0.4 + z * 0.62) * 0.42 +
              Math.sin(z * 0.5 + elapsed * 0.33) * 0.55) *
            edgeMask;

          const dx = x - _ripplePos.x;
          const dz = z - _ripplePos.z;
          const dist = Math.sqrt(dx * dx + dz * dz);
          y += Math.exp(-dist * dist * 0.07) * Math.sin(dist * 2.1 - elapsed * 4) * 0.55;
          y *= 0.25 + 0.75 * easeIntro;

          const j = p * 3;
          pos[j + 1] = y;

          _mixColor.copy(_purple).lerp(_lavender, u);
          const sweepGlow = Math.exp(-(u - sweepPulse) * (u - sweepPulse) * 55) * 0.55;
          const brightness =
            (0.12 + 0.88 * smoothstep(0.18, 0.78, u)) *
              entry.depthFactor *
              (0.55 + clamp(y * 0.3, -0.2, 0.6)) +
            sweepGlow * entry.depthFactor;

          col[j] = _mixColor.r * brightness;
          col[j + 1] = _mixColor.g * brightness;
          col[j + 2] = _mixColor.b * brightness;
        }

        (entry.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
        (entry.geometry.attributes.color as THREE.BufferAttribute).needsUpdate = true;
      }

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
      document.removeEventListener('pointerleave', onPointerLeave);

      for (let i = 0; i < lines.length; i++) {
        lines[i].geometry.dispose();
      }
      lineMaterial.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className={className} />;
}

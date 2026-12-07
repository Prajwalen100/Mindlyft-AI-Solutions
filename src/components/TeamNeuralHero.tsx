import { useEffect, useRef } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import * as THREE from 'three';

interface TeamNeuralHeroProps {
  onOpenCollab: (topic?: string) => void;
  onScrollToTeam: () => void;
}

const TAU = Math.PI * 2;

export function TeamNeuralHero({ onOpenCollab, onScrollToTeam }: TeamNeuralHeroProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const heroEl = heroRef.current;
    const container = mountRef.current;
    if (!heroEl || !container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
    scene.fog = new THREE.FogExp2(0x0e0b1d, 0.042);

    const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 100);
    camera.position.set(0, 0.35, 9.4);

    // Glowing radial particle sprite texture
    const spriteCanvas = document.createElement('canvas');
    spriteCanvas.width = 64;
    spriteCanvas.height = 64;
    const sCtx = spriteCanvas.getContext('2d');
    if (sCtx) {
      const grad = sCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, 'rgba(255,255,255,1)');
      grad.addColorStop(0.28, 'rgba(201,194,227,0.82)');
      grad.addColorStop(0.62, 'rgba(139,124,199,0.2)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 64, 64);
    }
    const discTex = new THREE.CanvasTexture(spriteCanvas);

    // Master Collective Intelligence Constellation Rig
    const rig = new THREE.Group();
    scene.add(rig);

    const colPurple = new THREE.Color().setHex(0x5a3b8c, THREE.LinearSRGBColorSpace);
    const colLavender = new THREE.Color().setHex(0x8b7cc7, THREE.LinearSRGBColorSpace);
    const colMist = new THREE.Color().setHex(0xc9c2e3, THREE.LinearSRGBColorSpace);

    // 1. Inner Leadership Geodesic Core (Wireframe Icosahedron + Glowing Core Sphere)
    const coreIcoGeo = new THREE.IcosahedronGeometry(1.05, 1);
    const coreIcoEdges = new THREE.EdgesGeometry(coreIcoGeo);
    const coreWireMat = new THREE.LineBasicMaterial({
      color: colLavender,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
    });
    const coreWire = new THREE.LineSegments(coreIcoEdges, coreWireMat);
    rig.add(coreWire);

    const innerSphereGeo = new THREE.SphereGeometry(0.42, 24, 24);
    const innerSphereMat = new THREE.MeshBasicMaterial({
      color: colPurple,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
    });
    const innerSphere = new THREE.Mesh(innerSphereGeo, innerSphereMat);
    rig.add(innerSphere);

    // 2. Fibonacci Collective Intelligence Sphere (3,400 nodes)
    const sphereCount = 3400;
    const spherePos = new Float32Array(sphereCount * 3);
    const sphereBase = new Float32Array(sphereCount * 3);
    const sphereCol = new Float32Array(sphereCount * 3);
    const tmpCol = new THREE.Color();

    for (let i = 0; i < sphereCount; i++) {
      const ix = i * 3;
      const phi = Math.acos(1 - (2 * (i + 0.5)) / sphereCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const layer = i % 5 === 0 ? 1.55 : i % 3 === 0 ? 2.15 : 2.55;
      const r = layer + (Math.random() - 0.5) * 0.14;
      const x = Math.sin(phi) * Math.cos(theta) * r;
      const y = Math.cos(phi) * r;
      const z = Math.sin(phi) * Math.sin(theta) * r;

      spherePos[ix] = sphereBase[ix] = x;
      spherePos[ix + 1] = sphereBase[ix + 1] = y;
      spherePos[ix + 2] = sphereBase[ix + 2] = z;

      if (i % 19 === 0) tmpCol.copy(colMist);
      else if (i % 3 === 0) tmpCol.copy(colLavender).lerp(colPurple, 0.4);
      else tmpCol.copy(colPurple).lerp(colLavender, (phi / Math.PI) * 0.65);

      sphereCol[ix] = tmpCol.r;
      sphereCol[ix + 1] = tmpCol.g;
      sphereCol[ix + 2] = tmpCol.b;
    }

    const sphereGeo = new THREE.BufferGeometry();
    const spherePosAttr = new THREE.BufferAttribute(spherePos, 3);
    spherePosAttr.setUsage(THREE.DynamicDrawUsage);
    sphereGeo.setAttribute('position', spherePosAttr);
    sphereGeo.setAttribute('color', new THREE.BufferAttribute(sphereCol, 3));

    const sphereMat = new THREE.PointsMaterial({
      map: discTex,
      size: 0.088,
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const spherePoints = new THREE.Points(sphereGeo, sphereMat);
    rig.add(spherePoints);

    // 3. Collaborative Engineering Hub Nodes + Neural Pathways + Live Signal Pulses
    const hubCoords: THREE.Vector3[] = [
      new THREE.Vector3(0, 0, 0), // Director / Strategy Center
      new THREE.Vector3(2.35, 1.15, 0.9), // Applied AI
      new THREE.Vector3(-2.35, 0.95, 1.05), // Robotics & Mechatronics
      new THREE.Vector3(1.9, -1.35, -1.2), // Full-Stack & Cloud
      new THREE.Vector3(-1.85, -1.25, -1.1), // Aerial & Computer Vision
      new THREE.Vector3(0.25, 2.4, -0.75), // Rapid R&D Prototyping
      new THREE.Vector3(-0.3, -2.35, 0.65), // Enterprise Delivery
    ];

    const hubNodeGeo = new THREE.SphereGeometry(0.11, 16, 16);
    const hubHaloGeo = new THREE.TorusGeometry(0.24, 0.012, 8, 40);
    const hubNodeMat = new THREE.MeshBasicMaterial({
      color: colMist,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
    });
    const hubHaloMat = new THREE.MeshBasicMaterial({
      color: colLavender,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
    });

    const hubHalos: THREE.Mesh[] = [];
    hubCoords.slice(1).forEach((pos) => {
      const node = new THREE.Mesh(hubNodeGeo, hubNodeMat);
      node.position.copy(pos);
      rig.add(node);

      const halo = new THREE.Mesh(hubHaloGeo, hubHaloMat);
      halo.position.copy(pos);
      halo.lookAt(0, 0, 0);
      rig.add(halo);
      hubHalos.push(halo);
    });

    // Curved 3D Bezier neural pathways between hubs
    const curves: THREE.QuadraticBezierCurve3[] = [];
    const arcVertices: THREE.Vector3[] = [];
    const pairs: Array<[number, number]> = [
      [0, 1],
      [0, 2],
      [0, 3],
      [0, 4],
      [0, 5],
      [0, 6],
      [1, 5],
      [2, 5],
      [1, 3],
      [2, 4],
      [3, 6],
      [4, 6],
    ];

    pairs.forEach(([aIdx, bIdx], idx) => {
      const a = hubCoords[aIdx];
      const b = hubCoords[bIdx];
      const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
      const lift = idx % 2 === 0 ? 0.55 : -0.55;
      mid.add(new THREE.Vector3(lift * 0.45, 0.45, -lift * 0.35));

      const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
      curves.push(curve);
      const sampled = curve.getPoints(32);
      for (let s = 0; s < sampled.length - 1; s++) {
        arcVertices.push(sampled[s], sampled[s + 1]);
      }
    });

    const arcGeo = new THREE.BufferGeometry().setFromPoints(arcVertices);
    const arcMat = new THREE.LineBasicMaterial({
      color: colPurple,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
    });
    const arcLines = new THREE.LineSegments(arcGeo, arcMat);
    rig.add(arcLines);

    // Traveling neural pulse packets along curves
    const packetCount = curves.length * 2;
    const packetPos = new Float32Array(packetCount * 3);
    const packetGeo = new THREE.BufferGeometry();
    const packetPosAttr = new THREE.BufferAttribute(packetPos, 3);
    packetPosAttr.setUsage(THREE.DynamicDrawUsage);
    packetGeo.setAttribute('position', packetPosAttr);
    const packetMat = new THREE.PointsMaterial({
      map: discTex,
      size: 0.24,
      color: colMist,
      transparent: true,
      opacity: 0.98,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const packetPoints = new THREE.Points(packetGeo, packetMat);
    rig.add(packetPoints);

    // 4. Twin Inclined Orbital Synergy Rings
    const orbitGeo1 = new THREE.TorusGeometry(3.25, 0.012, 10, 128);
    const orbitMat1 = new THREE.MeshBasicMaterial({
      color: colPurple,
      transparent: true,
      opacity: 0.38,
      blending: THREE.AdditiveBlending,
    });
    const orbit1 = new THREE.Mesh(orbitGeo1, orbitMat1);
    orbit1.rotation.set(1.12, 0.35, 0.2);
    rig.add(orbit1);

    const orbitGeo2 = new THREE.TorusGeometry(3.55, 0.01, 10, 128);
    const orbitMat2 = new THREE.MeshBasicMaterial({
      color: colLavender,
      transparent: true,
      opacity: 0.3,
      blending: THREE.AdditiveBlending,
    });
    const orbit2 = new THREE.Mesh(orbitGeo2, orbitMat2);
    orbit2.rotation.set(-0.92, -0.4, 0.55);
    rig.add(orbit2);

    // 5. Perspective Depth Floor Grid
    const floorGrid = new THREE.GridHelper(32, 34, 0x5a3b8c, 0x2a1e4d);
    floorGrid.position.set(0, -3.25, 0);
    const gridMats = Array.isArray(floorGrid.material) ? floorGrid.material : [floorGrid.material];
    gridMats.forEach((m) => {
      m.transparent = true;
      m.opacity = 0.22;
    });
    scene.add(floorGrid);

    let pointerX = 0;
    let pointerY = 0;
    let smoothX = 0;
    let smoothY = 0;
    let lastW = 0;
    let lastH = 0;
    let disposed = false;
    let frameId = 0;
    let elapsed = 0;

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
      rig.position.set(wide ? 2.35 : 0, wide ? 0.1 : 1.05, 0);
      rig.scale.setScalar(wide ? Math.min(1.0, camera.aspect * 0.54) : 0.65);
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
    const tmpPt = new THREE.Vector3();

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

        // Subtle organic breathing & ripple wave across constellation particles
        if (!prefersReduced) {
          for (let i = 0; i < sphereCount; i++) {
            const ix = i * 3;
            const bx = sphereBase[ix];
            const by = sphereBase[ix + 1];
            const bz = sphereBase[ix + 2];
            const wave = 1 + Math.sin(elapsed * 1.4 + by * 1.6 + bx * 1.1) * 0.025;
            spherePos[ix] = bx * wave;
            spherePos[ix + 1] = by * wave;
            spherePos[ix + 2] = bz * wave;
          }
          spherePosAttr.needsUpdate = true;
        }

        // Move high-speed data packets along neural arcs
        for (let c = 0; c < curves.length; c++) {
          const t1 = (elapsed * 0.42 + c * 0.13) % 1;
          const t2 = 1 - ((elapsed * 0.35 + c * 0.21) % 1);
          curves[c].getPoint(t1, tmpPt);
          const ix1 = c * 6;
          packetPos[ix1] = tmpPt.x;
          packetPos[ix1 + 1] = tmpPt.y;
          packetPos[ix1 + 2] = tmpPt.z;

          curves[c].getPoint(t2, tmpPt);
          const ix2 = ix1 + 3;
          packetPos[ix2] = tmpPt.x;
          packetPos[ix2 + 1] = tmpPt.y;
          packetPos[ix2 + 2] = tmpPt.z;
        }
        packetPosAttr.needsUpdate = true;

        rig.rotation.y = elapsed * 0.18 + smoothX * 0.45;
        rig.rotation.x = 0.06 - smoothY * 0.24;

        coreWire.rotation.y = -elapsed * 0.38;
        coreWire.rotation.x = elapsed * 0.24;
        const corePulse = 1 + Math.sin(elapsed * 2.2) * 0.08;
        innerSphere.scale.setScalar(corePulse);

        orbit1.rotation.z = elapsed * 0.28;
        orbit2.rotation.z = -elapsed * 0.22;
        hubHalos.forEach((h, idx) => {
          h.rotation.z = elapsed * (idx % 2 === 0 ? 0.9 : -0.9);
        });

        camera.position.set(smoothX * 0.7, 0.45 - smoothY * 0.4, 9.4);
        camera.lookAt(rig.position.x * 0.32, rig.position.y * 0.32 - 0.1, 0);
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
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateSize);
      window.removeEventListener('pointermove', onPointerMove);

      coreIcoGeo.dispose();
      coreIcoEdges.dispose();
      coreWireMat.dispose();
      innerSphereGeo.dispose();
      innerSphereMat.dispose();
      sphereGeo.dispose();
      sphereMat.dispose();
      hubNodeGeo.dispose();
      hubNodeMat.dispose();
      hubHaloGeo.dispose();
      hubHaloMat.dispose();
      arcGeo.dispose();
      arcMat.dispose();
      packetGeo.dispose();
      packetMat.dispose();
      orbitGeo1.dispose();
      orbitMat1.dispose();
      orbitGeo2.dispose();
      orbitMat2.dispose();
      discTex.dispose();
      renderer.dispose();
      if (canvasEl.parentNode === container) {
        container.removeChild(canvasEl);
      }
    };
  }, []);

  return (
    <section
      ref={heroRef}
      aria-label="Leadership and Engineering Constellation"
      className="relative w-full min-h-[660px] h-[100dvh] bg-[#0E0B1D] text-white overflow-hidden border-b border-white/10"
      style={{
        background:
          'radial-gradient(64% 58% at 72% 48%, rgba(90, 59, 140, 0.28), transparent 72%), radial-gradient(48% 44% at 18% 82%, rgba(139, 124, 199, 0.22), transparent 72%), #0E0B1D',
      }}
    >
      {/* Interactive 3D Neural Constellation Canvas */}
      <div ref={mountRef} aria-hidden="true" className="absolute inset-0 w-full h-full z-0" />

      <div aria-hidden="true" className="team-starfield pointer-events-none absolute inset-0 z-[1]" />
      <div aria-hidden="true" className="team-ambient-glow pointer-events-none absolute -inset-[12%] z-[1]" />
      <div
        aria-hidden="true"
        className="team-orbit-lines pointer-events-none absolute inset-[12%] z-[1]"
      />
      {/* Readability Gradient Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2]"
        style={{
          background:
            'linear-gradient(to right, rgba(14, 11, 29, 0.92) 0%, rgba(14, 11, 29, 0.72) 42%, rgba(14, 11, 29, 0.14) 76%, transparent 100%), linear-gradient(to top, rgba(14, 11, 29, 0.9) 0%, transparent 32%)',
        }}
      />

      <div
        aria-hidden="true"
        className="team-horizon-glow pointer-events-none absolute z-[3]"
      />
      <div
        aria-hidden="true"
        className="team-floor-grid pointer-events-none absolute inset-x-[-20%] top-[58%] z-[3]"
      />

      {/* Editorial Foreground */}
      <div className="relative z-10 max-w-7xl mx-auto h-full px-5 sm:px-8 pt-24 pb-12 flex flex-col items-center justify-end lg:justify-center text-center">
        <div className="max-w-2xl mx-auto">
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl leading-[1.06] tracking-tight text-white text-balance mb-4">
            Minds Engineering{' '}
            <span className="bg-gradient-to-r from-[#8B7CC7] via-[#C9C2E3] to-[#5A3B8C] bg-clip-text text-transparent">
              Intelligent Systems
            </span>
          </h1>

          <p className="max-w-lg mx-auto text-sm sm:text-base text-[#C9C2E3] leading-relaxed mb-5">
            Meet the people turning AI, robotics, and software into practical solutions.
          </p>

          <div className="flex flex-wrap justify-center gap-3.5">
            <button
              type="button"
              onClick={onScrollToTeam}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-xs font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] hover:brightness-110 shadow-[0_0_28px_-4px_rgba(139,124,199,0.58)] transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Meet Leadership &amp; Team</span>
              <ArrowDown className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onOpenCollab('Team & Careers Inquiry')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-xs font-semibold text-white border border-white/20 bg-white/[0.06] hover:bg-white/12 transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Connect With Our Team</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

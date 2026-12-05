import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const _targetVec = new THREE.Vector3();
const _brainNdc = new THREE.Vector3();
const _mouseTarget = new THREE.Vector2(0, 0);
const _dummyObj = new THREE.Object3D();
const _tmpColor = new THREE.Color();

interface HeroNeuralCanvasProps {
  variant?: 'hero' | 'cta' | 'rd';
  className?: string;
}

function seededRand(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

export function HeroNeuralCanvas({ variant = 'hero', className = '' }: HeroNeuralCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isSoftwareGl = (() => {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param) || '');
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050510, 0.032);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, variant === 'hero' ? 0.55 : 0.2, variant === 'cta' ? 14 : 11.5);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    container.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    const hemiLight = new THREE.HemisphereLight(0x447fe7, 0x08051a, 1.3);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.8);
    keyLight.position.set(4, 9, 8);
    scene.add(keyLight);

    const purpleLight = new THREE.PointLight(0x5f37d7, 34, 24, 1.5);
    purpleLight.position.set(0, 0.8, 2.5);
    scene.add(purpleLight);

    const blueLight = new THREE.PointLight(0x447fe7, 26, 22, 1.5);
    blueLight.position.set(2.5, -1.5, 4);
    scene.add(blueLight);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const purple = new THREE.Color(0x5f37d7);
    const blue = new THREE.Color(0x447fe7);
    const white = new THREE.Color(0xffffff);

    // =========================================================================
    // 1. 3D ANATOMICAL HOLOGRAPHIC BRAIN + GLOWING PEDESTAL + DATA BEAMS
    // =========================================================================
    const assemblyGroup = new THREE.Group();
    if (variant === 'hero') {
      // Positioned cleanly beside the left copy column on desktop and inside the lower showcase on mobile
      const isDesktop = container.clientWidth >= 1024;
      assemblyGroup.position.set(isDesktop ? 2.82 : 0, isDesktop ? 0.25 : -1.25, 0);
      assemblyGroup.scale.setScalar(isDesktop ? 1.0 : 0.78);
    } else if (variant === 'rd') {
      assemblyGroup.position.set(3.2, 0.1, -0.5);
      assemblyGroup.scale.setScalar(0.95);
    } else {
      assemblyGroup.position.set(0, -0.2, -2.5);
      assemblyGroup.scale.setScalar(0.85);
    }
    rootGroup.add(assemblyGroup);

    const brainGroup = new THREE.Group();
    brainGroup.position.set(0, 0.78, 0);
    // Slight three-quarter profile so frontal, parietal & cerebellum contours read clearly
    brainGroup.rotation.y = -0.55;
    assemblyGroup.add(brainGroup);

    // Build 340 dual-hemisphere folded cortical + cerebellum synaptic nodes
    const cortexCount = 310;
    const cerebellumCount = 50;
    const totalBrainNodes = cortexCount + cerebellumCount;
    const brainNodeCoords = new Float32Array(totalBrainNodes * 3);
    const brainNodeColors = new Float32Array(totalBrainNodes * 3);

    for (let i = 0; i < totalBrainNodes; i++) {
      const r1 = seededRand(i * 3 + 11);
      const r2 = seededRand(i * 3 + 23);
      const r3 = seededRand(i * 3 + 37);

      let px = 0;
      let py = 0;
      let pz = 0;

      if (i < cortexCount) {
        // Spherical Fibonacci-like distribution with cortical lobe sculpting
        const u = r1 * 2 - 1;
        const theta = r2 * Math.PI * 2;
        const s = Math.sqrt(Math.max(0, 1 - u * u));
        const nx = s * Math.cos(theta);
        const ny = u;
        const nz = s * Math.sin(theta);

        // Two distinct hemispheres with a longitudinal fissure
        const side = nx >= 0 ? 1 : -1;
        const shellScale = 0.74 + r3 * 0.28;

        // Cortical gyri folding perturbation
        const fold =
          Math.sin(nx * 6.4 + nz * 4.2) * Math.cos(ny * 5.8 - nz * 3.1) * 0.13 +
          Math.sin(nz * 8.5 + ny * 4.5) * 0.06;

        // Taper frontal lobe (+Z) slightly and flatten inferior base (-Y)
        const zTaper = nz > 0 ? 1 - nz * 0.14 : 1 + nz * 0.04;
        const yFloor = ny < -0.35 ? -0.35 + (ny + 0.35) * 0.45 : ny;

        px = side * (0.1 + Math.abs(nx) * 1.18 * zTaper) * shellScale + nx * fold;
        py = (yFloor * 1.16 + 0.15) * shellScale + ny * fold;
        pz = nz * 1.58 * shellScale + nz * fold;
      } else {
        // Cerebellum tucked at posterior-inferior base (-Z, -Y)
        const u = r1 * 2 - 1;
        const theta = r2 * Math.PI * 2;
        const s = Math.sqrt(Math.max(0, 1 - u * u));
        const r = 0.55 + r3 * 0.25;
        px = s * Math.cos(theta) * 0.85 * r;
        py = -0.68 + u * 0.42 * r;
        pz = -0.95 + s * Math.sin(theta) * 0.52 * r;
      }

      brainNodeCoords[i * 3] = px;
      brainNodeCoords[i * 3 + 1] = py;
      brainNodeCoords[i * 3 + 2] = pz;

      const mix = seededRand(i + 901);
      if (mix < 0.52) {
        _tmpColor.copy(purple).lerp(white, 0.22);
      } else if (mix < 0.88) {
        _tmpColor.copy(blue).lerp(white, 0.28);
      } else {
        _tmpColor.copy(white);
      }
      brainNodeColors[i * 3] = _tmpColor.r;
      brainNodeColors[i * 3 + 1] = _tmpColor.g;
      brainNodeColors[i * 3 + 2] = _tmpColor.b;
    }

    const brainNodesGeo = new THREE.BufferGeometry();
    brainNodesGeo.setAttribute('position', new THREE.BufferAttribute(brainNodeCoords, 3));
    brainNodesGeo.setAttribute('color', new THREE.BufferAttribute(brainNodeColors, 3));
    const brainNodesMat = new THREE.PointsMaterial({
      size: 0.085,
      vertexColors: true,
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const brainNodes = new THREE.Points(brainNodesGeo, brainNodesMat);
    brainGroup.add(brainNodes);

    // Synaptic mesh edges linking neighboring cortical nodes
    const synPositions: number[] = [];
    const synColors: number[] = [];
    const maxSynDistSq = 0.52 * 0.52;

    for (let i = 0; i < totalBrainNodes; i++) {
      const ix = brainNodeCoords[i * 3];
      const iy = brainNodeCoords[i * 3 + 1];
      const iz = brainNodeCoords[i * 3 + 2];
      let connections = 0;

      for (let j = i + 1; j < totalBrainNodes; j++) {
        if (connections >= 5) break;
        const jx = brainNodeCoords[j * 3];
        const jy = brainNodeCoords[j * 3 + 1];
        const jz = brainNodeCoords[j * 3 + 2];

        const dx = ix - jx;
        const dy = iy - jy;
        const dz = iz - jz;
        const distSq = dx * dx + dy * dy + dz * dz;

        if (distSq < maxSynDistSq) {
          connections++;
          synPositions.push(ix, iy, iz, jx, jy, jz);
          const alpha = 1 - Math.sqrt(distSq) / 0.52;
          _tmpColor.copy(purple).lerp(blue, seededRand(i + j));
          if (alpha > 0.65) _tmpColor.lerp(white, 0.3);
          synColors.push(_tmpColor.r, _tmpColor.g, _tmpColor.b, _tmpColor.r, _tmpColor.g, _tmpColor.b);
        }
      }
    }

    const synGeo = new THREE.BufferGeometry();
    synGeo.setAttribute('position', new THREE.Float32BufferAttribute(synPositions, 3));
    synGeo.setAttribute('color', new THREE.Float32BufferAttribute(synColors, 3));
    const synMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const synLines = new THREE.LineSegments(synGeo, synMat);
    brainGroup.add(synLines);

    // Inner volumetric neural energy core inside the brain
    const brainCoreGeo = new THREE.SphereGeometry(0.92, 24, 24);
    const brainCoreMat = new THREE.MeshBasicMaterial({
      color: 0x5f37d7,
      transparent: true,
      opacity: 0.24,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const brainCoreMesh = new THREE.Mesh(brainCoreGeo, brainCoreMat);
    brainCoreMesh.scale.set(1.05, 0.92, 1.32);
    brainGroup.add(brainCoreMesh);

    // Subtle outer holographic dome halo framing the neural brain
    const domeGeo = new THREE.SphereGeometry(2.35, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.58);
    const domeMat = new THREE.MeshBasicMaterial({
      color: 0x447fe7,
      wireframe: true,
      transparent: true,
      opacity: 0.08,
      depthWrite: false,
    });
    const domeMesh = new THREE.Mesh(domeGeo, domeMat);
    domeMesh.position.set(0, -0.35, 0);
    assemblyGroup.add(domeMesh);

    // =========================================================================
    // 2. GLOWING CONCENTRIC HOLOGRAPHIC PEDESTAL
    // =========================================================================
    const pedestalGroup = new THREE.Group();
    pedestalGroup.position.set(0, -1.85, 0);
    assemblyGroup.add(pedestalGroup);

    const baseGeo = new THREE.CylinderGeometry(2.15, 2.38, 0.22, 64);
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x10132b,
      metalness: 0.85,
      roughness: 0.28,
      envMapIntensity: 1.4,
    });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.y = -0.14;

    const topTierGeo = new THREE.CylinderGeometry(1.72, 1.88, 0.16, 64);
    const topTierMat = new THREE.MeshStandardMaterial({
      color: 0x161b3d,
      metalness: 0.82,
      roughness: 0.24,
      envMapIntensity: 1.5,
    });
    const topTierMesh = new THREE.Mesh(topTierGeo, topTierMat);
    topTierMesh.position.y = 0.04;

    const rimGlowGeo = new THREE.TorusGeometry(2.16, 0.036, 16, 96);
    const rimGlowMat = new THREE.MeshBasicMaterial({
      color: 0x5f37d7,
      transparent: true,
      opacity: 0.95,
    });
    const rimGlowMesh = new THREE.Mesh(rimGlowGeo, rimGlowMat);
    rimGlowMesh.rotation.x = Math.PI / 2;
    rimGlowMesh.position.y = -0.04;

    const upperRimGeo = new THREE.TorusGeometry(1.72, 0.025, 14, 96);
    const upperRimMat = new THREE.MeshBasicMaterial({
      color: 0x447fe7,
      transparent: true,
      opacity: 0.9,
    });
    const upperRimMesh = new THREE.Mesh(upperRimGeo, upperRimMat);
    upperRimMesh.rotation.x = Math.PI / 2;
    upperRimMesh.position.y = 0.12;

    const holoRing1Geo = new THREE.TorusGeometry(1.32, 0.014, 12, 72);
    const holoRing1Mat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.55,
    });
    const holoRing1Mesh = new THREE.Mesh(holoRing1Geo, holoRing1Mat);
    holoRing1Mesh.rotation.x = Math.PI / 2;
    holoRing1Mesh.position.y = 0.135;

    const coreDiscGeo = new THREE.CircleGeometry(0.9, 48);
    const coreDiscMat = new THREE.MeshBasicMaterial({
      color: 0x5f37d7,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
    });
    const coreDiscMesh = new THREE.Mesh(coreDiscGeo, coreDiscMat);
    coreDiscMesh.rotation.x = -Math.PI / 2;
    coreDiscMesh.position.y = 0.13;

    pedestalGroup.add(
      baseMesh,
      topTierMesh,
      rimGlowMesh,
      upperRimMesh,
      holoRing1Mesh,
      coreDiscMesh
    );

    // =========================================================================
    // 3. VERTICAL LUMINOUS DATA BEAMS & ASCENDING INSTANCED SPARKS
    // =========================================================================
    const beamCount = 28;
    const beamPos = new Float32Array(beamCount * 6);
    const beamCol = new Float32Array(beamCount * 6);
    const beamSpecs: Array<{ x: number; z: number; bottomY: number; topY: number; speed: number; offset: number }> = [];

    for (let i = 0; i < beamCount; i++) {
      const r = 0.25 + seededRand(i + 400) * 1.15;
      const theta = seededRand(i + 500) * Math.PI * 2;
      const bx = Math.cos(theta) * r;
      const bz = Math.sin(theta) * r;
      const bottomY = -1.72;
      const topY = 0.05 + seededRand(i + 600) * 0.55;

      beamSpecs.push({
        x: bx,
        z: bz,
        bottomY,
        topY,
        speed: 0.35 + seededRand(i + 700) * 0.5,
        offset: seededRand(i + 800),
      });

      beamPos[i * 6] = bx;
      beamPos[i * 6 + 1] = bottomY;
      beamPos[i * 6 + 2] = bz;
      beamPos[i * 6 + 3] = bx;
      beamPos[i * 6 + 4] = topY;
      beamPos[i * 6 + 5] = bz;

      // Bottom luminous purple -> top bright blue/white
      beamCol[i * 6] = 0.37;
      beamCol[i * 6 + 1] = 0.22;
      beamCol[i * 6 + 2] = 0.85;
      beamCol[i * 6 + 3] = 0.45;
      beamCol[i * 6 + 4] = 0.65;
      beamCol[i * 6 + 5] = 0.98;
    }

    const beamsGeo = new THREE.BufferGeometry();
    beamsGeo.setAttribute('position', new THREE.BufferAttribute(beamPos, 3));
    beamsGeo.setAttribute('color', new THREE.BufferAttribute(beamCol, 3));
    const beamsMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.46,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const beamsMesh = new THREE.LineSegments(beamsGeo, beamsMat);
    assemblyGroup.add(beamsMesh);

    const pulseGeo = new THREE.SphereGeometry(0.038, 8, 8);
    const pulseMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
    });
    const pulseInstanced = new THREE.InstancedMesh(pulseGeo, pulseMat, beamCount);
    pulseInstanced.frustumCulled = false;
    for (let i = 0; i < beamCount; i++) {
      pulseInstanced.setColorAt(i, i % 2 === 0 ? white : blue);
    }
    if (pulseInstanced.instanceColor) pulseInstanced.instanceColor.needsUpdate = true;
    assemblyGroup.add(pulseInstanced);

    // =========================================================================
    // 4. BACKGROUND STARLIGHT PARTICLES
    // =========================================================================
    const dustCount = variant === 'cta' ? 90 : 170;
    const dustPos = new Float32Array(dustCount * 3);
    const dustCol = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (seededRand(i + 1200) - 0.5) * 24;
      dustPos[i * 3 + 1] = (seededRand(i + 1300) - 0.5) * 14;
      dustPos[i * 3 + 2] = -7 + seededRand(i + 1400) * 10;

      const mix = seededRand(i + 1500);
      _tmpColor.copy(mix < 0.45 ? purple : mix < 0.85 ? blue : white);
      dustCol[i * 3] = _tmpColor.r;
      dustCol[i * 3 + 1] = _tmpColor.g;
      dustCol[i * 3 + 2] = _tmpColor.b;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    dustGeo.setAttribute('color', new THREE.BufferAttribute(dustCol, 3));
    const dustMat = new THREE.PointsMaterial({
      size: 0.06,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    rootGroup.add(dustPoints);

    const updatePulses = (elapsed: number) => {
      for (let i = 0; i < beamCount; i++) {
        const b = beamSpecs[i];
        const t = (elapsed * b.speed + b.offset) % 1;
        const py = THREE.MathUtils.lerp(b.bottomY, b.topY, t);
        _dummyObj.position.set(b.x, py, b.z);
        const s = Math.sin(t * Math.PI) * 1.15 + 0.25;
        _dummyObj.scale.setScalar(s);
        _dummyObj.updateMatrix();
        pulseInstanced.setMatrixAt(i, _dummyObj.matrix);
      }
      pulseInstanced.instanceMatrix.needsUpdate = true;
    };

    updatePulses(0);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let pointerInside = false;
    let isVisible = true;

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
      const inBounds =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      pointerInside = inBounds;
      _mouseTarget.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      _mouseTarget.y = -((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };

    const onPointerLeaveWindow = () => {
      pointerInside = false;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeaveWindow);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (variant === 'hero') {
        const isDesktop = w >= 1024;
        assemblyGroup.position.set(isDesktop ? 2.82 : 0, isDesktop ? 0.25 : -1.25, 0);
        assemblyGroup.scale.setScalar(isDesktop ? 1.0 : 0.78);
      }
    };
    window.addEventListener('resize', onResize);

    let frameId = 0;
    let disposed = false;
    let hoverOut = 0;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      if (isVisible || elapsed < 0.2) {
        if (!prefersReducedMotion) {
          // Compute pointer proximity to the projected 3D brain center so hovering zooms out smoothly
          brainGroup.updateWorldMatrix(true, false);
          brainGroup.getWorldPosition(_brainNdc);
          _brainNdc.project(camera);
          let targetHoverOut = 0;
          if (pointerInside) {
            const distToBrain = Math.hypot(_mouseTarget.x - _brainNdc.x, _mouseTarget.y - _brainNdc.y);
            const rawHover = THREE.MathUtils.clamp(1 - distToBrain / 0.68, 0, 1);
            targetHoverOut = rawHover * rawHover * (3 - 2 * rawHover);
          }
          hoverOut = THREE.MathUtils.damp(hoverOut, targetHoverOut, 4.2, dt);

          // Brain floats gently, turns smoothly, and zooms out when hovered
          brainGroup.position.y = 0.78 + Math.sin(elapsed * 1.25) * 0.12;
          brainGroup.rotation.y = -0.55 + elapsed * 0.16 + (pointerInside ? _mouseTarget.x * 0.18 : 0);
          brainGroup.rotation.x = pointerInside ? _mouseTarget.y * 0.1 : 0;
          brainGroup.scale.setScalar(1 - hoverOut * 0.24);

          const pulseScale = 1 + Math.sin(elapsed * 2.2) * 0.07;
          brainCoreMesh.scale.set(1.05 * pulseScale, 0.92 * pulseScale, 1.32 * pulseScale);

          domeMesh.rotation.y -= dt * 0.08;
          dustPoints.rotation.y = elapsed * 0.025;

          updatePulses(elapsed);

          // Smooth camera parallax + zoom-out pullback on brain hover
          const scrollRatio = Math.min(window.scrollY / 900, 1);
          const baseZ = variant === 'cta' ? 14 : 11.5;
          _targetVec.set(
            pointerInside ? _mouseTarget.x * 0.25 : 0,
            (variant === 'hero' ? 0.55 : 0.2) + (pointerInside ? _mouseTarget.y * 0.22 : 0) - scrollRatio * 0.35,
            baseZ + hoverOut * 2.1 + scrollRatio * 0.6
          );
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetVec.x, 3.2, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetVec.y, 3.2, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetVec.z, 3.8, dt);
          camera.lookAt(0, 0, 0);
        }

        renderer.render(scene, camera);
      }

      if (prefersReducedMotion) return;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      observer.disconnect();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeaveWindow);
      window.removeEventListener('resize', onResize);

      brainNodesGeo.dispose();
      brainNodesMat.dispose();
      synGeo.dispose();
      synMat.dispose();
      brainCoreGeo.dispose();
      brainCoreMat.dispose();
      domeGeo.dispose();
      domeMat.dispose();
      baseGeo.dispose();
      baseMat.dispose();
      topTierGeo.dispose();
      topTierMat.dispose();
      rimGlowGeo.dispose();
      rimGlowMat.dispose();
      upperRimGeo.dispose();
      upperRimMat.dispose();
      holoRing1Geo.dispose();
      holoRing1Mat.dispose();
      coreDiscGeo.dispose();
      coreDiscMat.dispose();
      beamsGeo.dispose();
      beamsMat.dispose();
      pulseGeo.dispose();
      pulseMat.dispose();
      pulseInstanced.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      envRT.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [variant]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
}

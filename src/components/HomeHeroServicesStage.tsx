import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { HomeAboutSection } from './HomeAboutSection';
import { HomeParticleHero } from './HomeParticleHero';
import {
  buildShapePointCloud,
  HomeServicesMorphDeck,
  SERVICE_DECK,
} from './HomeServicesMorphDeck';

interface HomeHeroServicesStageProps {
  onNavigate: (path: string) => void;
  onOpenCollab: (topic?: string) => void;
}

export function HomeHeroServicesStage({
  onNavigate,
  onOpenCollab,
}: HomeHeroServicesStageProps) {
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const serviceSlotRef = useRef<HTMLDivElement | null>(null);
  const aboutCardRef = useRef<HTMLDivElement | null>(null);
  const shapeIndexRef = useRef<number>(0);

  useEffect(() => {
    shapeIndexRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    const wrapperEl = wrapperRef.current;
    const container = canvasHostRef.current;
    if (!wrapperEl || !container) return;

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

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const dpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x0e0b1d, 0);

    const canvasEl = renderer.domElement;
    canvasEl.style.position = 'absolute';
    canvasEl.style.inset = '0';
    canvasEl.style.width = '100%';
    canvasEl.style.height = '100%';
    canvasEl.style.display = 'block';
    container.appendChild(canvasEl);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0, 10.8);

    const COUNT = isSoftwareGl ? 4800 : 13500;
    const spherePositions = new Float32Array(COUNT * 3);
    const seeds = new Float32Array(COUNT * 4);
    const radiusBase = 3.05;

    for (let i = 0; i < COUNT; i++) {
      const isOuterDust = i > COUNT * 0.88;
      const u = Math.random();
      const v = Math.random();
      const theta = u * Math.PI * 2;
      const phi = Math.acos(2 * v - 1);

      const shellJitter = isOuterDust
        ? radiusBase + 0.22 + Math.random() * 0.72
        : radiusBase + (Math.random() - 0.5) * 0.38;

      const sinPhi = Math.sin(phi);
      spherePositions[i * 3] = shellJitter * sinPhi * Math.cos(theta);
      spherePositions[i * 3 + 1] = shellJitter * Math.cos(phi);
      spherePositions[i * 3 + 2] = shellJitter * sinPhi * Math.sin(theta);

      seeds[i * 4] = Math.random();
      seeds[i * 4 + 1] = Math.random();
      seeds[i * 4 + 2] = isOuterDust ? 0.45 : 0.9 + Math.random() * 0.7;
      seeds[i * 4 + 3] = Math.random();
    }

    const precomputedShapes = SERVICE_DECK.map((s) => buildShapePointCloud(s.shape, COUNT));
    const currentServicePositions = new Float32Array(precomputedShapes[0]);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(spherePositions, 3));
    const serviceAttr = new THREE.BufferAttribute(currentServicePositions, 3).setUsage(
      THREE.DynamicDrawUsage
    );
    geo.setAttribute('aService', serviceAttr);
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 4));

    const uniforms = {
      uTime: { value: 0 },
      uAssemble: { value: still ? 1 : 0 },
      uMorph: { value: 0 },
      uAboutHighlight: { value: 0 },
      uPx: { value: dpr },
      uPointer: { value: new THREE.Vector3(99, 99, 0) },
      uPush: { value: 0 },
      uColLight: { value: new THREE.Color('#FFFFFF') },
      uColLilac: { value: new THREE.Color('#C9C2E3') },
      uColLavender: { value: new THREE.Color('#8B7CC7') },
      uColAmethyst: { value: new THREE.Color('#5A3B8C') },
    };

    const mat = new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute vec3 aService;
        attribute vec4 aSeed;
        uniform float uTime, uAssemble, uMorph, uAboutHighlight, uPx, uPush;
        uniform vec3 uPointer, uColLight, uColLilac, uColLavender, uColAmethyst;
        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          // 1. Hero sphere base + initial stardust coalesce
          vec3 pSphere = position;
          float ease = 1.0 - pow(1.0 - clamp(uAssemble, 0.0, 1.0), 3.0);
          float scatter = (1.0 - ease) * (1.2 + aSeed.w * 2.2);
          float swirlAng = (1.0 - ease) * (1.5 + aSeed.x * 3.0);
          float cs = cos(swirlAng), sn = sin(swirlAng);
          pSphere.xz = mat2(cs, -sn, sn, cs) * pSphere.xz;
          pSphere += normalize(pSphere + vec3(0.001)) * scatter;

          float n = sin(pSphere.x * 1.4 + uTime * 0.7 + aSeed.x * 6.28)
                  * cos(pSphere.y * 1.3 - uTime * 0.6 + aSeed.y * 6.28);
          pSphere += normalize(pSphere) * n * 0.13;

          // Subtle halo bloom when the first sphere centers behind the About MindLyft AI card
          float ah = clamp(uAboutHighlight, 0.0, 1.0);
          float ahEase = ah * ah * (3.0 - 2.0 * ah);
          pSphere *= mix(1.0, 1.12 + aSeed.z * 0.1, ahEase);

          // 2. Future capability sculpture target
          vec3 pService = aService;
          pService.x += sin(uTime * 1.4 + aSeed.x * 12.0) * 0.025;
          pService.y += cos(uTime * 1.2 + aSeed.y * 12.0) * 0.025;

          // 3. Smooth scroll-driven morph between First Sphere <-> Future Sculpture
          float m = clamp(uMorph, 0.0, 1.0);
          float mEase = m * m * (3.0 - 2.0 * m);
          vec3 p = mix(pSphere, pService, mEase);
          float flightSwirl = sin(mEase * 3.14159265) * 0.55;
          float fcs = cos(flightSwirl * (aSeed.x - 0.5));
          float fsn = sin(flightSwirl * (aSeed.x - 0.5));
          p.xz = mat2(fcs, -fsn, fsn, fcs) * p.xz;

          // 4. Interactive cursor repulsion / ripple
          vec3 diff = p - uPointer;
          float dist = length(diff.xy);
          float force = exp(-dist * dist * 0.62) * uPush;
          vec2 dir = dist > 0.001 ? diff.xy / dist : vec2(0.0, 1.0);
          p.xy += (dir + vec2(-dir.y, dir.x) * 0.65) * force * 0.72;
          p.z += force * (aSeed.w - 0.5) * 1.1;

          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;

          float depthFactor = clamp((-mv.z - 6.0) / 8.0, 0.0, 1.0);
          float sizeBoost = mix(mix(1.0, 0.86, mEase), 1.08, ahEase);
          gl_PointSize = clamp(
            (1.22 + aSeed.z * 1.9) * sizeBoost * uPx * (9.5 / max(1.0, -mv.z)) * (1.0 + force * 0.55),
            1.5,
            18.0 * uPx
          );

          vec3 baseCol = mix(uColAmethyst, uColLavender, aSeed.x);
          baseCol = mix(baseCol, uColLilac, smoothstep(0.45, 0.95, aSeed.y));
          baseCol = mix(baseCol, uColLilac, ahEase * 0.22);
          vColor = mix(baseCol, uColLight, smoothstep(0.74 - ahEase * 0.08, 1.0, aSeed.w) * (1.0 - depthFactor * 0.5));
          float sphereAlpha = (0.36 + 0.58 * aSeed.y) * (1.1 - depthFactor * 0.55);
          float svcAlpha = (0.34 + 0.42 * aSeed.z) * (1.05 - depthFactor * 0.35);
          float baseAlpha = mix(sphereAlpha, svcAlpha, mEase) * mix(1.0, 1.12, ahEase);
          vAlpha = (baseAlpha + force * 0.35) * (0.25 + 0.75 * ease);
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - 0.5) * 2.0;
          if (d > 1.0) discard;
          float core = exp(-d * d * 7.2);
          float halo = exp(-d * d * 2.4) * 0.45;
          gl_FragColor = vec4(vColor * (0.85 + core * 0.95), (core + halo) * vAlpha);
        }
      `,
    });

    const points = new THREE.Points(geo, mat);
    scene.add(points);

    let disposed = false;
    let frameId = 0;
    let lastW = 0;
    let lastH = 0;
    let mx = 0;
    let my = 0;
    let hasPtr = false;
    let lastRenderedShapeIdx = 0;
    let morphRemaining = 0;

    const rc = new THREE.Raycaster();
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const hit = new THREE.Vector3();
    const targetPtr = new THREE.Vector3(99, 99, 0);
    const clk = new THREE.Clock();

    const updateSize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      if (w <= 0 || h <= 0 || (w === lastW && h === lastH)) return;
      lastW = w;
      lastH = h;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };

    const onPointerMove = (e: PointerEvent) => {
      const cRect = container.getBoundingClientRect();
      mx = ((e.clientX - cRect.left) / Math.max(cRect.width, 1)) * 2 - 1;
      my = -(((e.clientY - cRect.top) / Math.max(cRect.height, 1)) * 2 - 1);
      hasPtr = true;
    };

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target?.closest('button,a,[role="button"]')) {
        uniforms.uPush.value = 2.2;
      }
    };

    const onPointerLeave = () => {
      hasPtr = false;
    };

    updateSize();
    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);
    window.addEventListener('resize', updateSize);
    wrapperEl.addEventListener('pointermove', onPointerMove, { passive: true });
    wrapperEl.addEventListener('pointerdown', onPointerDown);
    wrapperEl.addEventListener('pointerleave', onPointerLeave);

    let elapsed = 0;
    let smoothScrollP1 = 0;
    let smoothScrollP2 = 0;

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clk.getDelta(), 0.05);
      const wrapRect = wrapperEl.getBoundingClientRect();
      const inView =
        !document.hidden &&
        wrapRect.width > 0 &&
        wrapRect.height > 0 &&
        wrapRect.bottom > 0 &&
        wrapRect.top < window.innerHeight;

      if (inView) {
        updateSize();
        elapsed += dt * (still ? 0.15 : 1);
        uniforms.uTime.value = elapsed;
        if (uniforms.uAssemble.value < 1) {
          uniforms.uAssemble.value = Math.min(1, uniforms.uAssemble.value + dt * 0.72);
        }

        // Morph service target positions when active card changes
        const targetIdx = shapeIndexRef.current;
        if (targetIdx !== lastRenderedShapeIdx) {
          lastRenderedShapeIdx = targetIdx;
          morphRemaining = 1.4;
        }
        if (morphRemaining > 0) {
          const targetArr = precomputedShapes[targetIdx] ?? precomputedShapes[0];
          const lerpSpeed = still ? 0.6 : Math.min(1, dt * 6.8);
          for (let i = 0; i < currentServicePositions.length; i++) {
            currentServicePositions[i] += (targetArr[i] - currentServicePositions[i]) * lerpSpeed;
          }
          serviceAttr.needsUpdate = true;
          morphRemaining = Math.max(0, morphRemaining - dt);
        }

        // Continuous scroll path:
        // Hero center -> How MindLyft AI Sees the Future (left slot) -> Center behind About MindLyft AI card
        const cRect = container.getBoundingClientRect();
        const heroEl = heroSectionRef.current;
        const svcEl = serviceSlotRef.current;
        const abtEl = aboutCardRef.current;

        const cw = Math.max(cRect.width, 1);
        const ch = Math.max(cRect.height, 1);
        const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * camera.position.z;
        const halfW = halfH * camera.aspect;

        let targetX = cw * 0.5;
        let targetY = ch * 0.39;
        let rawP1 = 0;
        let rawP2 = 0;
        let svcSlotMinPx = Math.min(cw * 0.44, 470);
        let abtCardW = Math.min(cw * 0.85, 896);

        if (heroEl && svcEl) {
          const hRect = heroEl.getBoundingClientRect();
          const sRect = svcEl.getBoundingClientRect();

          const heroCenterX = cw * 0.5;
          const heroCenterY = Math.max(0, hRect.top - cRect.top) + ch * 0.39;

          const svcCenterX = sRect.left + sRect.width * 0.5 - cRect.left;
          const svcCenterY = sRect.top + sRect.height * 0.5 - cRect.top;
          svcSlotMinPx = Math.min(sRect.width, sRect.height);

          const svcRestViewportY = ch * 0.48;
          const svcDocOffsetFromHeroTop = sRect.top - hRect.top + sRect.height * 0.5;
          const totalTravel1 = Math.max(200, svcDocOffsetFromHeroTop - svcRestViewportY);

          if (svcCenterY > svcRestViewportY) {
            rawP1 = THREE.MathUtils.clamp(1 - (svcCenterY - svcRestViewportY) / totalTravel1, 0, 1);
            rawP2 = 0;
            const eased1 = rawP1 * rawP1 * (3 - 2 * rawP1);
            const dip1 = still ? 0 : Math.sin(rawP1 * Math.PI) * 38;
            targetX = THREE.MathUtils.lerp(heroCenterX, svcCenterX, eased1);
            targetY = THREE.MathUtils.lerp(heroCenterY, svcRestViewportY, eased1) + dip1;
          } else if (abtEl) {
            rawP1 = 1;
            const aRect = abtEl.getBoundingClientRect();
            const abtCenterX = aRect.left + aRect.width * 0.5 - cRect.left;
            const abtCenterY = aRect.top + aRect.height * 0.5 - cRect.top;
            abtCardW = aRect.width;

            const abtRestViewportY = ch * 0.52;
            const deltaSvcToAbt =
              aRect.top + aRect.height * 0.5 - (sRect.top + sRect.height * 0.5);
            const totalTravel2 = Math.max(
              220,
              svcRestViewportY + deltaSvcToAbt - abtRestViewportY
            );

            if (abtCenterY > abtRestViewportY) {
              rawP2 = THREE.MathUtils.clamp(
                1 - (abtCenterY - abtRestViewportY) / totalTravel2,
                0,
                1
              );
              const eased2 = rawP2 * rawP2 * (3 - 2 * rawP2);
              const dip2 = still ? 0 : Math.sin(rawP2 * Math.PI) * 52;
              targetX = THREE.MathUtils.lerp(svcCenterX, abtCenterX, eased2);
              targetY = THREE.MathUtils.lerp(svcRestViewportY, abtRestViewportY, eased2) + dip2;
            } else {
              rawP2 = 1;
              targetX = abtCenterX;
              targetY = abtCenterY;
            }
          } else {
            rawP1 = 1;
            rawP2 = 0;
            targetX = svcCenterX;
            targetY = svcCenterY;
          }
        }

        // Fast, lag-free scroll interpolation for morph & About spotlight
        smoothScrollP1 += (rawP1 - smoothScrollP1) * Math.min(1, dt * 18);
        smoothScrollP2 += (rawP2 - smoothScrollP2) * Math.min(1, dt * 18);

        const enterFutureMorph = THREE.MathUtils.smoothstep(smoothScrollP1, 0.38, 0.95);
        const returnToFirstCircle = THREE.MathUtils.smoothstep(smoothScrollP2, 0.18, 0.85);
        const morphProgress = enterFutureMorph * (1 - returnToFirstCircle);

        uniforms.uMorph.value = morphProgress;
        uniforms.uAboutHighlight.value = returnToFirstCircle;

        // Convert target screen pixel (targetX, targetY) into exact 3D world coordinates
        const ndcX = (targetX / cw) * 2 - 1;
        const ndcY = -((targetY / ch) * 2 - 1);
        points.position.x = ndcX * halfW;
        points.position.y = ndcY * halfH;

        // Scale smoothly: Hero globe -> Future sculpture -> Wide Halo Highlight behind centered About card
        const heroScale = Math.min(0.76, halfW / 3.95);
        const svcWorldSpan = (svcSlotMinPx / ch) * (2 * halfH);
        const svcScale = Math.max(0.66, Math.min(1.12, (svcWorldSpan * 0.88) / 3.85));
        const abtWorldSpan = (abtCardW / cw) * (2 * halfW);
        const aboutHaloScale = Math.max(0.88, Math.min(1.42, (abtWorldSpan * 0.62) / 3.05));

        const stage1Scale = THREE.MathUtils.lerp(
          heroScale,
          svcScale,
          THREE.MathUtils.smoothstep(smoothScrollP1, 0.12, 0.95)
        );
        const activeScale = THREE.MathUtils.lerp(
          stage1Scale,
          aboutHaloScale,
          THREE.MathUtils.smoothstep(smoothScrollP2, 0.15, 0.92)
        );
        points.scale.setScalar(activeScale);

        // Move & widen ambient violet spotlight centered behind the About MindLyft AI card
        if (glowRef.current) {
          const glowScale = 1 + returnToFirstCircle * 0.45;
          glowRef.current.style.transform = `translate3d(${targetX - 340}px, ${targetY - 340}px, 0) scale(${glowScale})`;
          glowRef.current.style.opacity = `${0.85 + returnToFirstCircle * 0.15}`;
        }

        const rotSpeed = THREE.MathUtils.lerp(0.14, 0.42, morphProgress);
        const targetRotY = elapsed * rotSpeed + mx * THREE.MathUtils.lerp(0.35, 0.22, morphProgress);
        const targetRotX =
          Math.sin(elapsed * 0.3) * THREE.MathUtils.lerp(0.08, 0.18, morphProgress) -
          my * THREE.MathUtils.lerp(0.22, 0.12, morphProgress);
        points.rotation.y += (targetRotY - points.rotation.y) * Math.min(1, dt * 3.5);
        points.rotation.x += (targetRotX - points.rotation.x) * Math.min(1, dt * 3.5);
        points.updateMatrixWorld();

        if (hasPtr) {
          rc.setFromCamera(new THREE.Vector2(mx, my), camera);
          if (rc.ray.intersectPlane(plane, hit)) {
            targetPtr.copy(points.worldToLocal(hit.clone()));
          }
        } else {
          targetPtr.set(99, 99, 0);
        }

        uniforms.uPointer.value.lerp(targetPtr, 1 - Math.exp(-dt * (hasPtr ? 14 : 3)));
        const hoverStrength = THREE.MathUtils.lerp(1.0, 0.65, morphProgress);
        uniforms.uPush.value +=
          ((hasPtr ? hoverStrength : 0.0) - uniforms.uPush.value) *
          (1 - Math.exp(-dt * (uniforms.uPush.value > 1.1 ? 3.5 : 6)));

        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        frameId = window.setTimeout(tick, 70);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateSize);
      wrapperEl.removeEventListener('pointermove', onPointerMove);
      wrapperEl.removeEventListener('pointerdown', onPointerDown);
      wrapperEl.removeEventListener('pointerleave', onPointerLeave);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      if (canvasEl.parentNode === container) {
        container.removeChild(canvasEl);
      }
    };
  }, []);

  return (
    <div ref={wrapperRef} className="relative bg-[#0E0B1D]">
      {/* Persistent Sticky First Particle Circle -> Future Sculpture -> Centered About Card Spotlight */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2]">
        <div ref={canvasHostRef} className="sticky top-0 h-[100dvh] w-full overflow-hidden">
          <div
            ref={glowRef}
            className="absolute top-0 left-0 w-[680px] h-[680px] rounded-full pointer-events-none will-change-transform"
            style={{
              background:
                'radial-gradient(circle, rgba(90, 59, 140, 0.44) 0%, rgba(42, 30, 77, 0.26) 45%, rgba(14, 11, 29, 0) 74%)',
            }}
          />
        </div>
      </div>

      {/* 1. Hero Section */}
      <HomeParticleHero
        sectionRef={heroSectionRef}
        onStartProject={() => onOpenCollab('Start a Project')}
      />

      {/* 2. How MindLyft AI Sees the Future */}
      <HomeServicesMorphDeck
        onNavigate={onNavigate}
        activeIndex={activeIndex}
        onSelectIndex={setActiveIndex}
        serviceSlotRef={serviceSlotRef}
      />

      {/* 3. Centered About MindLyft AI Card (Highlighted by First Animation Behind It) */}
      <HomeAboutSection onNavigate={onNavigate} aboutCardRef={aboutCardRef} />
    </div>
  );
}



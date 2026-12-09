import { useEffect, useRef } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import * as THREE from 'three';

interface TeamNeuralHeroProps {
  onOpenCollab: (topic?: string) => void;
  onScrollToTeam: () => void;
}

function addLine(
  parent: THREE.Object3D,
  points: THREE.Vector3[],
  material: THREE.LineBasicMaterial,
  geometries: THREE.BufferGeometry[],
  closed = false,
) {
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  geometries.push(geometry);
  const line = closed
    ? new THREE.LineLoop(geometry, material)
    : new THREE.Line(geometry, material);
  parent.add(line);
}

function addWireCylinder(
  parent: THREE.Object3D,
  x: number,
  y: number,
  z: number,
  radius: number,
  height: number,
  material: THREE.LineBasicMaterial,
  geometries: THREE.BufferGeometry[],
) {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  group.userData.baseY = y;
  group.userData.phase = x;
  parent.add(group);

  const segments = 48;
  for (const ringY of [-height / 2, height / 2]) {
    const ring = Array.from({ length: segments }, (_, index) => {
      const angle = (index / segments) * Math.PI * 2;
      return new THREE.Vector3(Math.cos(angle) * radius, ringY, Math.sin(angle) * radius);
    });
    addLine(group, ring, material, geometries, true);
  }

  for (const angle of [0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2]) {
    addLine(
      group,
      [
        new THREE.Vector3(Math.cos(angle) * radius, -height / 2, Math.sin(angle) * radius),
        new THREE.Vector3(Math.cos(angle) * radius, height / 2, Math.sin(angle) * radius),
      ],
      material,
      geometries,
    );
  }

  return group;
}

function setImportantTextColor(element: HTMLElement | null, color: string) {
  element?.style.setProperty('color', color, 'important');
  element?.style.setProperty('-webkit-text-fill-color', color, 'important');
}

export function TeamNeuralHero({ onOpenCollab, onScrollToTeam }: TeamNeuralHeroProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const copyRef = useRef<HTMLDivElement | null>(null);
  const kickerRef = useRef<HTMLParagraphElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const titleAccentRef = useRef<HTMLSpanElement | null>(null);
  const descriptionRef = useRef<HTMLParagraphElement | null>(null);

  useEffect(() => {
    const hero = heroRef.current;
    const container = mountRef.current;
    if (!hero || !container) return;

    setImportantTextColor(kickerRef.current, '#C9C2E3');
    setImportantTextColor(titleRef.current, '#ffffff');
    setImportantTextColor(titleAccentRef.current, '#C9C2E3');
    setImportantTextColor(descriptionRef.current, '#C9C2E3');

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: 'low-power',
      });
    } catch (error) {
      console.warn('Team hero animation is unavailable:', error);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0x000000, 0);

    const canvas = renderer.domElement;
    Object.assign(canvas.style, {
      position: 'absolute',
      inset: '0',
      width: '100%',
      height: '100%',
      display: 'block',
    });
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
    camera.position.set(0, 3.6, 16);
    camera.lookAt(0, 0, 0);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const violetLine = new THREE.LineBasicMaterial({
      color: 0x8b7cc7,
      transparent: true,
      opacity: 1,
    });
    const dimLine = new THREE.LineBasicMaterial({
      color: 0x5a3b8c,
      transparent: true,
      opacity: 0.7,
    });
    const pulseMaterial = new THREE.MeshBasicMaterial({
      color: 0xc9c2e3,
      transparent: true,
      opacity: 0.95,
    });
    materials.push(violetLine, dimLine, pulseMaterial);

    const network = new THREE.Group();
    scene.add(network);

    const modules = [
      { x: -1.45, y: 0.1, z: 0.2, radius: 1.08, height: 1.12 },
      { x: 0.35, y: 1.55, z: -0.55, radius: 0.95, height: 1.2 },
      { x: 2.45, y: 0.25, z: 0.35, radius: 1.08, height: 1.1 },
      { x: 0.45, y: -1.55, z: 0.5, radius: 1.15, height: 1.05 },
      { x: 4.12, y: -0.78, z: -0.25, radius: 0.82, height: 0.95 },
    ];

    modules.forEach((module) => {
      addWireCylinder(
        network,
        module.x,
        module.y,
        module.z,
        module.radius,
        module.height,
        violetLine,
        geometries,
      );
    });

    const boxGeometry = new THREE.BoxGeometry(1.55, 0.9, 1.45);
    const boxEdges = new THREE.EdgesGeometry(boxGeometry);
    geometries.push(boxGeometry, boxEdges);
    const connectorBox = new THREE.LineSegments(boxEdges, violetLine);
    connectorBox.position.set(-0.15, 0.48, 0.55);
    network.add(connectorBox);

    const pairs: Array<[number, number]> = [
      [0, 1],
      [1, 2],
      [0, 3],
      [3, 2],
      [2, 4],
      [1, 4],
    ];
    const paths: THREE.CatmullRomCurve3[] = [];

    pairs.forEach(([fromIndex, toIndex], index) => {
      const from = modules[fromIndex];
      const to = modules[toIndex];
      const start = new THREE.Vector3(from.x + from.radius * 0.7, from.y, from.z + 0.2);
      const end = new THREE.Vector3(to.x - to.radius * 0.7, to.y, to.z + 0.2);
      const lift = index % 2 === 0 ? 0.4 : -0.35;
      const curve = new THREE.CatmullRomCurve3([
        start,
        new THREE.Vector3(start.x + 0.32, start.y + lift, start.z + 0.12),
        new THREE.Vector3(end.x - 0.32, end.y + lift, end.z + 0.12),
        end,
      ]);
      paths.push(curve);
      addLine(network, curve.getPoints(40), dimLine, geometries);
    });

    const pulseGeometry = new THREE.SphereGeometry(0.055, 10, 10);
    geometries.push(pulseGeometry);
    const pulses = paths.map((path, index) => {
      const pulse = new THREE.Mesh(pulseGeometry, pulseMaterial);
      network.add(pulse);
      return { mesh: pulse, path, offset: index / paths.length };
    });

    const reducedMotion = prefersReducedMotion;
    const pointer = { x: 0, y: 0 };
    let frameId = 0;
    let disposed = false;
    let elapsed = 0;
    let previousTime = 0;
    let lastWidth = 0;
    let lastHeight = 0;

    const updateSize = () => {
      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || window.innerHeight;
      if (width <= 0 || height <= 0 || (width === lastWidth && height === lastHeight)) return;
      lastWidth = width;
      lastHeight = height;
      renderer.setSize(width, height, false);

      const viewHeight = 8.5;
      const aspect = width / height;
      const maskStart = aspect > 1.35 ? 44 : aspect < 1 ? 64 : 48;
      const maskEnd = aspect > 1.35 ? 52 : aspect < 1 ? 68 : 54;
      const animationMask =
        aspect >= 0.85
          ? `linear-gradient(90deg, transparent ${maskStart}%, #000 ${maskEnd}%)`
          : 'linear-gradient(180deg, transparent 42%, #000 72%)';
      canvas.style.maskImage = animationMask;
      canvas.style.setProperty('-webkit-mask-image', animationMask);
      canvas.style.clipPath =
        aspect >= 1
          ? 'inset(0 0 0 48%)'
          : aspect >= 0.85
            ? 'inset(0 0 0 64%)'
            : 'inset(62% 0 0 0)';
      copyRef.current?.style.setProperty(
        'max-width',
        width <= 700 ? '340px' : '520px',
        'important',
      );
      copyRef.current?.style.setProperty(
        'transform',
        width <= 700 ? 'translateY(-40px)' : 'none',
        'important',
      );
      camera.left = (-viewHeight * aspect) / 2;
      camera.right = (viewHeight * aspect) / 2;
      camera.top = viewHeight / 2;
      camera.bottom = -viewHeight / 2;
      camera.updateProjectionMatrix();

      if (aspect >= 1) {
        network.position.set(aspect > 1.35 ? 3.2 : 3.6, 0.2, 0);
        network.scale.setScalar(aspect > 1.35 ? 1.3 : 1.15);
      } else if (aspect >= 0.85) {
        network.position.set(2.5, 0.2, 0);
        network.scale.setScalar(0.72);
      } else {
        network.position.set(0, -1.3, 0);
        network.scale.setScalar(0.68);
      }

      renderer.render(scene, camera);
    };

    const onPointerMove = (event: PointerEvent) => {
      pointer.x = (event.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      pointer.y = (event.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    };

    const animate = (time: number) => {
      if (disposed) return;
      const delta = previousTime ? Math.min((time - previousTime) / 1000, 0.05) : 0;
      previousTime = time;
      elapsed += delta;

      if (!reducedMotion) {
        network.rotation.y = Math.sin(elapsed * 0.28) * 0.07 + pointer.x * 0.035;
        network.rotation.x = pointer.y * 0.025;
        network.children.forEach((child, index) => {
          if (child instanceof THREE.Group && typeof child.userData.baseY === 'number') {
            const phase = typeof child.userData.phase === 'number' ? child.userData.phase : index;
            child.position.y = child.userData.baseY + Math.sin(elapsed * 0.7 + phase) * 0.045;
          }
        });
        pulses.forEach(({ mesh, path, offset }) => {
          mesh.position.copy(path.getPointAt((elapsed * 0.14 + offset) % 1));
        });
      }

      renderer.render(scene, camera);
      if (!reducedMotion) frameId = window.requestAnimationFrame(animate);
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);
    frameId = window.requestAnimationFrame(animate);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateSize);
      window.removeEventListener('pointermove', onPointerMove);
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => material.dispose());
      renderer.dispose();
      if (canvas.parentNode === container) container.removeChild(canvas);
    };
  }, []);

  return (
    <section
      ref={heroRef}
      aria-label="Leadership and Engineering Constellation"
      className="relative h-[100dvh] min-h-[660px] w-full overflow-hidden border-b border-white/10 text-white"
      style={{
        background:
          'radial-gradient(ellipse at 78% 48%, rgba(90, 59, 140, 0.32), transparent 52%), linear-gradient(112deg, #0E0B1D 0%, #15102C 52%, #2A1E4D 100%)',
      }}
    >
      <div ref={mountRef} aria-hidden="true" className="absolute inset-0 z-0" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            'linear-gradient(90deg, rgba(14, 11, 29, 0.96) 0%, rgba(14, 11, 29, 0.92) 50%, rgba(21, 16, 44, 0.48) 62%, rgba(21, 16, 44, 0.08) 76%, rgba(42, 30, 77, 0.03) 100%), linear-gradient(0deg, rgba(14, 11, 29, 0.42), transparent 45%)',
        }}
      />

      <div className="relative z-10 mx-auto flex h-full w-full max-w-7xl items-center px-6 pb-12 pt-28 sm:px-10 lg:px-12">
        <div ref={copyRef} className="w-full max-w-[520px] text-left">
          <p ref={kickerRef} className="mb-4 text-[10px] font-bold uppercase tracking-[0.2em] text-[#C9C2E3]">
            The people behind the work
          </p>
          <h1 ref={titleRef} className="mb-5 text-balance font-display text-3xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-4xl lg:text-5xl">
            <span className="block">Minds Engineering</span>
            <span ref={titleAccentRef} className="block text-[#C9C2E3]">Intelligent Systems</span>
          </h1>

          <p ref={descriptionRef} className="mb-7 max-w-lg text-sm leading-6 text-[#C9C2E3] sm:text-base sm:leading-7">
            Meet the leaders and engineers behind MindLyft AI. We bring together expertise in
            applied AI, robotics, computer vision, and software engineering to turn ambitious ideas
            into practical, dependable solutions—from early research and prototyping to deployment.
          </p>

          <div className="flex flex-wrap justify-start gap-3">
            <button
              type="button"
              onClick={onScrollToTeam}
              className="group relative isolate inline-flex items-center gap-2 overflow-hidden rounded-full border border-[#C9C2E3]/70 bg-transparent px-5 py-3 text-xs font-bold text-white shadow-[0_0_34px_-4px_rgba(139,124,199,0.72)] transition-all hover:shadow-[0_0_42px_-4px_rgba(139,124,199,0.9)]"
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 z-0 transition-all group-hover:brightness-110"
                style={{
                  background:
                    'linear-gradient(90deg, #5A3B8C 0%, #8B7CC7 100%)',
                }}
              />
              <span className="relative z-10">Meet Leadership &amp; Team</span>
              <ArrowDown className="relative z-10 h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onOpenCollab('Team & Careers Inquiry')}
              className="inline-flex items-center gap-2 rounded-full border border-cyan-100/25 bg-white/[0.06] px-5 py-3 text-xs font-semibold text-white transition-colors hover:bg-white/12"
            >
              <span>Connect With Our Team</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

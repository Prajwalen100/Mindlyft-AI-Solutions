import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const _mouseTarget = new THREE.Vector2(0, 0);
const _mouseSmooth = new THREE.Vector2(0, 0);
const _camTarget = new THREE.Vector3(0, 0, 9.2);

interface LiquidGlassWaveCanvasProps {
  className?: string;
}

export function LiquidGlassWaveCanvas({ className = '' }: LiquidGlassWaveCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2') || probe.getContext('webgl');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param) || '');
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 640;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x04050e, 0.03);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 80);
    camera.position.set(0, 0, 9.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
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

    // Lighting rig sculpted for glossy refractive dark-glass edge highlights
    const hemiLight = new THREE.HemisphereLight(0x447fe7, 0x050510, 1.35);
    scene.add(hemiLight);

    const topRimLight = new THREE.DirectionalLight(0xffffff, 2.8);
    topRimLight.position.set(-4.5, 7.5, 4.5);
    scene.add(topRimLight);

    const sideRimLight = new THREE.DirectionalLight(0x88b4ff, 2.2);
    sideRimLight.position.set(6.5, 2.2, 5.0);
    scene.add(sideRimLight);

    const purpleGlow = new THREE.PointLight(0x5f37d7, 38, 22, 1.4);
    purpleGlow.position.set(-2.5, 1.5, 3.2);
    scene.add(purpleGlow);

    const blueGlow = new THREE.PointLight(0x447fe7, 42, 24, 1.4);
    blueGlow.position.set(3.2, -1.2, 3.8);
    scene.add(blueGlow);

    const waveGroup = new THREE.Group();
    scene.add(waveGroup);

    const sharedUniforms = {
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
    };

    const createGlassRibbonMaterial = (
      baseHex: number,
      emissiveHex: number,
      waveAmp: number,
      waveFreq: number,
      phaseOffset: number,
      prismStrength: number
    ) => {
      const mat = new THREE.MeshPhysicalMaterial({
        color: baseHex,
        emissive: emissiveHex,
        emissiveIntensity: 0.28,
        metalness: 0.14,
        roughness: 0.07,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        iridescence: 1.0,
        iridescenceIOR: 1.42,
        iridescenceThicknessRange: [180, 520],
        ior: 1.54,
        reflectivity: 1.0,
        envMapIntensity: 2.4,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        side: THREE.DoubleSide,
      });

      mat.onBeforeCompile = (shader) => {
        shader.uniforms.uTime = sharedUniforms.uTime;
        shader.uniforms.uMouse = sharedUniforms.uMouse;
        shader.uniforms.uWaveAmp = { value: waveAmp };
        shader.uniforms.uWaveFreq = { value: waveFreq };
        shader.uniforms.uPhase = { value: phaseOffset };
        shader.uniforms.uPrism = { value: prismStrength };

        shader.vertexShader = shader.vertexShader
          .replace(
            '#include <common>',
            `#include <common>
            uniform float uTime;
            uniform vec2 uMouse;
            uniform float uWaveAmp;
            uniform float uWaveFreq;
            uniform float uPhase;
            varying vec2 vWaveUv;`
          )
          .replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
            vWaveUv = uv;
            float t = uTime * 0.65 + uPhase;
            float sx = position.x * uWaveFreq;
            float sy = position.y * (uWaveFreq * 1.15);
            float dispZ = sin(sx + t) * cos(sy * 0.8 - t * 0.7) * uWaveAmp;
            dispZ += sin(sx * 1.7 - sy * 1.2 + t * 1.1) * (uWaveAmp * 0.42);
            dispZ += (uMouse.x * 0.35 * sin(uv.x * 3.14159)) + (uMouse.y * 0.25 * cos(uv.y * 3.14159));
            transformed.z += dispZ;
            transformed.y += cos(sx * 0.9 + t * 0.6) * (uWaveAmp * 0.22);`
          );

        shader.fragmentShader = shader.fragmentShader
          .replace(
            '#include <common>',
            `#include <common>
            uniform float uTime;
            uniform float uPrism;
            varying vec2 vWaveUv;`
          )
          .replace(
            '#include <emissivemap_fragment>',
            `#include <emissivemap_fragment>
            vec3 viewDirFrag = normalize(vViewPosition);
            float ndotv = clamp(abs(dot(normalize(vNormal), viewDirFrag)), 0.0, 1.0);
            float rim = pow(1.0 - ndotv, 2.8);
            float edgeFade = smoothstep(0.0, 0.12, vWaveUv.y) * smoothstep(1.0, 0.88, vWaveUv.y);
            float sweep = 0.5 + 0.5 * sin(vWaveUv.x * 8.5 - uTime * 0.9);
            vec3 purpleTint = vec3(0.373, 0.216, 0.843);
            vec3 blueTint = vec3(0.267, 0.498, 0.906);
            vec3 prismEdge = mix(purpleTint, blueTint, sweep);
            vec3 crispWhite = vec3(0.92, 0.96, 1.0);
            float crest = smoothstep(0.45, 0.96, rim);
            totalEmissiveRadiance += mix(prismEdge * 1.35, crispWhite * 1.5, crest * uPrism) * rim * (0.45 + 0.55 * edgeFade);`
          );
      };

      return mat;
    };

    // 1. Primary Sweeping Right-Center Liquid Glass Arch (dominant curved fold)
    const archGeo = new THREE.PlaneGeometry(16.5, 6.2, 96, 36);
    const archMat = createGlassRibbonMaterial(0x091130, 0x162458, 1.15, 0.42, 0.0, 0.82);
    const archMesh = new THREE.Mesh(archGeo, archMat);
    archMesh.position.set(1.6, -0.55, 0.2);
    archMesh.rotation.set(-0.42, -0.38, 0.36);
    waveGroup.add(archMesh);

    // 2. Upper Diagonal Chromatic Rim Wave (sweeping across top edge)
    const topRibbonGeo = new THREE.PlaneGeometry(18.0, 3.8, 96, 28);
    const topRibbonMat = createGlassRibbonMaterial(0x0b0a24, 0x2a1c68, 0.92, 0.38, 1.85, 0.95);
    const topRibbonMesh = new THREE.Mesh(topRibbonGeo, topRibbonMat);
    topRibbonMesh.position.set(-0.8, 2.35, -0.8);
    topRibbonMesh.rotation.set(0.55, 0.22, -0.18);
    waveGroup.add(topRibbonMesh);

    // 3. Lower-Left Counter-Sweeping Sapphire Glass Fold
    const lowerRibbonGeo = new THREE.PlaneGeometry(16.0, 4.6, 84, 28);
    const lowerRibbonMat = createGlassRibbonMaterial(0x070d28, 0x132c6b, 1.05, 0.48, 3.4, 0.72);
    const lowerRibbonMesh = new THREE.Mesh(lowerRibbonGeo, lowerRibbonMat);
    lowerRibbonMesh.position.set(-1.4, -2.05, -0.9);
    lowerRibbonMesh.rotation.set(-0.62, 0.34, -0.32);
    waveGroup.add(lowerRibbonMesh);

    // 4. Sculpted Luminous Crest Filaments (crisp optical specular lines along glass bends)
    const buildCrestTube = (points: THREE.Vector3[], radius: number, colorHex: number, opacity: number) => {
      const curve = new THREE.CatmullRomCurve3(points);
      const geo = new THREE.TubeGeometry(curve, 110, radius, 10, false);
      const mat = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      return { geo, mat, mesh: new THREE.Mesh(geo, mat) };
    };

    const crest1 = buildCrestTube(
      [
        new THREE.Vector3(-9.0, 2.6, -1.2),
        new THREE.Vector3(-4.2, 1.75, 0.3),
        new THREE.Vector3(0.4, 1.55, 1.15),
        new THREE.Vector3(4.8, 2.15, 0.2),
        new THREE.Vector3(9.2, 3.05, -1.5),
      ],
      0.022,
      0xffffff,
      0.52
    );
    const crest2 = buildCrestTube(
      [
        new THREE.Vector3(-6.2, -3.2, -1.2),
        new THREE.Vector3(-1.4, -0.6, 0.8),
        new THREE.Vector3(2.8, 1.45, 1.45),
        new THREE.Vector3(6.8, -0.45, 0.1),
        new THREE.Vector3(9.4, -2.8, -1.8),
      ],
      0.018,
      0x447fe7,
      0.65
    );
    const crest3 = buildCrestTube(
      [
        new THREE.Vector3(-9.4, -1.5, -1.4),
        new THREE.Vector3(-3.8, -2.35, 0.1),
        new THREE.Vector3(1.2, -1.25, 0.7),
        new THREE.Vector3(6.4, 0.95, -0.4),
      ],
      0.016,
      0x5f37d7,
      0.58
    );

    waveGroup.add(crest1.mesh, crest2.mesh, crest3.mesh);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let isVisible = true;
    let pointerInside = false;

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
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      pointerInside = inside;
      if (inside) {
        _mouseTarget.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        _mouseTarget.y = -((e.clientY - rect.top) / rect.height - 0.5) * 2;
      }
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 640;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let frameId = 0;
    let disposed = false;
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
          sharedUniforms.uTime.value = elapsed;

          const targetX = pointerInside ? _mouseTarget.x : 0;
          const targetY = pointerInside ? _mouseTarget.y : 0;
          _mouseSmooth.x = THREE.MathUtils.damp(_mouseSmooth.x, targetX, 3.0, dt);
          _mouseSmooth.y = THREE.MathUtils.damp(_mouseSmooth.y, targetY, 3.0, dt);
          sharedUniforms.uMouse.value.copy(_mouseSmooth);

          // Gentle liquid-glass orbital breathing & light sweep
          archMesh.rotation.z = 0.36 + Math.sin(elapsed * 0.28) * 0.045;
          topRibbonMesh.rotation.z = -0.18 + Math.cos(elapsed * 0.24) * 0.04;
          lowerRibbonMesh.rotation.y = 0.34 + Math.sin(elapsed * 0.22) * 0.05;

          crest1.mesh.position.y = Math.sin(elapsed * 0.55) * 0.14;
          crest2.mesh.position.y = Math.cos(elapsed * 0.48) * 0.16;
          crest3.mesh.position.x = Math.sin(elapsed * 0.4) * 0.18;

          purpleGlow.position.x = -2.5 + Math.sin(elapsed * 0.45) * 1.6;
          blueGlow.position.x = 3.2 + Math.cos(elapsed * 0.38) * 1.8;

          _camTarget.set(_mouseSmooth.x * 0.42, _mouseSmooth.y * 0.28, 9.2);
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTarget.x, 3.2, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTarget.y, 3.2, dt);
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
      window.removeEventListener('resize', onResize);

      archGeo.dispose();
      archMat.dispose();
      topRibbonGeo.dispose();
      topRibbonMat.dispose();
      lowerRibbonGeo.dispose();
      lowerRibbonMat.dispose();
      crest1.geo.dispose();
      crest1.mat.dispose();
      crest2.geo.dispose();
      crest2.mat.dispose();
      crest3.geo.dispose();
      crest3.mat.dispose();
      envRT.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
}

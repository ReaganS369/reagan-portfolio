/** @format */

'use client';

import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Html, Lightformer, useAnimations } from '@react-three/drei';
import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { ExternalLink } from 'lucide-react';
import { HEART_MODEL_URL } from '@/src/lib/storage';
import '../../styles/heart-viewer.css';

const XOR_KEY = [0x52, 0x45, 0x41, 0x47, 0x41, 0x4e, 0x33, 0x44];

function useObfuscatedGLTF(modelUrl: string) {
  const [gltf, setGltf] = useState<GLTF | null>(null);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    (async () => {
      const res = await fetch(modelUrl, { signal: controller.signal });
      if (!res.ok) throw new Error(`Model fetch failed: ${res.status}`);
      const bytes = new Uint8Array(await res.arrayBuffer());
      for (let i = 0; i < bytes.length; i++) {
        bytes[i] ^= XOR_KEY[i % XOR_KEY.length];
      }
      const loader = new GLTFLoader();
      loader.parse(
        bytes.buffer,
        '',
        (parsed) => {
          if (!cancelled) setGltf(parsed);
        },
        (err) => {
          if (!cancelled) console.error('GLTF parse error:', err);
        },
      );
    })().catch((err) => {
      if (!cancelled && err?.name !== 'AbortError') {
        console.error('Model load error:', err);
      }
    });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [modelUrl]);

  return gltf;
}

const DEFAULT_CAMERA_Z = 3.1;
const ZOOM_CAMERA_Z = 1.65;

const MARKETPLACE_LINKS = [
  { label: 'Sketchfab', href: 'https://sketchfab.com', status: 'Listing soon' },
  { label: 'Fab (Unreal Engine)', href: 'https://www.fab.com', status: 'Listing soon' },
  { label: 'CGTrader', href: 'https://www.cgtrader.com', status: 'Listing soon' },
];

const HEART_SPECS = [
  { label: 'File', value: 'Human Heart with Texture.glb' },
  { label: 'Size', value: '9.04 MB' },
  { label: 'Geometry', value: '9,416 Polys · 9,539 Verts' },
  { label: 'Textures', value: '2K PBR (Color, Roughness, Normal)' },
  { label: 'Animation', value: 'KeyAction (193 frames)' },
];

const WORK_DONE = [
  'Organic sculpting & clean topology for real-time anatomical presentation',
  'Dual-material shading (Relastic Skin V1 & Bloody Organ) baked to 2K PBR maps',
  'Shape-key heartbeat cycle (Basis → Key 1 / Key 2) exported as KeyAction',
  'glTF 2.0 binary (.glb) export with embedded PNG textures for WebGL playback',
];

const SOFTWARE_USED = [
  'Blender 5.0',
  'Cycles GPU Bake',
  'Three.js',
  'React Three Fiber',
];

function HeartMesh({
  modelUrl,
  isHovered,
  isZoomMode,
  targetRotation,
}: {
  modelUrl: string;
  isHovered: boolean;
  isZoomMode: boolean;
  targetRotation: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const gltf = useObfuscatedGLTF(modelUrl);
  const scene = gltf?.scene ?? null;
  const animations = useMemo(() => gltf?.animations ?? [], [gltf]);
  const groupRef = useRef<THREE.Group>(null);
  const lookAtTarget = useRef(new THREE.Vector3(0, 0, 0));
  const { actions } = useAnimations(animations, groupRef);
  const { camera, pointer } = useThree();

  // Compute centering offset & scale without mutating the shared GLTF scene
  // (safe under React Strict Mode double-invocation).
  const { normalizedScale, centerOffset } = useMemo(() => {
    if (!scene) {
      return { normalizedScale: 1, centerOffset: [0, 0, 0] as [number, number, number] };
    }
    scene.position.set(0, 0, 0);
    scene.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(scene);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    return {
      normalizedScale: 1.75 / maxDim,
      centerOffset: [-center.x, -center.y, -center.z] as [number, number, number],
    };
  }, [scene]);

  // Play the baked heartbeat shape-key animation in a continuous loop
  useEffect(() => {
    if (!scene) return;
    const keyAction = actions['KeyAction'] ?? Object.values(actions)[0];
    if (!keyAction) return;
    keyAction.reset().fadeIn(0.25).play();
    return () => {
      keyAction.fadeOut(0.2);
    };
  }, [actions, scene]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const damp = 1 - Math.exp(-8 * dt);

    if (isZoomMode) {
      // Flipkart/Amazon-style lens pan: move camera & lookAt together across
      // the full model bounds so top, bottom, and sides are all reachable.
      const lensX = pointer.x * 0.9;
      const lensY = pointer.y * 0.95;
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, lensX, damp);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, lensY, damp);
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, ZOOM_CAMERA_Z, damp);

      lookAtTarget.current.x = THREE.MathUtils.lerp(lookAtTarget.current.x, pointer.x * 0.85, damp);
      lookAtTarget.current.y = THREE.MathUtils.lerp(lookAtTarget.current.y, pointer.y * 0.9, damp);
      lookAtTarget.current.z = 0;
      camera.lookAt(lookAtTarget.current);
      return;
    }

    // Normal mode: smoothly return camera to center
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, 0, damp);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, 0, damp);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, DEFAULT_CAMERA_Z, damp);
    lookAtTarget.current.set(
      THREE.MathUtils.lerp(lookAtTarget.current.x, 0, damp),
      THREE.MathUtils.lerp(lookAtTarget.current.y, 0, damp),
      0,
    );
    camera.lookAt(lookAtTarget.current);

    if (!groupRef.current) return;

    // No auto-rotate: rotate from drag target + subtle hover tilt when inside the box
    const hoverTiltY = isHovered ? pointer.x * 0.18 : 0;
    const hoverTiltX = isHovered ? -pointer.y * 0.12 : 0;

    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      targetRotation.current.y + hoverTiltY,
      1 - Math.exp(-10 * dt),
    );
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      targetRotation.current.x + hoverTiltX,
      1 - Math.exp(-10 * dt),
    );
  });

  if (!scene) {
    return (
      <Html center>
        <span className="heart-viewer__loading">Loading 3D Heart…</span>
      </Html>
    );
  }

  return (
    <group ref={groupRef} scale={normalizedScale}>
      <group position={centerOffset}>
        <primitive object={scene} />
      </group>
    </group>
  );
}

export function HeartViewport({ modelUrl = HEART_MODEL_URL }: { modelUrl?: string }) {
  const [mounted, setMounted] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isZoomMode, setIsZoomMode] = useState(false);

  const targetRotation = useRef({ x: 0.08, y: 0 });
  const dragStart = useRef<{ x: number; y: number } | null>(null);
  const lastTapTime = useRef(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isZoomMode) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsZoomMode(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isZoomMode]);

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    // Touch double-tap detection for mobile zoom toggle
    if (e.pointerType === 'touch') {
      const now = Date.now();
      if (now - lastTapTime.current < 300) {
        setIsZoomMode((prev) => !prev);
        lastTapTime.current = 0;
        return;
      }
      lastTapTime.current = now;
    }

    if (isZoomMode) return;
    dragStart.current = { x: e.clientX, y: e.clientY };
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (isZoomMode || !isDragging || !dragStart.current) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    dragStart.current = { x: e.clientX, y: e.clientY };

    targetRotation.current.y += dx * 0.01;
    targetRotation.current.x = THREE.MathUtils.clamp(
      targetRotation.current.x + dy * 0.008,
      -1.1,
      1.1,
    );
  };

  const endDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (isDragging) {
      setIsDragging(false);
      dragStart.current = null;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  };

  const handlePointerLeave = (e: ReactPointerEvent<HTMLDivElement>) => {
    setIsHovered(false);
    endDrag(e);
    // Leaving the box automatically exits zoom mode back to normal
    setIsZoomMode(false);
  };

  const handleDoubleClick = () => {
    setIsZoomMode((prev) => !prev);
  };

  return (
    <div
      className={`heart-viewer ${isZoomMode ? 'heart-viewer--zoom' : 'heart-viewer--rotate'} ${isDragging ? 'heart-viewer--dragging' : ''}`}
      onPointerEnter={() => setIsHovered(true)}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onPointerLeave={handlePointerLeave}
      onDoubleClick={handleDoubleClick}
      onContextMenu={(e) => e.preventDefault()}
      role="region"
      tabIndex={0}
      aria-label={
        isZoomMode
          ? 'Zoom lens active (rotation locked). Move cursor to inspect, or move outside to exit.'
          : 'Interactive 3D Human Heart. Drag to rotate, double-click or double-tap for lens zoom.'
      }
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setIsZoomMode((prev) => !prev);
        }
      }}
    >
      {mounted && (
        <Canvas
          className="heart-viewer__canvas"
          camera={{ position: [0, 0, DEFAULT_CAMERA_Z], fov: 40 }}
          dpr={[1, 2]}
          gl={{ antialias: true, alpha: true }}
        >
          <ambientLight intensity={0.85} />
          <hemisphereLight args={['#fff5eb', '#2a1212', 0.65]} />
          <directionalLight position={[3, 4, 4]} intensity={2.4} />
          <directionalLight position={[-3, -2, -3]} intensity={0.9} color="#ffb37a" />
          <Environment resolution={256} frames={1}>
            <Lightformer
              form="rect"
              intensity={2.2}
              color="#ffffff"
              position={[3, 3, 4]}
              scale={[5, 5, 1]}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={1.2}
              color="#ffb37a"
              position={[-4, -1, -2]}
              scale={[4, 4, 1]}
              target={[0, 0, 0]}
            />
          </Environment>
          <Suspense
            fallback={
              <Html center>
                <span className="heart-viewer__loading">Loading 3D Heart…</span>
              </Html>
            }
          >
            <HeartMesh
              modelUrl={modelUrl}
              isHovered={isHovered}
              isZoomMode={isZoomMode}
              targetRotation={targetRotation}
            />
          </Suspense>
        </Canvas>
      )}

      <div className="heart-viewer__hud-bottom">
        <span>
          {isZoomMode
            ? 'Move around to pan lens · Leave box or double-tap to exit'
            : 'Drag to rotate · Double-click / double-tap to zoom'}
        </span>
      </div>
    </div>
  );
}

export function HeartModelViewer({ modelUrl = HEART_MODEL_URL }: { modelUrl?: string }) {
  return (
    <section className="heart-showcase" aria-labelledby="heart-showcase-title">
      <div className="heart-showcase__grid">
        <HeartViewport modelUrl={modelUrl} />

        {/* Right: Details, Breakdown, Software & Marketplace Links */}
        <div className="heart-details">
          <div className="heart-details__header">
            <span className="builds-archive-eyebrow">Interactive 3D Asset</span>
            <h2 id="heart-showcase-title" className="heart-details__title">
              Human Heart
            </h2>
            <p className="heart-details__desc">
              Anatomically detailed 3D human heart featuring baked 2K PBR textures and a
              continuous shape-key heartbeat animation, optimized for real-time WebGL and 3D
              marketplaces.
            </p>
          </div>

          <div className="heart-details__block">
            <h3 className="heart-details__heading">What Was Done</h3>
            <ul className="heart-details__list">
              {WORK_DONE.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="heart-details__block">
            <h3 className="heart-details__heading">Software &amp; Pipeline</h3>
            <div className="heart-details__chips">
              {SOFTWARE_USED.map((sw) => (
                <span key={sw} className="heart-details__chip">
                  {sw}
                </span>
              ))}
            </div>
          </div>

          <div className="heart-details__block">
            <h3 className="heart-details__heading">Asset Specs</h3>
            <dl className="heart-details__specs">
              {HEART_SPECS.map((spec) => (
                <div key={spec.label} className="heart-details__spec-row">
                  <dt>{spec.label}</dt>
                  <dd>{spec.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="heart-details__block">
            <h3 className="heart-details__heading">3D Marketplaces</h3>
            <div className="heart-details__marketplaces">
              {MARKETPLACE_LINKS.map((mp) => (
                <a
                  key={mp.label}
                  href={mp.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="heart-details__mp-btn"
                  title={`${mp.label} (${mp.status})`}
                >
                  <span>{mp.label}</span>
                  <span className="heart-details__mp-tag">{mp.status}</span>
                  <ExternalLink size={13} />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

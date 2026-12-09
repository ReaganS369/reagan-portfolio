/** @format */

'use client';

import { Suspense, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls, useAnimations } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  Box,
  Circle,
  Expand,
  Grid3x3,
  Lamp,
  X,
  Moon,
  Move3d,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Sunset,
  type LucideIcon,
} from 'lucide-react';
import { useFocusTrap } from '@/src/hooks/useFocusTrap';
import './model-viewer.css';

/* =========================================================
   Loading: same-origin proxy → XOR unmask → GLTF parse, with progress
========================================================= */

const XOR_KEY = [0x52, 0x45, 0x41, 0x47, 0x41, 0x4e, 0x33, 0x44];

type LoadState =
  | { phase: 'loading'; progress: number | null }
  | { phase: 'error'; message: string }
  | { phase: 'ready'; gltf: GLTF; bytes: number };

async function loadModel(
  url: string,
  signal: AbortSignal,
  onProgress: (p: number | null) => void,
): Promise<{ gltf: GLTF; bytes: number }> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`The model server answered ${res.status}.`);
  const total = Number(res.headers.get('content-length')) || 0;
  let buf: Uint8Array;
  if (res.body && total) {
    const reader = res.body.getReader();
    buf = new Uint8Array(total);
    let got = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buf.set(value, got);
      got += value.length;
      onProgress(got / total);
    }
    buf = buf.subarray(0, got);
  } else {
    onProgress(null);
    buf = new Uint8Array(await res.arrayBuffer());
  }
  // Unmask in 512 KB slices, yielding between them, so a 9 MB model never
  // blocks the main thread in one long task.
  const SLICE = 512 * 1024;
  for (let start = 0; start < buf.length; start += SLICE) {
    const end = Math.min(buf.length, start + SLICE);
    for (let i = start; i < end; i++) buf[i] ^= XOR_KEY[i % XOR_KEY.length];
    if (end < buf.length) await new Promise((r) => setTimeout(r, 0));
  }
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer;
  const gltf = await new Promise<GLTF>((resolve, reject) =>
    new GLTFLoader().parse(ab, '', resolve, (e) => reject(e instanceof Error ? e : new Error('The model file could not be read.'))),
  );
  // Fit once, here, while the scene has no parent: measured later (on a
  // remount — the large viewer, StrictMode) setFromObject would read the
  // already-scaled world size and the model would grow every time.
  FIT.set(gltf, fitOf(gltf.scene));
  return { gltf, bytes: buf.byteLength };
}

type Fit = { scale: number; offset: [number, number, number] };
const FIT = new WeakMap<GLTF, Fit>();

function fitOf(scene: THREE.Object3D): Fit {
  scene.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(scene);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  return { scale: 1.75 / (Math.max(size.x, size.y, size.z) || 1), offset: center.multiplyScalar(-1).toArray() as [number, number, number] };
}

/* =========================================================
   Render modes & lighting presets
========================================================= */

export type RenderMode = 'lit' | 'clay' | 'wire' | 'normals';
export type LightPreset = 'studio' | 'warm' | 'night';

// Visitor-facing modes only: Normals is a debugging view (Reagan, Dec 2026).
const MODES: { id: RenderMode; label: string; Icon: LucideIcon }[] = [
  { id: 'lit', label: 'Final', Icon: Box },
  { id: 'clay', label: 'Clay', Icon: Circle },
  { id: 'wire', label: 'Wireframe', Icon: Grid3x3 },
];

const PRESETS: { id: LightPreset; label: string; Icon: LucideIcon }[] = [
  { id: 'studio', label: 'Studio', Icon: Lamp },
  { id: 'warm', label: 'Warm', Icon: Sunset },
  { id: 'night', label: 'Night', Icon: Moon },
];

/**
 * One icon button for a small set of options: a click steps to the next one;
 * hovering (mouse) or pressing and holding (touch) opens the labelled list.
 * The current option shows as a thin outline + dot, never a solid fill.
 */
function CycleControl<T extends string>({
  name,
  value,
  options,
  onChange,
}: {
  name: string;
  value: T;
  options: { id: T; label: string; Icon: LucideIcon }[];
  onChange: (v: T) => void;
}) {
  const [open, setOpen] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const held = useRef(false);
  const i = Math.max(0, options.findIndex((o) => o.id === value));
  const cur = options[i];
  const next = options[(i + 1) % options.length];
  const clear = () => window.clearTimeout(timer.current);
  return (
    <div
      className={`mv-ctl${open ? ' is-open' : ''}`}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setOpen(false)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
      onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
    >
      <button
        type="button"
        className="mv-ctl__btn"
        aria-label={`${name}: ${cur.label}. Activate for ${next.label}.`}
        title={`${name}: ${cur.label} (click for ${next.label})`}
        aria-expanded={open}
        onPointerDown={(e) => {
          if (e.pointerType !== 'touch') return;
          held.current = false;
          clear();
          timer.current = window.setTimeout(() => {
            held.current = true;
            setOpen(true);
          }, 450);
        }}
        onPointerUp={clear}
        onPointerCancel={clear}
        onContextMenu={(e) => e.preventDefault()}
        onClick={() => {
          if (held.current) {
            held.current = false;
            return;
          }
          onChange(next.id);
        }}
      >
        <cur.Icon size={18} aria-hidden="true" />
      </button>
      <div className="mv-ctl__menu" role="radiogroup" aria-label={name}>
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={o.id === value}
            tabIndex={open ? 0 : -1}
            className="mv-ctl__opt"
            onClick={() => {
              onChange(o.id);
              setOpen(false);
            }}
          >
            <o.Icon size={16} aria-hidden="true" />
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

const LIGHTS: Record<
  LightPreset,
  { ambient: number; key: string; keyI: number; rim: string; rimI: number; env: [string, number][] }
> = {
  studio: { ambient: 0.7, key: '#ffffff', keyI: 2.2, rim: '#ffd9b8', rimI: 0.8, env: [['#ffffff', 2.2], ['#ffe2c4', 1]] },
  warm: { ambient: 0.55, key: '#ffcf9e', keyI: 2.4, rim: '#f58a1f', rimI: 1.4, env: [['#ffb37a', 2.4], ['#df138a', 0.8]] },
  night: { ambient: 0.25, key: '#9fb7ff', keyI: 1.4, rim: '#df138a', rimI: 1.6, env: [['#7d8cff', 1.4], ['#df138a', 1.2]] },
};

/** A warm clay matcap drawn once on a canvas — no texture download. */
function makeClayMatcap() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(96, 84, 10, 128, 128, 140);
  grad.addColorStop(0, '#f4e1d0');
  grad.addColorStop(0.45, '#b98a6c');
  grad.addColorStop(0.85, '#4a2a1f');
  grad.addColorStop(1, '#1d1010');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Swaps every mesh's material for the chosen mode, keeping the originals. */
function applyMode(
  root: THREE.Object3D,
  mode: RenderMode,
  originals: WeakMap<THREE.Mesh, THREE.Material | THREE.Material[]>,
  shared: { clay?: THREE.Material; wire?: THREE.Material; normals?: THREE.Material },
) {
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    if (!originals.has(mesh)) originals.set(mesh, mesh.material);
    if (mode === 'lit') mesh.material = originals.get(mesh)!;
    else if (mode === 'clay') mesh.material = shared.clay!;
    else if (mode === 'wire') mesh.material = shared.wire!;
    else mesh.material = shared.normals!;
  });
}

function measure(root: THREE.Object3D) {
  let tris = 0;
  const mats = new Set<THREE.Material>();
  const texs = new Set<THREE.Texture>();
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const geo = mesh.geometry;
    tris += geo.index ? geo.index.count / 3 : (geo.attributes.position?.count ?? 0) / 3;
    for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
      mats.add(m);
      for (const v of Object.values(m)) if (v instanceof THREE.Texture) texs.add(v);
    }
  });
  return { tris: Math.round(tris), materials: mats.size, textures: texs.size };
}

/* =========================================================
   Scene
========================================================= */

function Model({
  gltf,
  mode,
  playing,
  onClips,
}: {
  gltf: GLTF;
  mode: RenderMode;
  playing: boolean;
  onClips: (n: number) => void;
}) {
  const group = useRef<THREE.Group>(null);
  const { actions } = useAnimations(gltf.animations, group);
  const originals = useMemo(() => new WeakMap<THREE.Mesh, THREE.Material | THREE.Material[]>(), []);
  const shared = useMemo(
    () => ({
      clay: new THREE.MeshMatcapMaterial({ matcap: makeClayMatcap() }),
      wire: new THREE.MeshBasicMaterial({ color: '#f58a1f', wireframe: true }),
      normals: new THREE.MeshNormalMaterial(),
    }),
    [],
  );
  const fit = FIT.get(gltf) ?? { scale: 1, offset: [0, 0, 0] as [number, number, number] };

  useEffect(() => applyMode(gltf.scene, mode, originals, shared), [gltf, mode, originals, shared]);
  useEffect(() => {
    const list = Object.values(actions).filter(Boolean) as THREE.AnimationAction[];
    onClips(list.length);
    list.forEach((a) => a.play());
    return () => list.forEach((a) => a.stop());
  }, [actions, onClips]);
  useEffect(() => {
    Object.values(actions).forEach((a) => a && (a.paused = !playing));
  }, [actions, playing]);
  useEffect(
    () => () => {
      shared.clay.matcap?.dispose();
      Object.values(shared).forEach((m) => m.dispose());
    },
    [shared],
  );

  return (
    <group ref={group} scale={fit.scale}>
      <group position={fit.offset}>
        <primitive object={gltf.scene} />
      </group>
    </group>
  );
}

function Lights({ preset }: { preset: LightPreset }) {
  const l = LIGHTS[preset];
  return (
    <>
      <ambientLight intensity={l.ambient} />
      <directionalLight position={[3, 4, 4]} intensity={l.keyI} color={l.key} />
      <directionalLight position={[-3, -1, -3]} intensity={l.rimI} color={l.rim} />
      <Environment key={preset} resolution={256} frames={1}>
        <Lightformer form="rect" intensity={l.env[0][1]} color={l.env[0][0]} position={[3, 3, 4]} scale={[5, 5, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={l.env[1][1]} color={l.env[1][0]} position={[-4, -1, -2]} scale={[4, 4, 1]} target={[0, 0, 0]} />
      </Environment>
    </>
  );
}

/* =========================================================
   Pointer follow — the model leans toward the mouse, no click needed
========================================================= */

/** Normalised pointer over the stage (-1..1), or null when it isn't there. */
type PointerRef = { current: { x: number; y: number } | null };

/* The same feel as the 2D card tilt (src/components/effects/Tilt.tsx):
   ≤ 6° each way, the surface under the pointer dips away (top → top tips
   back, bottom → bottom tips back, right → right side recedes), a quick
   catch-up while hovering (~120 ms there) and a slower settle on leave
   (~420 ms ease-out there). Plus a hair of parallax shift. */
const TILT_MAX = THREE.MathUtils.degToRad(6);
const TILT_SHIFT = 0.03; // scene units at the card edge
const TILT_LAMBDA_IN = 12;
const TILT_LAMBDA_OUT = 6;

function PointerFollow({ pointer, enabled, children }: { pointer: PointerRef; enabled: boolean; children: ReactNode }) {
  const group = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    const p = enabled ? pointer.current : null;
    const step = Math.min(dt, 0.1);
    const k = p ? TILT_LAMBDA_IN : TILT_LAMBDA_OUT;
    const damp = THREE.MathUtils.damp;
    g.rotation.x = damp(g.rotation.x, p ? p.y * TILT_MAX : 0, k, step);
    g.rotation.y = damp(g.rotation.y, p ? p.x * TILT_MAX : 0, k, step);
    g.position.x = damp(g.position.x, p ? p.x * TILT_SHIFT : 0, k, step);
    g.position.y = damp(g.position.y, p ? -p.y * TILT_SHIFT : 0, k, step);
  });
  return <group ref={group}>{children}</group>;
}

/* =========================================================
   Idle turn — one slow, eased turn on arrival, then still
========================================================= */

const IDLE_TURN_SECONDS = 36;

/** Turns the model once (eased in and out), then holds. Stops for good, where
    it is, as soon as the visitor hovers or drags (`stopped`). */
function IdleTurn({ stopped, children }: { stopped: boolean; children: ReactNode }) {
  const group = useRef<THREE.Group>(null);
  const t = useRef(0);
  useFrame((_, dt) => {
    const g = group.current;
    if (!g || stopped || t.current >= IDLE_TURN_SECONDS) return;
    t.current = Math.min(IDLE_TURN_SECONDS, t.current + Math.min(dt, 0.1));
    const k = t.current / IDLE_TURN_SECONDS;
    g.rotation.y = (0.5 - Math.cos(Math.PI * k) / 2) * Math.PI * 2;
  });
  return <group ref={group}>{children}</group>;
}

/* =========================================================
   Viewer
========================================================= */

const CAMERA_Z = 3.1;

export interface ModelViewerProps {
  modelUrl: string;
  title: string;
  /** Extra spec rows from the project data (shown under the measured ones). */
  specs?: { label: string; value: string }[];
  /** 'hero' = the page's first visual: auto-rotates gently, compact toolbar,
      no spec grid (the page shows the specs from data). */
  variant?: 'hero' | 'full';
}

function formatBytes(n: number) {
  return n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(2)} MB` : `${Math.round(n / 1024)} KB`;
}

export default function ModelViewer({ modelUrl, title, specs = [], variant = 'full' }: ModelViewerProps) {
  const hero = variant === 'hero';
  const dialog = useRef<HTMLDivElement>(null);
  const expandBtn = useRef<HTMLButtonElement>(null);
  const controls = useRef<OrbitControlsImpl | null>(null);
  const [state, setState] = useState<LoadState>({ phase: 'loading', progress: 0 });
  const [attempt, setAttempt] = useState(0);
  const [mode, setMode] = useState<RenderMode>('lit');
  const [preset, setPreset] = useState<LightPreset>('studio');
  // null = untouched: plays unless reduced motion is on (Play still resumes it).
  const [playPref, setPlaying] = useState<boolean | null>(null);
  const [clips, setClips] = useState(0);
  // Mouse over the stage: the model follows it and idle auto-rotate pauses.
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const [hovering, setHovering] = useState(false);
  // The "drag to rotate" hint fades for good after the first drag.
  const [dragged, setDragged] = useState(false);
  // Any hover or drag ends the idle turn for good (it doesn't resume on leave).
  const [hoveredOnce, setHoveredOnce] = useState(false);
  const interacted = hoveredOnce || dragged;
  // The large view: a modal pop-up (true browser full screen was hard to leave).
  const [modal, setModal] = useState(false);
  const [reduced, setReduced] = useState(false);
  const playing = playPref ?? !reduced;

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const ctrl = new AbortController();
    let alive = true;
    loadModel(modelUrl, ctrl.signal, (p) => alive && setState({ phase: 'loading', progress: p }))
      .then(({ gltf, bytes }) => alive && setState({ phase: 'ready', gltf, bytes }))
      .catch((e: unknown) => {
        if (!alive || (e as Error)?.name === 'AbortError') return;
        setState({ phase: 'error', message: e instanceof Error ? e.message : 'Something went wrong.' });
      });
    return () => {
      alive = false;
      ctrl.abort();
    };
  }, [modelUrl, attempt]);

  useEffect(() => {
    if (!modal) return;
    // Lock the page behind the pop-up (the page scrolls on <body>).
    const body = document.body;
    const prev = body.style.overflow;
    body.style.overflow = 'hidden';
    return () => {
      body.style.overflow = prev;
    };
  }, [modal]);
  const closeModal = useCallback(() => {
    setModal(false);
    // The opener lives on the inline card, which remounts: focus it again.
    requestAnimationFrame(() => expandBtn.current?.focus({ preventScroll: true }));
  }, []);
  useFocusTrap(dialog, modal, closeModal);

  const retry = () => {
    setState({ phase: 'loading', progress: 0 });
    setAttempt((a) => a + 1);
  };
  const reset = () => controls.current?.reset();
  const openModal = () => setModal(true);
  const onClips = useCallback((n: number) => setClips(n), []);

  const measured = useMemo(() => (state.phase === 'ready' ? measure(state.gltf.scene) : null), [state]);
  const specRows = hero
    ? []
    : measured
    ? [
        { label: 'Triangles', value: measured.tris.toLocaleString('en-US') },
        { label: 'Materials', value: String(measured.materials) },
        { label: 'Texture maps', value: String(measured.textures) },
        { label: 'Download', value: state.phase === 'ready' ? formatBytes(state.bytes) : '' },
        ...specs.filter((s) => !['Size', 'File'].includes(s.label)),
      ]
    : specs;

  // One stage, rendered either in the card or in the pop-up — never both, so
  // there is only ever one WebGL context for the model.
  const stage = (
      <div
        className={`mv__stage${modal ? ' is-full' : ''}`}
        role="region"
        aria-label={`Interactive 3D model: ${title}. It follows the pointer; drag to orbit${modal ? ', scroll to zoom' : ''}.`}
        onPointerMove={(e) => {
          if (e.pointerType === 'touch') return;
          // While a drag orbits the camera, hold the lean where it is.
          if (e.buttons) return;
          const r = e.currentTarget.getBoundingClientRect();
          const x = ((e.clientX - r.left) / r.width) * 2 - 1;
          const y = ((e.clientY - r.top) / r.height) * 2 - 1;
          pointer.current = { x: Math.max(-1, Math.min(1, x)), y: Math.max(-1, Math.min(1, y)) };
          if (!hovering) {
            setHovering(true);
            setHoveredOnce(true);
          }
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === 'touch') return;
          pointer.current = null;
          setHovering(false);
        }}
      >
        {state.phase === 'ready' && (
          <Canvas className="mv__canvas" camera={{ position: [0, 0, CAMERA_Z], fov: 40 }} dpr={[1, 2]} gl={{ antialias: true, alpha: true }}>
            <Lights preset={preset} />
            <Suspense fallback={null}>
              <PointerFollow pointer={pointer} enabled={!reduced}>
                <IdleTurn stopped={reduced || interacted}>
                  <Model gltf={state.gltf} mode={mode} playing={playing} onClips={onClips} />
                </IdleTurn>
              </PointerFollow>
            </Suspense>
            <OrbitControls
              onStart={() => setDragged(true)}
              ref={controls}
              makeDefault
              enablePan={false}
              // The wheel scrolls the page; it zooms only in full screen.
              enableZoom={modal}
              enableDamping
              dampingFactor={0.08}
              minDistance={1.4}
              maxDistance={6}
            />
          </Canvas>
        )}

        {state.phase === 'loading' && (
          <div className="mv__overlay" role="status" aria-live="polite">
            <span className="mv__msg">Loading model…</span>
            <span className="mv__bar" aria-hidden="true">
              <span
                className={`mv__bar-fill${state.progress === null ? ' is-indeterminate' : ''}`}
                style={{ transform: `scaleX(${state.progress ?? 0.35})` }}
              />
            </span>
            {state.progress !== null && <span className="mv__pct">{Math.round(state.progress * 100)}%</span>}
          </div>
        )}

        {state.phase === 'error' && (
          <div className="mv__overlay mv__overlay--error" role="alert">
            <span className="mv__msg">The 3D model didn&apos;t load.</span>
            <span className="mv__detail">{state.message}</span>
            <button type="button" className="btn btn--secondary btn--md" onClick={retry}>
              <span className="btn__icon" aria-hidden="true">
                <RefreshCw />
              </span>
              <span className="btn__label">Try again</span>
            </button>
          </div>
        )}

        {state.phase === 'ready' && (
          <>
            {/* Compact controls in the card's top-left corner. */}
            <div className="mv-ctls" role="toolbar" aria-label="3D viewer controls" aria-orientation="vertical">
              <CycleControl name="Render mode" value={mode} options={MODES} onChange={setMode} />
              <CycleControl name="Lighting" value={preset} options={PRESETS} onChange={setPreset} />
              {clips > 0 && (
                <button
                  type="button"
                  className="mv-ctl__btn"
                  onClick={() => setPlaying(!playing)}
                  aria-label={playing ? 'Pause the heartbeat' : 'Play the heartbeat'}
                  title={playing ? 'Pause the heartbeat' : 'Play the heartbeat'}
                  aria-pressed={playing}
                >
                  {playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
                </button>
              )}
              <button type="button" className="mv-ctl__btn" onClick={reset} aria-label="Reset view" title="Reset view">
                <RotateCcw size={18} aria-hidden="true" />
              </button>
              {!modal && (
                <button
                  ref={expandBtn}
                  type="button"
                  className="mv-ctl__btn"
                  onClick={openModal}
                  aria-label="Open the large viewer"
                  title="Open the large viewer"
                >
                  <Expand size={18} aria-hidden="true" />
                </button>
              )}
            </div>
            {/* A quiet, non-interactive hint; fades for good after the first drag. */}
            <span className={`mv__hint${dragged ? ' is-faded' : ''}`} aria-hidden="true">
              <Move3d size={13} /> drag to rotate
            </span>
          </>
        )}
      </div>
  );

  return (
    <div className={`mv${hero ? ' mv--hero' : ''}`}>
      {modal ? <div className="mv__stage mv__stage--placeholder" aria-hidden="true" /> : stage}
      {modal &&
        createPortal(
          <div
            className="mv-modal"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) closeModal();
            }}
          >
            <div ref={dialog} className="mv-modal__box" role="dialog" aria-modal="true" aria-label={`${title}: large 3D viewer`} tabIndex={-1}>
              {stage}
              <button type="button" className="mv-modal__close" onClick={closeModal} aria-label="Close the large viewer" title="Close (Esc)">
                <X size={22} aria-hidden="true" />
              </button>
            </div>
          </div>,
          document.body,
        )}

      {specRows.length > 0 && (
        <dl className="mv__specs" aria-label="Model specs">
          {specRows.map((s) => (
            <div key={s.label} className="mv__spec">
              <dt>{s.label}</dt>
              <dd>{s.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

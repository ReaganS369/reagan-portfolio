/** @format */

'use client';

import { Suspense, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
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
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Sunset,
  type LucideIcon,
} from 'lucide-react';
import { useFocusTrap } from '@/src/hooks/useFocusTrap';
import { fetchModelBytes } from './modelFetch';
import { scheduleUpgrade, type ModelTiers, type Tier } from './textureUpgrade';
import { AppearIn, RSMonogram } from './RSMonogram';
import { rsShownAt, syncRsStill } from './rsTiming';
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
  // Joins the download the page already started on mount (modelFetch.ts).
  // The shared bytes stay masked: unmask a copy, so a remount can reuse them.
  // The file uses EXT_texture_webp + KHR_mesh_quantization, both handled by
  // GLTFLoader itself (no decoder or WASM to set up).
  const buf = (await fetchModelBytes(url, signal, onProgress)).slice();
  // Unmask in 512 KB slices, yielding between them, so a large model never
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
  FIT.set(gltf, boundsOf(gltf.scene));
  return { gltf, bytes: buf.byteLength };
}

type Fit = { scale: number; offset: [number, number, number] };
const FIT = new WeakMap<GLTF, THREE.Box3>();

function boundsOf(scene: THREE.Object3D) {
  scene.updateMatrixWorld(true);
  return new THREE.Box3().setFromObject(scene);
}

/** What the model turns around: 'bounds' = the centre of its bounding box
    (most models); 'origin' = the model's own (0,0,0), for a model whose
    bounds are lopsided (the rat's tail), so it sits centred and turns in
    place. Either way the whole model fits in FIT_SIZE while it turns. */
export type ModelPivot = 'bounds' | 'origin';

/** How much of a wide viewer's spare width an origin-pivot model may use (see
    fitOf): more would bring the far end (the rat's tail tip) too close to the
    camera when the turn points it forward. */
const ORIGIN_WIDE_MAX = 2;

function fitOf(box: THREE.Box3 | undefined, pivot: ModelPivot, aspect = 1): Fit {
  if (!box || box.isEmpty()) return { scale: 1, offset: [0, 0, 0] };
  if (pivot === 'origin') {
    // The farthest reach from the origin: across (x, z, which the turn swings
    // round) and up (y). The camera frames FIT_SIZE in the viewer's height
    // (fittedDistance); a viewer wider than tall has that much more room
    // across, so a long, flat model (the rat side-on, its tail) fills it
    // instead of sitting small in the middle. Phones (tall viewers) gain
    // nothing: there the reach across already spans the width.
    const across = Math.max(Math.abs(box.min.x), Math.abs(box.max.x), Math.abs(box.min.z), Math.abs(box.max.z));
    const up = Math.max(Math.abs(box.min.y), Math.abs(box.max.y));
    const room = Math.min(Math.max(aspect, 1), ORIGIN_WIDE_MAX);
    return { scale: FIT_SIZE / (Math.max(2 * up, (2 * across) / room) || 1), offset: [0, 0, 0] };
  }
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  return { scale: FIT_SIZE / (Math.max(size.x, size.y, size.z) || 1), offset: center.multiplyScalar(-1).toArray() as [number, number, number] };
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
 * One icon button for a small set of options (Reagan's sketch, Dec 2026):
 * - click / tap: step to the next option;
 * - press and drag out: the options fan out to the right as petals, the one
 *   nearest the pointer lights up, and letting go picks it;
 * - resting the mouse on the button for 1.5 s also opens the fan, so each
 *   petal can simply be clicked (Reagan's pick: long enough not to pop up
 *   on a passing cursor).
 * The current option shows as a thin outline + dot, never a solid fill.
 */
// Petals sit beside the button: the middle one level with it, one above and
// one below, the middle bowing out a little so the set reads as one fan.
const FAN_X = 32; // px from the button centre to a petal's left end
const FAN_BOW = 6; // extra px the middle petal sits further out
const FAN_GAP_Y = 36; // px between petal centres
const HOVER_OPEN_MS = 1500;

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
  const [aim, setAim] = useState<number | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const petals = useRef<(HTMLButtonElement | null)[]>([]);
  const press = useRef<{ x: number; y: number; dragged: boolean; timer?: number } | null>(null);
  const hoverTimer = useRef<number | undefined>(undefined);
  const stopHover = () => window.clearTimeout(hoverTimer.current);
  useEffect(() => stopHover, []);
  const i = Math.max(0, options.findIndex((o) => o.id === value));
  const cur = options[i];
  const next = options[(i + 1) % options.length];
  const n = options.length;

  const openFan = () => setOpen(true);
  const close = () => {
    setOpen(false);
    setAim(null);
  };

  // The petal nearest the pointer, once it has left the button.
  const nearest = (x: number, y: number) => {
    const el = root.current;
    if (!el) return null;
    const b = el.getBoundingClientRect();
    if (Math.hypot(x - (b.left + b.width / 2), y - (b.top + b.height / 2)) < 26) return null;
    let best: number | null = null;
    let bestD = Infinity;
    petals.current.forEach((p, k) => {
      if (!p) return;
      const r = p.getBoundingClientRect();
      const d = Math.hypot(x - (r.left + Math.min(40, r.width / 2)), y - (r.top + r.height / 2));
      if (d < bestD) {
        bestD = d;
        best = k;
      }
    });
    return best;
  };

  return (
    <div
      ref={root}
      className={`mv-ctl${open ? ' is-open' : ''}`}
      onPointerEnter={(e) => {
        if (e.pointerType !== 'mouse' || e.buttons) return;
        stopHover();
        hoverTimer.current = window.setTimeout(openFan, HOVER_OPEN_MS);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== 'mouse') return;
        stopHover();
        if (!press.current) close();
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) close();
      }}
      onKeyDown={(e) => e.key === 'Escape' && close()}
    >
      <button
        type="button"
        className="mv-ctl__btn"
        aria-label={`${name}: ${cur.label}. Activate for ${next.label}.`}
        title={`${name}: ${cur.label} (click for ${next.label}, drag for all)`}
        aria-expanded={open}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.stopPropagation();
          stopHover();
          e.currentTarget.setPointerCapture(e.pointerId);
          const p: { x: number; y: number; dragged: boolean; timer?: number } = { x: e.clientX, y: e.clientY, dragged: false };
          // Press and hold without moving also opens the fan (touch).
          p.timer = window.setTimeout(() => {
            p.dragged = true;
            openFan();
          }, 350);
          press.current = p;
        }}
        onPointerMove={(e) => {
          const p = press.current;
          if (!p) return;
          if (!p.dragged && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 6) {
            p.dragged = true;
            window.clearTimeout(p.timer);
            openFan();
          }
          if (p.dragged) setAim(nearest(e.clientX, e.clientY));
        }}
        onPointerUp={(e) => {
          const p = press.current;
          press.current = null;
          if (!p) return;
          window.clearTimeout(p.timer);
          if (!p.dragged) {
            onChange(next.id);
            return;
          }
          const k = nearest(e.clientX, e.clientY);
          if (k !== null) onChange(options[k].id);
          if (e.pointerType !== 'mouse' || k !== null) close();
          else setAim(null);
        }}
        onPointerCancel={() => {
          if (press.current) window.clearTimeout(press.current.timer);
          press.current = null;
          close();
        }}
        onContextMenu={(e) => e.preventDefault()}
        onClick={(e) => {
          // Pointer presses are handled above; this is the keyboard path.
          if (e.detail === 0) onChange(next.id);
        }}
      >
        <cur.Icon size={18} aria-hidden="true" />
      </button>
      <div className="mv-ctl__fan" role="radiogroup" aria-label={name}>
        {options.map((o, k) => {
          const bow = n > 1 ? Math.sin((Math.PI * k) / (n - 1)) : 0;
          return (
            <button
              key={o.id}
              ref={(el) => {
                petals.current[k] = el;
              }}
              type="button"
              role="radio"
              aria-checked={o.id === value}
              tabIndex={open ? 0 : -1}
              className={`mv-ctl__opt${aim === k ? ' is-aimed' : ''}`}
              style={{
                ['--px' as string]: `${FAN_X + bow * FAN_BOW}px`,
                ['--py' as string]: `${(k - (n - 1) / 2) * FAN_GAP_Y}px`,
                ['--d' as string]: `${k * 30}ms`,
              }}
              onClick={() => {
                onChange(o.id);
                close();
              }}
            >
              <o.Icon size={16} aria-hidden="true" />
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const LIGHTS: Record<
  LightPreset,
  { ambient: number; key: string; keyI: number; rim: string; rimI: number; env: [string, number][] }
> = {
  // Studio (Reagan, Dec 2026): low-key "chiaroscuro" — a strong warm key,
  // deep shadows and a warm-white rim that lifts the heart off the dark.
  studio: { ambient: 0.35, key: '#fff4e8', keyI: 3.1, rim: '#ffe0c0', rimI: 1.8, env: [['#ffffff', 1.55], ['#ffe4ca', 0.85]] },
  // Warm (Reagan, Dec 2026): ~68% of the way from "golden hour" (W1) to
  // "ember" (W2), with the red pulled back to amber. No magenta.
  warm: { ambient: 0.32, key: '#ffbc72', keyI: 2.45, rim: '#f8a348', rimI: 2.05, env: [['#ffbb7f', 1.4], ['#d8721a', 0.85]] },
  // Night (Reagan, Dec 2026): the "blue hour" key and fill with a cyan rim on
  // the left (rim light + its env panel). No magenta.
  night: { ambient: 0.2, key: '#b8c6ff', keyI: 1.5, rim: '#5fd4ff', rimI: 2.2, env: [['#8fa2e0', 1.0], ['#3fb8e6', 1.2]] },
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

/**
 * The meshes' own (textured) materials, recorded the first time each mesh is
 * seen. Module-level on purpose: the gltf scene outlives the Canvas, which
 * remounts when the large viewer opens or closes (and under StrictMode / HMR).
 * A per-mount map recorded the clay or wire stand-in as the "original", so
 * Final then brought clay back.
 */
const ORIGINALS = new WeakMap<THREE.Mesh, THREE.Material | THREE.Material[]>();
/** Every clay / wire / normals stand-in ever made — never an original. */
const STAND_INS = new WeakSet<THREE.Material>();

function isStandIn(m: THREE.Material | THREE.Material[]) {
  return (Array.isArray(m) ? m : [m]).some((x) => STAND_INS.has(x));
}

/** Swaps every mesh's material for the chosen mode, keeping the originals. */
function applyMode(
  root: THREE.Object3D,
  mode: RenderMode,
  shared: { clay?: THREE.Material; wire?: THREE.Material; normals?: THREE.Material },
) {
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    if (!ORIGINALS.has(mesh) && !isStandIn(mesh.material)) ORIGINALS.set(mesh, mesh.material);
    const original = ORIGINALS.get(mesh);
    if (mode === 'lit') {
      if (original) mesh.material = original;
    }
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
  hiddenNodes,
  tiers,
  tier,
  pivot = 'bounds',
}: {
  gltf: GLTF;
  mode: RenderMode;
  playing: boolean;
  onClips: (n: number) => void;
  /** Node names switched off by the layer toggles (ModelViewerProps.layers). */
  hiddenNodes?: string[];
  /** The model's texture tiers and the one it was loaded with: sharper maps
      are swapped in later on a better connection (textureUpgrade.ts). */
  tiers?: ModelTiers;
  tier?: Tier;
  pivot?: ModelPivot;
}) {
  const group = useRef<THREE.Group>(null);
  const { actions } = useAnimations(gltf.animations, group);
  // Per mount (disposed on unmount), but registered as stand-ins so they can
  // never be mistaken for a mesh's own material by a later mount.
  const shared = useMemo(() => {
    const m = {
      clay: new THREE.MeshMatcapMaterial({ matcap: makeClayMatcap() }),
      wire: new THREE.MeshBasicMaterial({ color: '#f58a1f', wireframe: true }),
      normals: new THREE.MeshNormalMaterial(),
    };
    Object.values(m).forEach((x) => STAND_INS.add(x));
    return m;
  }, []);
  // the viewer's shape only matters to an origin-pivot fit (fitOf)
  const aspect = useThree((st) => (pivot === 'origin' ? Math.round((st.size.width / Math.max(st.size.height, 1)) * 20) / 20 : 1));
  const fit = useMemo(() => fitOf(FIT.get(gltf), pivot, aspect), [gltf, pivot, aspect]);

  useEffect(() => applyMode(gltf.scene, mode, shared), [gltf, mode, shared]);
  const invalidate = useThree((st) => st.invalidate);
  useEffect(() => {
    if (!tiers || !tier) return;
    // the model's own materials, even while a clay / wire stand-in is shown
    const own = () => {
      const list: (THREE.Material | THREE.Material[])[] = [];
      gltf.scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        const m = ORIGINALS.get(mesh) ?? (isStandIn(mesh.material) ? undefined : mesh.material);
        if (m) list.push(m);
      });
      return list;
    };
    return scheduleUpgrade(gltf.scene, own, tiers, tier, () => invalidate());
  }, [gltf, tiers, tier, invalidate]);
  const hiddenKey = hiddenNodes?.join('|') ?? '';
  useEffect(() => {
    if (!hiddenKey && !hiddenNodes) return;
    const off = new Set(hiddenKey ? hiddenKey.split('|') : []);
    gltf.scene.traverse((o) => {
      if (o.name && o !== gltf.scene) o.visible = !off.has(o.name);
    });
  }, [gltf, hiddenKey, hiddenNodes]);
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
   Idle turn — one slow, eased turn on arrival; after any hover or
   drag, it picks up again from where it was once things go quiet
========================================================= */

const IDLE_TURN_SECONDS = 36;
/** Quiet time (no hover, no drag) before the turn picks up again. */
const IDLE_RESUME_MS = 5000;
/** The resumed turn's speed: one revolution every IDLE_TURN_SECONDS. */
const IDLE_SPEED = (Math.PI * 2) / IDLE_TURN_SECONDS;
/** Ease-in of the resumed turn: ~98% of full speed after about a second. */
const IDLE_EASE_LAMBDA = 4;
/** Reset eases the model back to the front over this long (no snap). */
const RESET_SECONDS = 0.5;

/** Before any interaction (`lastTouch` null): turns the model once, eased in
    and out, then holds. While `held` (hovered or dragged) it stands still
    where it is. Once `lastTouch` is IDLE_RESUME_MS old and nothing holds it,
    it turns again, continuously, from its current angle, easing up to speed.
    `disabled` (reduced motion, large viewer) means it never turns.
    Each new `resetKey` (the Reset button) eases the model back to the front
    over RESET_SECONDS, even while hovered; the turn then waits the usual 5 s. */
function IdleTurn({
  disabled,
  held,
  lastTouch,
  resetKey,
  children,
}: {
  disabled: boolean;
  held: boolean;
  lastTouch: { current: number | null };
  resetKey: number;
  children: ReactNode;
}) {
  const group = useRef<THREE.Group>(null);
  const t = useRef(0);
  const speed = useRef(0);
  const seenReset = useRef(resetKey);
  // An eased return to the front in progress: start angle and elapsed time.
  const back = useRef<{ from: number; t: number } | null>(null);
  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    const step = Math.min(dt, 0.1);
    if (resetKey !== seenReset.current) {
      seenReset.current = resetKey;
      speed.current = 0;
      // The shortest way home: the current angle wrapped to (-π, π].
      const twoPi = Math.PI * 2;
      const from = ((((g.rotation.y + Math.PI) % twoPi) + twoPi) % twoPi) - Math.PI;
      if (disabled) g.rotation.y = 0;
      else back.current = { from, t: 0 };
    }
    if (back.current) {
      const b = back.current;
      b.t = Math.min(RESET_SECONDS, b.t + step);
      const k = b.t / RESET_SECONDS;
      g.rotation.y = b.from * (1 - (0.5 - Math.cos(Math.PI * k) / 2));
      if (b.t >= RESET_SECONDS) back.current = null;
      return;
    }
    if (disabled || held) {
      speed.current = 0;
      return;
    }
    if (lastTouch.current === null) {
      if (t.current >= IDLE_TURN_SECONDS) return;
      t.current = Math.min(IDLE_TURN_SECONDS, t.current + step);
      const k = t.current / IDLE_TURN_SECONDS;
      g.rotation.y = (0.5 - Math.cos(Math.PI * k) / 2) * Math.PI * 2;
      return;
    }
    if (performance.now() - lastTouch.current < IDLE_RESUME_MS) {
      speed.current = 0;
      return;
    }
    speed.current = THREE.MathUtils.damp(speed.current, IDLE_SPEED, IDLE_EASE_LAMBDA, step);
    // Wrapping at a full turn is the same orientation, so it never shows.
    g.rotation.y = (g.rotation.y + speed.current * step) % (Math.PI * 2);
  });
  return <group ref={group}>{children}</group>;
}

/* =========================================================
   Camera guard - zoom right up to the surface, never through it
========================================================= */

const SURFACE_GAP = 0.18; // scene units kept between the camera and the skin
// Scratch objects, reused every frame (only one viewer canvas exists at a time).
const GUARD_RAY = new THREE.Raycaster();
const GUARD_DIR = new THREE.Vector3();

/** Each frame, checks the path the camera just moved along (zoom or orbit);
    if it crossed the model's surface, the camera stops just short of it. */
function CameraGuard({ model }: { model: THREE.Object3D }) {
  const prev = useRef<THREE.Vector3 | null>(null);
  useFrame(({ camera }) => {
    const ray = GUARD_RAY;
    const dir = GUARD_DIR;
    const cur = camera.position;
    if (!prev.current) {
      prev.current = cur.clone();
      return;
    }
    dir.subVectors(cur, prev.current);
    const len = dir.length();
    if (len > 1e-6) {
      dir.divideScalar(len);
      ray.set(prev.current, dir);
      ray.far = len + SURFACE_GAP;
      const hit = ray.intersectObject(model, true)[0];
      if (hit) cur.copy(prev.current).addScaledVector(dir, Math.max(0, hit.distance - SURFACE_GAP));
    }
    prev.current.copy(cur);
  });
  return null;
}

/* =========================================================
   Spring back - the view always returns to the front (Reagan, Dec 2026)
========================================================= */

/** The model is fitted to this many units on its longest side (fitOf). */
const FIT_SIZE = 1.75;
/** Breathing room around the heart in the large viewer's rest view. */
const REST_MARGIN = 1.06;

/** Camera distance at which the whole fitted model fills the frame: its
    height fits the vertical fov and, on a viewer narrower than it is tall,
    its width fits the horizontal fov too — nothing cut off. */
function fittedDistance(fovDeg: number, aspect: number) {
  const half = (FIT_SIZE / 2) * REST_MARGIN;
  const tanV = Math.tan(THREE.MathUtils.degToRad(fovDeg) / 2);
  return Math.max(half / tanV, half / (tanV * Math.max(aspect, 1e-3)));
}
const ZOOM_IDLE_MS = 3000;
const SPRING_LAMBDA = 5; // the rotation's ease back to the front
const ZOOM_LAMBDA = 3; // the slower glide back out after 3 s of nothing
const FRONT = new THREE.Vector3(0, 0, 1);
const SPRING_DIR = new THREE.Vector3();

/** Large viewer: the heart stays where it was turned and zoomed; after 3 s of
    no dragging or zooming it glides back to the front at the fitted distance
    (the whole heart in view, recomputed when the viewer resizes). */
function SpringBack() {
  const controls = useThree((s) => s.controls) as OrbitControlsImpl | null;
  const size = useThree((s) => s.size);
  const fov = useThree((s) => (s.camera as THREE.PerspectiveCamera).fov ?? 40);
  const restDist = fittedDistance(fov, size.width / Math.max(size.height, 1));
  const held = useRef(false);
  const lastTouch = useRef(0);
  useEffect(() => {
    if (!controls) return;
    const start = () => {
      held.current = true;
    };
    const end = () => {
      held.current = false;
      lastTouch.current = performance.now();
    };
    // The wheel fires start/end too, so a zoom also restarts the 3 s wait.
    // ('change' would not do: our own easing fires it every frame.)
    controls.addEventListener('start', start);
    controls.addEventListener('end', end);
    return () => {
      controls.removeEventListener('start', start);
      controls.removeEventListener('end', end);
    };
  }, [controls]);
  useFrame(({ camera }, dt) => {
    if (!controls || held.current) return;
    const step = Math.min(dt, 0.1);
    const t = controls.target;
    const dir = SPRING_DIR.subVectors(camera.position, t);
    let dist = dir.length();
    if (dist < 1e-6) return;
    dir.divideScalar(dist);
    const idle = performance.now() - lastTouch.current > ZOOM_IDLE_MS;
    if (!idle) return;
    const k = 1 - Math.exp(-SPRING_LAMBDA * step);
    const settled = dir.distanceTo(FRONT) < 1e-4 && t.lengthSq() < 1e-8 && (!idle || Math.abs(dist - restDist) < 1e-4);
    if (settled) return;
    dir.lerp(FRONT, k).normalize();
    t.lerp(new THREE.Vector3(), k);
    if (idle) dist = THREE.MathUtils.damp(dist, restDist, ZOOM_LAMBDA, step);
    camera.position.copy(t).addScaledVector(dir, dist);
    camera.lookAt(t);
  });
  return null;
}

/** Calls `onDrawn` once the scene has rendered two frames (the model's
    textures are on the GPU and its first frame is on screen). */
function OnDrawn({ onDrawn }: { onDrawn: () => void }) {
  const frames = useRef(0);
  useFrame(() => {
    frames.current += 1;
    if (frames.current === 3) onDrawn();
  });
  return null;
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
  /** A still of the model (ModelHero's poster): shown over the stage until
      the model's first frame has drawn, then faded out. With it the viewer
      skips the RS intro and the model's appear-in, so the model draws in the
      poster's exact pose and nothing jumps. */
  poster?: ReactNode;
  /** Optional see-through layers (a cut-away model): each toggle shows or
      hides the glTF nodes it names. Node names as GLTFLoader gives them. */
  layers?: { label: string; nodes: string[] }[];
  /** What the play button plays, for its label ("the heartbeat"). */
  animationLabel?: string;
  /** Texture tiers and the one this model URL is (see textureUpgrade.ts). */
  tiers?: ModelTiers;
  tier?: Tier;
  /** What the model turns around (ModelPivot); default 'bounds'. */
  pivot?: ModelPivot;
}

const noopSubscribe = () => () => {};

function formatBytes(n: number) {
  return n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(2)} MB` : `${Math.round(n / 1024)} KB`;
}

export default function ModelViewer({
  modelUrl,
  title,
  specs = [],
  variant = 'full',
  poster,
  layers,
  animationLabel = 'the heartbeat',
  tiers,
  tier,
  pivot,
}: ModelViewerProps) {
  const [layersOff, setLayersOff] = useState<string[]>([]);
  const hiddenNodes = useMemo(
    () => (layers ?? []).filter((l) => layersOff.includes(l.label)).flatMap((l) => l.nodes),
    [layers, layersOff],
  );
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
  // the model's animation clips; null until it has mounted and reported them
  const [clips, setClips] = useState<number | null>(null);
  // Mouse over the stage: the model follows it and idle auto-rotate pauses.
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const [hovering, setHovering] = useState(false);
  // A drag (or wheel zoom) in progress on the controls.
  const [dragging, setDragging] = useState(false);
  // When the visitor last hovered or dragged (null = never). The card's idle
  // turn holds while hovered or dragged and picks up again 5 s after this.
  const lastTouch = useRef<number | null>(null);
  const touch = () => {
    lastTouch.current = performance.now();
  };
  // The large view: a modal pop-up (true browser full screen was hard to leave).
  const [modal, setModal] = useState(false);
  const [reduced, setReduced] = useState(false);
  const playing = playPref ?? !reduced;
  // The RS monogram stands in while the model loads; the model comes in once it has left.
  const [monoGone, setMonoGone] = useState(!!poster);
  // Poster: 'on' until the model has drawn, then 'out' (fading), then gone.
  const [posterPhase, setPosterPhase] = useState<'on' | 'out' | 'gone'>(poster ? 'on' : 'gone');
  const onDrawn = useCallback(() => setPosterPhase((p) => (p === 'on' ? 'out' : p)), []);
  useEffect(() => {
    if (posterPhase !== 'out') return;
    const id = window.setTimeout(() => setPosterPhase('gone'), 400);
    return () => window.clearTimeout(id);
  }, [posterPhase]);
  const modelShown = state.phase === 'ready' && monoGone;
  // The loading card showed the RS still (rsTiming): the live RS takes over in
  // its pose, and the still stays up until the live one has drawn (rsLive).
  const [handover] = useState(() => rsShownAt() !== null);
  const [rsLive, setRsLive] = useState(false);
  // This stage shows the still until the live RS draws, and the controls come
  // in during the reveal: put both on the RS clock.
  const stageRef = useCallback((el: HTMLDivElement | null) => syncRsStill(el), []);
  // The side controls wait for the viewer: never in the server HTML (they'd
  // show as a bare icon column before the page is live), and over a poster
  // only once the model itself is ready.
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const controlsReady = hydrated && (!poster || state.phase === 'ready');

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
  // Reset = the whole start view: camera home, and (on the card) the model
  // eased back to the front; the 5 s wait before it turns again restarts.
  const [resetKey, setResetKey] = useState(0);
  const reset = () => {
    controls.current?.reset();
    setResetKey((k) => k + 1);
    touch();
  };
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
        data-model-shown={modelShown ? 'true' : undefined}
        data-rs={poster ? 'off' : monoGone ? undefined : !handover ? 'enter' : rsLive ? 'live' : 'handover'}
        ref={stageRef}
        role="region"
        aria-label={`Interactive 3D model: ${title}. It follows the pointer; drag to orbit, scroll to zoom.`}
        onPointerMove={(e) => {
          if (e.pointerType === 'touch') return;
          // While a drag orbits the camera, hold the lean where it is.
          if (e.buttons) return;
          const r = e.currentTarget.getBoundingClientRect();
          const x = ((e.clientX - r.left) / r.width) * 2 - 1;
          const y = ((e.clientY - r.top) / r.height) * 2 - 1;
          pointer.current = { x: Math.max(-1, Math.min(1, x)), y: Math.max(-1, Math.min(1, y)) };
          touch();
          if (!hovering) setHovering(true);
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === 'touch') return;
          pointer.current = null;
          touch();
          setHovering(false);
        }}
      >
        {state.phase !== 'error' && (
          <Canvas className="mv__canvas" camera={{ position: [0, 0, CAMERA_Z], fov: 40, near: 0.01 }} dpr={[1, 2]} gl={{ antialias: true, alpha: true }}>
            <Lights preset={preset} />
            {/* the "default model" while the real one downloads: the RS monogram, in the same scene */}
            {!monoGone && (
              <RSMonogram
                exiting={state.phase === 'ready'}
                reduced={reduced}
                onGone={() => setMonoGone(true)}
                onLive={() => setRsLive(true)}
              />
            )}
            {modelShown && (
              <Suspense fallback={null}>
                <PointerFollow pointer={pointer} enabled={!reduced && !modal}>
                  <IdleTurn disabled={reduced || modal} held={hovering || dragging} lastTouch={lastTouch} resetKey={resetKey}>
                    <AppearIn reduced={reduced || !!poster}>
                      <Model
                        gltf={state.gltf}
                        mode={mode}
                        playing={playing}
                        onClips={onClips}
                        hiddenNodes={layers ? hiddenNodes : undefined}
                        tiers={tiers}
                        tier={tier}
                        pivot={pivot}
                      />
                    </AppearIn>
                  </IdleTurn>
                </PointerFollow>
              </Suspense>
            )}
            <OrbitControls
              onStart={() => {
                setDragging(true);
                touch();
              }}
              onEnd={() => {
                setDragging(false);
                touch();
              }}
              ref={controls}
              makeDefault
              enablePan={false}
              // Both views zoom (Reagan, Dec 2026): the card within its old
              // range, the large viewer right up to the surface.
              enableZoom
              enableDamping
              dampingFactor={0.08}
              // Zoom goes straight into the centre, close enough to read the
              // surface detail; CameraGuard stops it at the skin (Reagan, Dec 2026).
              zoomSpeed={1.2}
              minDistance={modal ? 0.25 : 1.4}
              maxDistance={6}
            />
            {/* Large viewer only; the page card keeps its plain free drag. */}
            {modal && <SpringBack />}
            {state.phase === 'ready' && <CameraGuard model={state.gltf.scene} />}
            {modelShown && posterPhase === 'on' && <OnDrawn onDrawn={onDrawn} />}
          </Canvas>
        )}

        {poster && posterPhase !== 'gone' && (
          <div className={`mv-poster${posterPhase === 'out' ? ' is-out' : ''}`} aria-hidden="true">
            {poster}
          </div>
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

        {state.phase !== 'error' && controlsReady && (
          <>
            {/* Compact controls in the card's top-left corner, coming in one by
                one during the RS reveal (model-viewer.css, on the RS clock). */}
            <div className="mv-ctls" role="toolbar" aria-label="3D viewer controls" aria-orientation="vertical">
              <CycleControl name="Render mode" value={mode} options={MODES} onChange={setMode} />
              <CycleControl name="Lighting" value={preset} options={PRESETS} onChange={setPreset} />
              {/* the heartbeat button: kept until the model reports no clips, so the column doesn't jump */}
              {clips !== 0 && (
                <button
                  type="button"
                  className="mv-ctl__btn"
                  onClick={() => setPlaying(!playing)}
                  aria-label={playing ? `Pause ${animationLabel}` : `Play ${animationLabel}`}
                  title={playing ? `Pause ${animationLabel}` : `Play ${animationLabel}`}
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

      {layers && layers.length > 0 && (
        <div className="mv-layers" role="group" aria-label="Layers: show or hide each one">
          {layers.map((l) => {
            const on = !layersOff.includes(l.label);
            return (
              <button
                key={l.label}
                type="button"
                className="mv-layers__btn"
                aria-pressed={on}
                onClick={() =>
                  setLayersOff((off) => {
                    const next = on ? [...off, l.label] : off.filter((x) => x !== l.label);
                    // never an empty viewer: switching the last one off shows them all again
                    return next.length >= layers.length ? [] : next;
                  })
                }
              >
                <span className="mv-layers__box" aria-hidden="true" />
                {l.label}
              </button>
            );
          })}
        </div>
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

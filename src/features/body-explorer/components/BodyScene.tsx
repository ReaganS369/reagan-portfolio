/** @format */

'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Environment, Html, Lightformer, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import {
  BRAIN_MIRROR,
  BRAIN_REGIONS,
  BRAIN_SIZE,
  REGION_BY_ID,
} from '@/src/features/brain-skills/data/brainRegions';
import { allocateRegions } from '@/src/features/brain-skills/lib/allocateRegions';
import type { MindIndex } from '@/src/features/brain-skills/lib/mindIndex';
import { HEART_MODEL_URL } from '@/src/lib/storage';
import type { OrganId, PartId } from '../data/bodyMap';
import { locateNode, type BodyAt, type BodyModel } from '../lib/bodyTree';
import { listenHeart, loadHeart } from '../lib/heartModel';
import type { Box, PaperFigure, PaperLayer } from '../lib/paperCut';

/* =========================================================
   The 3D body: paper layers of the T-posed character spaced out in depth,
   the paper-cut brain inside the head, the heart and lungs inside the chest.
========================================================= */

export interface Palette {
  primary: string;
  dark: string;
  light: string;
  border: string;
  paper: [string, string, string, string];
  lit: string;
  fold: string;
  edge: string;
}

export interface BodySceneProps {
  figure: PaperFigure;
  model: BodyModel;
  index: MindIndex;
  at: BodyAt;
  hover: string | null;
  onHover: (id: string | null) => void;
  onGo: (at: BodyAt) => void;
  palette: Palette;
  reducedMotion: boolean;
  compact: boolean;
}

/** Figure height in world units. */
const FIG_H = 3;
const FOV = 32;
/** Paper edge under each layer, in rig units (down and to the right, like the 2D art). */
const EDGE = { x: 3, y: 5 };

type Frame = { x: number; y: number; z: number; w: number; h: number };

/* ---------------- world mapping ---------------- */

function useWorld(figure: PaperFigure) {
  return useMemo(() => {
    const b = figure.bounds;
    const s = FIG_H / b.h;
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h / 2;
    const frame = (box: Box, z = 0, grow = 1): Frame => ({
      x: (box.x + box.w / 2 - cx) * s,
      y: -(box.y + box.h / 2 - cy) * s,
      z,
      w: box.w * s * grow,
      h: box.h * s * grow,
    });
    return { s, frame };
  }, [figure]);
}

/* ---------------- shaders: solid paper edge / rim from a layer's alpha ---------------- */

const SOLID_VERT = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const SOLID_FRAG = /* glsl */ `
uniform sampler2D map; uniform vec3 color; uniform float opacity;
varying vec2 vUv;
void main() {
  float a = texture2D(map, vUv).a * opacity;
  if (a < 0.01) discard;
  gl_FragColor = vec4(color, a);
  #include <colorspace_fragment>
}`;

function solidMaterial(map: THREE.Texture, color: string, opacity: number) {
  return new THREE.ShaderMaterial({
    uniforms: { map: { value: map }, color: { value: new THREE.Color(color) }, opacity: { value: opacity } },
    vertexShader: SOLID_VERT,
    fragmentShader: SOLID_FRAG,
    transparent: true,
    depthWrite: false,
  });
}

/** Moves `v` toward `to` at a frame-rate independent rate; reports whether it is still moving. */
function approach(v: number, to: number, dt: number, rate = 8) {
  const next = v + (to - v) * (1 - Math.exp(-rate * dt));
  return Math.abs(next - to) < 0.002 ? to : next;
}

/* =========================================================
   Paper body
========================================================= */

interface LayerProps {
  layer: PaperLayer;
  frame: Frame;
  edge: { x: number; y: number };
  palette: Palette;
  opacity: number;
  rim: number;
  order: number;
  reveal: boolean;
}

function PaperLayerMesh({ layer, frame, edge, palette, opacity, rim, order, reveal }: LayerProps) {
  const invalidate = useThree((s) => s.invalidate);
  const mats = useMemo(() => {
    const map = new THREE.CanvasTexture(layer.canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    const art = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false });
    return { map, art, edge: solidMaterial(map, palette.dark, 0.85), rim: solidMaterial(map, palette.primary, 0) };
  }, [layer, palette]);
  useEffect(
    () => () => {
      mats.map.dispose();
      mats.art.dispose();
      mats.edge.dispose();
      mats.rim.dispose();
    },
    [mats],
  );

  const group = useRef<THREE.Group>(null);
  // the materials are changed through the meshes that hold them
  const artMesh = useRef<THREE.Mesh>(null);
  const edgeMesh = useRef<THREE.Mesh>(null);
  const rimMesh = useRef<THREE.Mesh>(null);
  // the paper settles into place from further apart
  const spread = useRef(reveal ? 4 : 1);
  useFrame((_, dt) => {
    const art = artMesh.current?.material as THREE.MeshBasicMaterial | undefined;
    const edgeMat = edgeMesh.current?.material as THREE.ShaderMaterial | undefined;
    const rimMat = rimMesh.current?.material as THREE.ShaderMaterial | undefined;
    if (!art || !edgeMat || !rimMat) return;
    let moving = false;
    const o = approach(art.opacity, opacity, dt);
    if (o !== art.opacity) moving = true;
    art.opacity = o;
    edgeMat.uniforms.opacity.value = 0.85 * o;
    const was = rimMat.uniforms.opacity.value as number;
    const r = approach(was, rim, dt, 10);
    if (r !== was) moving = true;
    rimMat.uniforms.opacity.value = r;
    const sp = approach(spread.current, 1, dt, 3);
    if (sp !== spread.current) moving = true;
    spread.current = sp;
    if (group.current) group.current.position.z = frame.z * sp;
    if (moving) invalidate();
  });

  const w = frame.w;
  const h = frame.h;
  return (
    <group ref={group} position={[frame.x, frame.y, frame.z]}>
      <mesh ref={rimMesh} renderOrder={order * 3} position={[0, 0, -0.006]} scale={[1.045, 1.03, 1]} material={mats.rim}>
        <planeGeometry args={[w, h]} />
      </mesh>
      <mesh ref={edgeMesh} renderOrder={order * 3 + 1} position={[edge.x, -edge.y, -0.003]} material={mats.edge}>
        <planeGeometry args={[w, h]} />
      </mesh>
      <mesh ref={artMesh} renderOrder={order * 3 + 2} material={mats.art}>
        <planeGeometry args={[w, h]} />
      </mesh>
    </group>
  );
}

/* =========================================================
   Paper-cut brain (the brain explorer's regions, cut from thick paper)
========================================================= */

const svgShapes = (() => {
  let loader: SVGLoader | null = null;
  return (d: string) => {
    loader ??= new SVGLoader();
    const data = loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`);
    return data.paths.flatMap((p) => p.toShapes());
  };
})();

const MIRROR = (() => {
  const m = /matrix\(([^)]+)\)/.exec(BRAIN_MIRROR)?.[1].split(/[\s,]+/).map(Number) ?? [-1, 0, 0, 1, BRAIN_SIZE.width, 0];
  return new THREE.Matrix4().set(m[0], m[2], 0, m[4], m[1], m[3], 0, m[5], 0, 0, 1, 0, 0, 0, 0, 1);
})();

const BRAIN_DEPTH = 16;

function useBrainGeometry() {
  return useMemo(
    () =>
      BRAIN_REGIONS.map((r) => {
        const body = new THREE.ExtrudeGeometry(svgShapes(r.d), { depth: BRAIN_DEPTH, bevelEnabled: false, curveSegments: 5 });
        const marks = (d: string) => {
          const g = new THREE.ShapeGeometry(svgShapes(d), 4);
          if (r.mirrored) g.applyMatrix4(MIRROR);
          g.translate(0, 0, BRAIN_DEPTH + 0.6);
          return g;
        };
        return { region: r, body, folds: marks(r.folds), crowns: marks(r.crowns) };
      }),
    [],
  );
}

interface BrainProps {
  frame: Frame;
  nodes: MindIndex['roots'];
  focusId: string | null;
  hoverId: string | null;
  onPick: (id: string) => void;
  onHover: (id: string | null) => void;
  palette: Palette;
  showLabels: boolean;
  visible: boolean;
}

function PaperBrain({ frame, nodes, focusId, hoverId, onPick, onHover, palette, showLabels, visible }: BrainProps) {
  const invalidate = useThree((s) => s.invalidate);
  const geo = useBrainGeometry();
  useEffect(
    () => () =>
      geo.forEach((g) => {
        g.body.dispose();
        g.folds.dispose();
        g.crowns.dispose();
      }),
    [geo],
  );
  const alloc = useMemo(() => allocateRegions(nodes), [nodes]);
  const mats = useMemo(() => {
    const side = THREE.DoubleSide;
    return {
      paper: palette.paper.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.92, side })),
      edge: new THREE.MeshStandardMaterial({ color: palette.edge, roughness: 1, side }),
      lit: new THREE.MeshStandardMaterial({ color: palette.lit, roughness: 0.9, side }),
      hot: new THREE.MeshStandardMaterial({
        color: new THREE.Color(palette.paper[0]).lerp(new THREE.Color(palette.lit), 0.55),
        roughness: 0.9,
        side,
      }),
      fold: new THREE.MeshBasicMaterial({ color: palette.fold, side }),
      crown: new THREE.MeshBasicMaterial({ color: palette.lit, transparent: true, opacity: 0.55, side }),
    };
  }, [palette]);
  useEffect(
    () => () => {
      [...mats.paper, mats.edge, mats.lit, mats.hot, mats.fold, mats.crown].forEach((m) => m.dispose());
    },
    [mats],
  );

  const k = frame.w / BRAIN_SIZE.width;
  const group = useRef<THREE.Group>(null);
  const lifts = useRef<Map<string, THREE.Group>>(new Map());
  const grow = useRef(0);

  useFrame((_, dt) => {
    let moving = false;
    const g = approach(grow.current, visible ? 1 : 0, dt, 6);
    if (g !== grow.current) moving = true;
    grow.current = g;
    if (group.current) {
      group.current.visible = g > 0.01;
      const sc = k * (0.55 + 0.45 * g);
      group.current.scale.set(sc, -sc, sc);
    }
    for (const [regionId, obj] of lifts.current) {
      const owner = alloc.ownerByRegion.get(regionId);
      const up = owner && (owner.id === focusId ? 22 : owner.id === hoverId ? 10 : 0);
      const z = approach(obj.position.z, up || 0, dt, 10);
      if (z !== obj.position.z) moving = true;
      obj.position.z = z;
    }
    if (moving) invalidate();
  });

  // one tag per skill, on whichever of its regions keeps it furthest from the
  // tags already placed, so neighbouring names do not sit on top of each other
  const labels = useMemo(() => {
    const out: { id: string; name: string; x: number; y: number }[] = [];
    const owned = nodes
      .map((n) => ({ n, pts: (alloc.regionsByNode.get(n.id) ?? []).map((id) => REGION_BY_ID.get(id)!.anchor) }))
      .filter((o) => o.pts.length)
      .sort((a, b) => a.pts.length - b.pts.length);
    for (const { n, pts } of owned) {
      let best = pts[0];
      let bestD = -1;
      for (const p of pts) {
        const d = out.length ? Math.min(...out.map((o) => Math.hypot((o.x - p.x) * 0.5, o.y - p.y))) : 0;
        if (d > bestD) {
          bestD = d;
          best = p;
        }
      }
      out.push({ id: n.id, name: n.name, x: best.x, y: best.y });
    }
    // then push apart any tags that still overlap (sizes estimated in brain
    // units at the head view: about 11 per letter, 40 tall)
    const CH = 11;
    const TAG_H = 40;
    for (let pass = 0; pass < 24; pass++) {
      let moved = false;
      for (let i = 0; i < out.length; i++) {
        for (let j = i + 1; j < out.length; j++) {
          const a = out[i];
          const b = out[j];
          const ox = ((a.name.length + b.name.length) * CH) / 2 + 24 - Math.abs(a.x - b.x);
          const oy = TAG_H - Math.abs(a.y - b.y);
          if (ox <= 0 || oy <= 0) continue;
          const dir = a.y <= b.y ? 1 : -1;
          a.y -= (dir * oy) / 2;
          b.y += (dir * oy) / 2;
          moved = true;
        }
      }
      if (!moved) break;
    }
    return out;
  }, [nodes, alloc]);

  const pick = (e: ThreeEvent<MouseEvent>, id: string | undefined) => {
    e.stopPropagation();
    if (e.delta > 8 || !id) return;
    onPick(id);
  };

  return (
    <group position={[frame.x, frame.y, frame.z]} rotation={[-0.18, 0, 0]}>
      <group ref={group} position={[0, 0, 0]}>
        <group position={[-BRAIN_SIZE.width / 2, -BRAIN_SIZE.height / 2, 0]}>
          {geo.map(({ region, body, folds, crowns }) => {
            const owner = alloc.ownerByRegion.get(region.id);
            const tone = owner ? (alloc.toneByNode.get(owner.id) ?? 0) : 0;
            const active = owner && (owner.id === focusId || owner.id === hoverId);
            const face = owner?.id === focusId ? mats.lit : active ? mats.hot : mats.paper[tone % 4];
            return (
              <group
                key={region.id}
                ref={(el) => {
                  if (el) lifts.current.set(region.id, el);
                  else lifts.current.delete(region.id);
                }}
                onClick={(e) => pick(e, owner?.id)}
                onPointerOver={(e) => {
                  e.stopPropagation();
                  onHover(owner?.id ?? null);
                }}
                onPointerOut={() => onHover(null)}
              >
                <mesh geometry={body} material={[face, mats.edge]} />
                <mesh geometry={folds} material={mats.fold} />
                <mesh geometry={crowns} material={mats.crown} />
              </group>
            );
          })}
          {visible &&
            labels
              .filter((l) => showLabels || l.id === focusId || l.id === hoverId)
              .map((l) => (
                <Html key={l.id} position={[l.x, l.y, BRAIN_DEPTH + 30]} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
                  <span className={`bx-tag${l.id === focusId ? ' is-focus' : ''}`}>{l.name}</span>
                </Html>
              ))}
        </group>
      </group>
    </group>
  );
}

/* =========================================================
   Chest organs: the real heart model, paper-cut lungs
========================================================= */

function lungShape(mirror: boolean) {
  const f = mirror ? -1 : 1;
  const s = new THREE.Shape();
  s.moveTo(0.3 * f, 0.85);
  s.bezierCurveTo(-0.15 * f, 0.78, -0.5 * f, 0.15, -0.46 * f, -0.55);
  s.bezierCurveTo(-0.44 * f, -0.86, 0.05 * f, -0.9, 0.46 * f, -0.66);
  s.bezierCurveTo(0.2 * f, -0.4, 0.12 * f, -0.1, 0.4 * f, 0.1);
  s.bezierCurveTo(0.44 * f, 0.4, 0.42 * f, 0.7, 0.3 * f, 0.85);
  return s;
}

interface OrganProps {
  chest: Frame;
  organ: OrganId | null;
  hover: string | null;
  onPick: (organ: OrganId) => void;
  onHover: (id: string | null) => void;
  palette: Palette;
  reducedMotion: boolean;
  visible: boolean;
  has: Record<'heart' | 'lungs', boolean>;
}

export function organFrames(chest: Frame) {
  return {
    // upper chest: the chest area runs down the coat to the waist
    heart: { x: chest.x + chest.w * 0.08, y: chest.y + chest.h * 0.1, z: chest.z + 0.09, w: chest.w * 0.3, h: chest.w * 0.3 },
    lungs: { x: chest.x, y: chest.y + chest.h * 0.16, z: chest.z + 0.05, w: chest.w * 0.78, h: chest.h * 0.5 },
  } satisfies Record<'heart' | 'lungs', Frame>;
}

function Organs({ chest, organ, hover, onPick, onHover, palette, reducedMotion, visible, has }: OrganProps) {
  const invalidate = useThree((s) => s.invalidate);
  const frames = organFrames(chest);
  const [heart, setHeart] = useState<THREE.Object3D | null>(null);
  const [progress, setProgress] = useState<number | null>(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!visible || !has.heart) return;
    let live = true;
    const stop = listenHeart((p) => live && setProgress(p));
    loadHeart(HEART_MODEL_URL).then(
      (obj) => {
        if (!live) return;
        setHeart(obj);
        invalidate();
      },
      () => live && setFailed(true),
    );
    return () => {
      live = false;
      stop();
    };
  }, [visible, has.heart, invalidate]);

  const lungGeo = useMemo(
    () =>
      [false, true].map((m) => {
        const g = new THREE.ExtrudeGeometry(lungShape(m), { depth: 0.08, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 10 });
        g.translate(0, 0, -0.04);
        return g;
      }),
    [],
  );
  useEffect(() => () => lungGeo.forEach((g) => g.dispose()), [lungGeo]);
  const lungMats = useMemo(
    () => ({
      // the light paper, toned down so it does not glare next to the heart
      paper: new THREE.MeshStandardMaterial({ color: new THREE.Color(palette.light).lerp(new THREE.Color(palette.dark), 0.3), roughness: 0.95 }),
      hot: new THREE.MeshStandardMaterial({ color: new THREE.Color(palette.light).lerp(new THREE.Color(palette.primary), 0.25), roughness: 0.95 }),
      edge: new THREE.MeshStandardMaterial({ color: palette.border, roughness: 1 }),
    }),
    [palette],
  );
  useEffect(() => () => Object.values(lungMats).forEach((m) => m.dispose()), [lungMats]);

  const root = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const grow = useRef(0);
  useFrame((state, dt) => {
    let moving = false;
    const g = approach(grow.current, visible ? 1 : 0, dt, 6);
    if (g !== grow.current) moving = true;
    grow.current = g;
    if (root.current) {
      root.current.visible = g > 0.01;
      root.current.scale.setScalar(0.6 + 0.4 * g);
    }
    if (spin.current && visible && heart && !reducedMotion) {
      const t = state.clock.elapsedTime;
      spin.current.rotation.y = Math.sin(t * 0.5) * 0.5;
      const beat = Math.max(0, Math.sin(t * 7)) ** 6 * 0.04;
      spin.current.scale.setScalar(1 + beat);
      moving = true;
    }
    if (moving) invalidate();
  });

  const tap = (e: ThreeEvent<MouseEvent>, id: OrganId) => {
    e.stopPropagation();
    if (e.delta > 8) return;
    onPick(id);
  };
  const over = (e: ThreeEvent<PointerEvent>, id: OrganId) => {
    e.stopPropagation();
    onHover(id);
  };

  const L = frames.lungs;
  const H = frames.heart;
  return (
    <group ref={root} position={[chest.x, chest.y, 0]}>
      <group position={[-chest.x, -chest.y, 0]}>
        {has.lungs && (
          <group onClick={(e) => tap(e, 'lungs')} onPointerOver={(e) => over(e, 'lungs')} onPointerOut={() => onHover(null)}>
            {lungGeo.map((g, i) => (
              <mesh
                key={i}
                geometry={g}
                material={[hover === 'lungs' || organ === 'lungs' ? lungMats.hot : lungMats.paper, lungMats.edge]}
                position={[L.x + (i === 0 ? -1 : 1) * L.w * 0.27, L.y, L.z]}
                scale={[L.w * 0.42, L.h / 1.75, L.w * 0.42]}
              />
            ))}
          </group>
        )}
        {has.heart && (
          <group position={[H.x, H.y, H.z]} onClick={(e) => tap(e, 'heart')} onPointerOver={(e) => over(e, 'heart')} onPointerOut={() => onHover(null)}>
            {heart ? (
              <group scale={H.w}>
                <group ref={spin}>
                  <primitive object={heart} />
                </group>
              </group>
            ) : (
              <>
                <mesh>
                  <sphereGeometry args={[H.w * 0.3, 16, 12]} />
                  <meshStandardMaterial color={palette.border} roughness={1} />
                </mesh>
                {visible && (
                  <Html center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
                    <span className="bx-tag">
                      {failed ? 'Heart model did not load' : `Loading heart${progress ? ` ${Math.round(progress * 100)}%` : '…'}`}
                    </span>
                  </Html>
                )}
              </>
            )}
          </group>
        )}
        {visible && (
          <>
            {has.heart && (hover === 'heart' || organ === null) && (
              <Html position={[H.x, H.y - H.h * 0.62, H.z]} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
                <span className={`bx-tag${organ === 'heart' ? ' is-focus' : ''}`}>Heart</span>
              </Html>
            )}
            {has.lungs && (hover === 'lungs' || organ === null) && (
              <Html position={[L.x - L.w * 0.36, L.y - L.h * 0.42, L.z]} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
                <span className={`bx-tag${organ === 'lungs' ? ' is-focus' : ''}`}>Lungs</span>
              </Html>
            )}
          </>
        )}
      </group>
    </group>
  );
}

/* =========================================================
   Camera: fly to the level in view; zooming by hand moves between levels
========================================================= */

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

function fitDistance(f: Frame, aspect: number) {
  const tan = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  return Math.max(f.h / 2 / tan, f.w / 2 / (tan * aspect));
}

interface RigProps {
  frame: Frame;
  frameKey: string;
  body: Frame;
  reducedMotion: boolean;
  /** A slow turn to and fro until the visitor first touches the view, so the paper depth shows. */
  sway: boolean;
  /** Phones: a vertical swipe scrolls the page; sideways drags turn the figure, pinches zoom. */
  touchScroll: boolean;
  /** Called while the visitor zooms by hand: the camera's distance and where it looks. */
  onManualZoom: (distance: number, fit: number) => void;
}

function CameraRig({ frame, frameKey, body, reducedMotion, sway, touchScroll, onManualZoom }: RigProps) {
  const controls = useRef<OrbitControlsImpl>(null);
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);
  const flight = useRef<{ fromP: THREE.Vector3; fromT: THREE.Vector3; toP: THREE.Vector3; toT: THREE.Vector3; t: number } | null>(null);
  const manual = useRef(false);
  const fitRef = useRef(1);
  // the idle sway: on until the first drag, pinch or scroll
  const touched = useRef(false);
  const swayFrom = useRef<{ dir: THREE.Vector3; dist: number; t: number } | null>(null);
  const aspect = size.width / Math.max(1, size.height);

  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    const fit = fitDistance(frame, aspect) * 1.08;
    fitRef.current = fit;
    const toT = new THREE.Vector3(frame.x, frame.y, frame.z);
    const dir = camera.position.clone().sub(c.target);
    if (dir.lengthSq() < 1e-6) dir.set(0, 0, 1);
    dir.normalize().lerp(new THREE.Vector3(0.12, 0.04, 1).normalize(), 0.75).normalize();
    const toP = toT.clone().addScaledVector(dir, fit);
    manual.current = false;
    swayFrom.current = null;
    if (reducedMotion) {
      flight.current = null;
      c.target.copy(toT);
      camera.position.copy(toP);
      c.update();
      invalidate();
      return;
    }
    flight.current = { fromP: camera.position.clone(), fromT: c.target.clone(), toP, toT, t: 0 };
    invalidate();
    // re-fly only when the level changes or the stage is resized
  }, [frameKey, aspect]); // eslint-disable-line react-hooks/exhaustive-deps

  // OrbitControls claims every touch (touch-action: none); on a phone that
  // would trap the page under a stage this tall
  useEffect(() => {
    const el = controls.current?.domElement as HTMLElement | undefined;
    el?.style.setProperty('touch-action', touchScroll ? 'pan-y' : 'none');
  });

  useFrame((_, dt) => {
    const f = flight.current;
    const c = controls.current;
    if (!c) return;
    if (!f) {
      if (!sway || touched.current || reducedMotion) return;
      const base = (swayFrom.current ??= {
        dir: camera.position.clone().sub(c.target).normalize(),
        dist: camera.position.distanceTo(c.target),
        t: 0,
      });
      base.t += dt;
      // eases in from zero, so it starts from where the flight ended
      const a = Math.sin(base.t * 0.4) * 0.26 * Math.min(1, base.t / 2);
      const dir = base.dir.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), a);
      camera.position.copy(c.target).addScaledVector(dir, base.dist);
      c.update();
      invalidate();
      return;
    }
    f.t = Math.min(1, f.t + dt / 0.95);
    const k = ease(f.t);
    c.target.lerpVectors(f.fromT, f.toT, k);
    camera.position.lerpVectors(f.fromP, f.toP, k);
    c.update();
    if (f.t >= 1) flight.current = null;
    invalidate();
  });

  const bodyFit = fitDistance(body, aspect);
  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.12}
      zoomToCursor
      rotateSpeed={0.6}
      zoomSpeed={0.9}
      minDistance={0.22}
      maxDistance={bodyFit * 1.7}
      minAzimuthAngle={-1.05}
      maxAzimuthAngle={1.05}
      minPolarAngle={Math.PI / 2 - 0.75}
      maxPolarAngle={Math.PI / 2 + 0.6}
      onStart={() => {
        flight.current = null;
        manual.current = true;
        touched.current = true;
      }}
      onChange={() => {
        const c = controls.current;
        if (!manual.current || !c) return;
        onManualZoom(camera.position.distanceTo(c.target), fitRef.current);
      }}
    />
  );
}

/* =========================================================
   The scene
========================================================= */

/** Rig layers that fade away when a part opens, to show what is inside. */
const OPENS: Partial<Record<PartId, string>> = { head: 'head', chest: 'chest' };

function Scene({ figure, model, index, at, hover, onHover, onGo, palette, reducedMotion, compact }: BodySceneProps) {
  const { s, frame } = useWorld(figure);
  const A = figure.areas;
  const layerFrames = useMemo(() => new Map(figure.layers.map((l) => [l.id, frame(l.box, l.z)])), [figure, frame]);
  const edge = { x: EDGE.x * s, y: EDGE.y * s };

  // part frames, for framing and for hit targets
  const parts = useMemo(() => {
    const m = new Map<PartId, { hit: Frame; view: Frame; layers: string[] }>();
    const union = (...boxes: (Box | undefined)[]): Box => {
      const bs = boxes.filter(Boolean) as Box[];
      const x0 = Math.min(...bs.map((b) => b.x));
      const y0 = Math.min(...bs.map((b) => b.y));
      return { x: x0, y: y0, w: Math.max(...bs.map((b) => b.x + b.w)) - x0, h: Math.max(...bs.map((b) => b.y + b.h)) - y0 };
    };
    for (const p of model.parts) {
      const id = p.def.id;
      if (id === 'head' && A.head) m.set(id, { hit: frame(A.head, 0.075), view: frame(A.head, 0.02, 1.12), layers: ['head'] });
      if (id === 'eyes' && A.eyes) {
        const v = frame(A.eyes, 0.01);
        m.set(id, { hit: frame(A.eyes, 0.11, 1.15), view: { ...v, w: v.w * 1.5, h: v.h * 3.2 }, layers: [] });
      }
      if (id === 'chest' && A.chest) m.set(id, { hit: frame(A.chest, 0.08), view: frame(A.chest, 0.06, 1.08), layers: ['chest'] });
      if (id === 'legs' && A.legs) m.set(id, { hit: frame(A.legs, 0.06), view: frame(A.legs, 0, 1.04), layers: ['legs'] });
      for (const [pid, side] of [['hand-build', 'left'], ['hand-tools', 'right']] as const) {
        if (id !== pid || !A[`hand-${side}`]) continue;
        const hand = frame(A[`hand-${side}`], 0.06);
        m.set(id, {
          hit: frame(union(A[`arm-${side}`], A[`hand-${side}`]), 0.09),
          view: { ...hand, w: hand.w * 2.1, h: hand.h * 2.1 },
          layers: [`arm-${side}`, `hand-${side}`],
        });
      }
    }
    return m;
  }, [model, A, frame]);

  const bodyFrame = frame(figure.bounds, 0);
  const chestFrame = parts.get('chest')?.view ?? bodyFrame;
  const headPart = model.byPart.get('head');
  const chestPart = model.byPart.get('chest');
  const brainNodes = useMemo(() => headPart?.organs[0]?.nodes ?? [], [headPart]);
  const brainFrame = useMemo<Frame | null>(() => {
    const head = parts.get('head')?.view;
    return head ? { ...head, z: 0.04, w: head.w * 0.74 } : null;
  }, [parts]);

  // the child of the open part the focused skill hangs under
  const focusChild = at.skill ? (locateNode(model, index, at.skill)?.child.id ?? null) : null;

  // where the camera goes
  const { view, key } = useMemo(() => {
    if (!at.part) return { view: bodyFrame, key: 'body' };
    const p = parts.get(at.part);
    if (!p) return { view: bodyFrame, key: 'body' };
    if (at.part === 'chest' && at.organ) {
      const o = organFrames(chestFrame)[at.organ as 'heart' | 'lungs'];
      return { view: { ...o, w: o.w * 1.5, h: o.h * 1.5 }, key: `chest.${at.organ}` };
    }
    if (at.part === 'head' && focusChild && brainFrame) {
      const alloc = allocateRegions(brainNodes);
      const ids = alloc.regionsByNode.get(focusChild) ?? [];
      if (ids.length) {
        const k = brainFrame.w / BRAIN_SIZE.width;
        const rs = ids.map((id) => REGION_BY_ID.get(id)!.box);
        const x0 = Math.min(...rs.map((b) => b[0]));
        const y0 = Math.min(...rs.map((b) => b[1]));
        const x1 = Math.max(...rs.map((b) => b[0] + b[2]));
        const y1 = Math.max(...rs.map((b) => b[1] + b[3]));
        const w = Math.max((x1 - x0) * k * 1.9, brainFrame.w * 0.6);
        const h = Math.max((y1 - y0) * k * 1.9, brainFrame.w * 0.6);
        return {
          view: { x: brainFrame.x + ((x0 + x1) / 2 - BRAIN_SIZE.width / 2) * k, y: brainFrame.y - ((y0 + y1) / 2 - BRAIN_SIZE.height / 2) * k, z: brainFrame.z, w, h },
          key: `head.${focusChild}`,
        };
      }
    }
    return { view: p.view, key: at.part };
  }, [at, parts, bodyFrame, chestFrame, brainFrame, brainNodes, focusChild]);

  // zooming by hand: far enough in on the body opens the part under the
  // pointer (or the pinch); far enough out of a part closes it
  const camera = useThree((st) => st.camera);
  const pointer = useThree((st) => st.pointer);
  const onManualZoom = (distance: number, fit: number) => {
    if (!at.part) {
      if (distance > fit * 0.62) return;
      let best: PartId | null = null;
      let bestD = Infinity;
      const c = new THREE.Vector3();
      const e = new THREE.Vector3();
      for (const [id, p] of parts) {
        c.set(p.hit.x, p.hit.y, p.hit.z).project(camera);
        e.set(p.hit.x + p.hit.w / 2, p.hit.y + p.hit.h / 2, p.hit.z).project(camera);
        const d = Math.hypot((pointer.x - c.x) / Math.abs(e.x - c.x || 1), (pointer.y - c.y) / Math.abs(e.y - c.y || 1));
        // the eyes sit inside the head: they win when the pointer is on them
        const w = id === 'eyes' ? 0.7 : 1;
        if (d * w < bestD) {
          bestD = d * w;
          best = id;
        }
      }
      if (best && bestD < 1.4) onGo({ part: best, organ: null, skill: null });
    } else if (distance > fit * 2.2) {
      onGo({ part: null, organ: null, skill: null });
    }
  };

  const openLayer = at.part ? OPENS[at.part] : undefined;
  const selectedLayers = at.part ? (parts.get(at.part)?.layers ?? []) : [];
  const hoverLayers = !at.part && hover ? (parts.get(hover as PartId)?.layers ?? []) : [];

  const ordered = useMemo(() => [...figure.layers].sort((a, b) => a.z - b.z), [figure]);
  const reveal = !reducedMotion;

  const go = (e: ThreeEvent<MouseEvent>, id: PartId) => {
    e.stopPropagation();
    if (e.delta > 8) return;
    onGo({ part: id, organ: null, skill: null });
  };

  const eyes = parts.get('eyes');
  const hasOrgans = { heart: !!chestPart?.organs.some((o) => o.def.id === 'heart'), lungs: !!chestPart?.organs.some((o) => o.def.id === 'lungs') };

  return (
    <>
      <ambientLight intensity={0.9} />
      <directionalLight position={[2, 3, 4]} intensity={1.6} />
      <directionalLight position={[-3, -1, 2]} intensity={0.5} />
      <Environment resolution={32} frames={1}>
        <Lightformer form="rect" intensity={2} position={[0, 2, 3]} scale={[4, 2, 1]} />
        <Lightformer form="rect" intensity={0.8} position={[-3, 0, 1]} scale={[2, 4, 1]} />
      </Environment>

      {ordered.map((l, i) => {
        const f = layerFrames.get(l.id)!;
        const isOpen = l.id === openLayer;
        const dim = at.part && !selectedLayers.includes(l.id) && !isOpen && at.part !== 'head' && at.part !== 'eyes';
        return (
          <PaperLayerMesh
            key={l.id}
            layer={l}
            frame={f}
            edge={edge}
            palette={palette}
            order={i}
            reveal={reveal}
            opacity={isOpen ? 0.28 : dim ? 0.55 : 1}
            rim={hoverLayers.includes(l.id) ? 0.7 : selectedLayers.includes(l.id) && !isOpen ? 0.35 : 0}
          />
        );
      })}

      {/* the eyes have no layer of their own: a thin ring marks them */}
      {eyes && (hover === 'eyes' || at.part === 'eyes') && (
        <mesh position={[eyes.hit.x, eyes.hit.y, 0.03]} scale={[eyes.hit.w * 0.62, eyes.hit.h * 0.95, 1]} renderOrder={999}>
          <ringGeometry args={[0.92, 1, 48]} />
          <meshBasicMaterial color={palette.primary} transparent opacity={0.8} depthTest={false} />
        </mesh>
      )}

      {/* hit targets, only on the whole body */}
      {!at.part &&
        [...parts].map(([id, p]) => (
          <mesh
            key={id}
            position={[p.hit.x, p.hit.y, p.hit.z]}
            onClick={(e) => go(e, id)}
            onPointerOver={(e) => {
              e.stopPropagation();
              onHover(id);
            }}
            onPointerOut={() => onHover(null)}
          >
            <planeGeometry args={[p.hit.w, p.hit.h]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
          </mesh>
        ))}

      {/* part tags on the whole body */}
      {!at.part &&
        model.parts.map((p) => {
          const f = parts.get(p.def.id);
          if (!f) return null;
          // beside each part, clear of the others (the head's to its side: above it the stage ends)
          const h = f.hit;
          const pos: [number, number, number] =
            p.def.id === 'head'
              ? [h.x - h.w * 0.8, h.y + h.h * 0.22, 0.12]
              : p.def.id === 'eyes'
                ? [h.x + h.w * 1.1, h.y, 0.12]
                : p.def.id === 'legs'
                  ? [h.x, h.y - h.h * 0.12, 0.12]
                  : p.def.id === 'chest'
                    ? [h.x, h.y - h.h * 0.1, 0.12]
                    : // phones: pulled in toward the shoulder, so the tag stays on the stage
                      [compact ? f.view.x * 0.72 : f.view.x, f.view.y - f.view.h * 0.42, 0.12];
          return (
            <Html key={p.def.id} position={pos} center zIndexRange={[20, 0]}>
              <button
                type="button"
                tabIndex={-1}
                aria-hidden="true"
                className={`bx-tag bx-tag--part${hover === p.def.id ? ' is-hover' : ''}`}
                onClick={() => onGo({ part: p.def.id, organ: null, skill: null })}
                onPointerEnter={() => onHover(p.def.id)}
                onPointerLeave={() => onHover(null)}
              >
                <span className="bx-tag__dot" aria-hidden="true" />
                {p.def.label}
                {!compact && <span className="bx-tag__role">{p.def.role}</span>}
              </button>
            </Html>
          );
        })}

      {headPart && brainFrame && (
        <PaperBrain
          frame={brainFrame}
          nodes={brainNodes}
          focusId={at.part === 'head' ? focusChild : null}
          hoverId={hover}
          onPick={(id) => onGo({ part: 'head', organ: headPart.autoOrgan, skill: id })}
          onHover={onHover}
          palette={palette}
          showLabels={!compact}
          visible={at.part === 'head'}
        />
      )}

      {chestPart && (
        <Organs
          chest={chestFrame}
          organ={at.part === 'chest' ? at.organ : null}
          hover={hover}
          onPick={(organ) => onGo({ part: 'chest', organ, skill: null })}
          onHover={onHover}
          palette={palette}
          reducedMotion={reducedMotion}
          visible={at.part === 'chest'}
          has={hasOrgans}
        />
      )}

      <CameraRig frame={view} frameKey={key} body={bodyFrame} reducedMotion={reducedMotion} sway={!compact} touchScroll={compact} onManualZoom={onManualZoom} />
    </>
  );
}

export default function BodyScene(props: BodySceneProps) {
  return (
    <Canvas
      className="bx-canvas"
      frameloop="demand"
      dpr={props.compact ? [1, 1.5] : [1, 2]}
      gl={{ antialias: !props.compact, alpha: true, powerPreference: 'high-performance' }}
      camera={{ fov: FOV, position: [0, 0, 9], near: 0.02, far: 60 }}
      onPointerMissed={() => props.onHover(null)}
    >
      <Scene {...props} />
    </Canvas>
  );
}

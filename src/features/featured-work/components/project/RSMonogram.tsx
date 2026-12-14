/** @format */

'use client';

// The "default model" (Dec 2026): the site's RS monogram as two solid 3D
// letters, shown in the viewer's own scene (same lights, environment and
// camera) while the real model downloads. The letter outlines are the nav
// monogram's glyphs (Posterama 2001 UltraBlack, font units, y up), inlined
// here once, so nothing extra downloads.
//
// The sequence (Reagan, Dec 2026): the reveal (R scales up from the pair's
// shared bottom-centre pivot, then S), then the waves, like poking a floating
// sponge (R, then S, then a calm gap): each squishes, springs back past rest
// and jiggles to a stop, with a faint float and a gentle sway. At least two
// waves, and more until the model is ready; then, at the end of a wave, R
// shrinks into the pivot, then S, and `onGone` lets the viewer bring the
// model in. After the reveal it holds still for HOLD before the first wave.
// One clock with the first-paint still (rsStill.ts, rsTiming): the still
// plays the reveal and the live letters take over mid-way, unseen. This is
// the shared viewer's default loader for every model (ModelViewer).
// Reduced motion: the RS simply shows, then fades out when the model is ready.

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { clearRsShown, rsShownAt } from './rsTiming';

const GLYPH_R =
  'M85 700H355Q467 700 540 675.5Q613 651 649.5 598.5Q686 546 686 463Q686 397 659.5 355Q633 313 579 284L724 33Q729 26 729 16Q729 0 703 0H524Q499 0 487.5 6.5Q476 13 466 33L325 299Q320 311 320 316Q320 328 343 332Q389 339 418 364Q447 389 447 430Q447 475 419 496.5Q391 518 331 518H308Q298 518 294 514.5Q290 511 290 500V30Q290 0 260 0H85Q55 0 55 30V670Q55 700 85 700Z';
const GLYPH_S =
  'M113 246Q122 246 134 237Q169 212 212 196Q255 180 296 180Q360 180 360 211Q360 223 351 230.5Q342 238 322 244.5Q302 251 260 262Q183 282 134.5 308.5Q86 335 61 376.5Q36 418 36 481Q36 555 72 607.5Q108 660 171 687.5Q234 715 314 715Q464 715 583 620Q597 609 597 598Q597 588 588 576L514 469Q505 456 495 456Q486 456 474 465Q439 492 399.5 507Q360 522 324 522Q298 522 285.5 514Q273 506 273 491Q273 479 281.5 471.5Q290 464 308 458Q326 452 364 443Q443 424 494.5 396.5Q546 369 572.5 327Q599 285 599 225Q599 151 563 97Q527 43 461 14Q395 -15 306 -15Q224 -15 154 10.5Q84 36 28 79Q11 92 11 106Q11 117 20 130L89 229Q95 238 101 242Q107 246 113 246Z';
/** S starts after R's advance (725) plus a little tracking, as in the nav. */
const S_X = 725 + 90;
/** Font units to scene units: the pair is ~0.62 tall (the heart fits 1.75). */
const UNIT = 0.62 / 715;

function letter(d: string) {
  const svg = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`);
  const shapes = svg.paths.flatMap((p) => SVGLoader.createShapes(p));
  const g = new THREE.ExtrudeGeometry(shapes, {
    depth: 150,
    bevelEnabled: true,
    bevelThickness: 26,
    bevelSize: 18,
    bevelSegments: 3,
    curveSegments: 10,
  });
  g.computeBoundingBox();
  const c = g.boundingBox!.getCenter(new THREE.Vector3());
  g.translate(-c.x, -c.y, -c.z); // each letter turns and scales about its own centre
  g.scale(UNIT, UNIT, UNIT);
  return { g, c };
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
/** Ease-out with a small overshoot (a spring's first bounce). */
const outBack = (p: number) => {
  const s = 1.6;
  return 1 + (s + 1) * (p - 1) ** 3 + s * (p - 1) ** 2;
};
const inBack = (p: number) => {
  const s = 1.4;
  return (s + 1) * p ** 3 - s * p ** 2;
};

const ENTER = 0.6;
const LAG = 0.18;
const EXIT = 0.36;
const FADE = 0.45;
/** The RS always plays at least this many waves before it leaves (then it
    keeps waving until the model is ready, leaving at the end of a wave). */
const MIN_WAVES = 2;
/** After the reveal the RS holds still this long before the first poke. */
const HOLD = 0.5;

/* The jelly wave, "like something poking a floating cartoon or sponge"
   (Reagan, Dec 2026): every CYCLE seconds R gets a soft poke, then S (WAVE
   later), then calm. A poke is a damped spring on the letter's scale: it
   squishes in, springs back past rest, and jiggles a couple of times before
   settling; with it a small dip and rebound. No jump, no landing: the
   letters float, with a faint drift. */
const CYCLE = 1.6;
const WAVE = 0.2;
const LEAD = 0.3; // calm before the first poke, so the loop starts at rest
const SPRING_HZ = 3.2; // natural frequency: about three jiggles a second
const DAMPING = 0.22; // damping ratio: ~2–3 visible wobbles before it settles
const SQUISH = 0.13; // spring amplitude: first squish ≈ 0.92 tall, overshoot ≈ 1.05, then ≈ 0.98
const DIP = 0.022; // y dip at the poke (scene units; a letter is ~0.6 tall)
const FLOAT = 0.01; // the idle drift (scene units)
const W0 = 2 * Math.PI * SPRING_HZ;
const WD = W0 * Math.sqrt(1 - DAMPING * DAMPING);
/** One poke, u seconds in: the spring's offset (negative = squished) and the dip. */
function poke(u: number): { y: number; sy: number } {
  if (u < 0 || u > 1.2) return { y: 0, sy: 1 };
  // a soft onset (a finger, not a hammer), then the free damped spring
  const spring = Math.exp(-DAMPING * W0 * u) * Math.sin(WD * u) * (1 - Math.exp(-u * 30));
  return { y: -DIP * spring, sy: 1 - SQUISH * spring };
}

type Letter = { g: THREE.BufferGeometry; c: THREE.Vector3 };

export function RSMonogram({
  exiting,
  reduced,
  onGone,
  onLive,
}: {
  /** The model is ready: leave at the end of a wave (after MIN_WAVES). */
  exiting: boolean;
  reduced: boolean;
  onGone: () => void;
  /** After the first live frame is drawn: the still can go. */
  onLive?: () => void;
}) {
  const pair = useRef<THREE.Group>(null);
  const kR = useRef<THREE.Group>(null);
  const kS = useRef<THREE.Group>(null);
  const footR = useRef<THREE.Group>(null);
  const footS = useRef<THREE.Group>(null);
  const meshR = useRef<THREE.Mesh>(null);
  // set on the first frame: the clock's start (when the RS first showed, as
  // the still's reveal: rsTiming) and frames drawn; then the wave signal and the exit
  const run = useRef<{ t0: number; loop: number; frames: number } | null>(null);
  const leaveAt = useRef<number | null>(null); // loop time of the wave boundary it leaves at
  const exitAt = useRef<number | null>(null);
  const gone = useRef(false);

  const { r, s, material } = useMemo(() => {
    const primary = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#f58a1f';
    return {
      r: letter(GLYPH_R),
      s: letter(GLYPH_S),
      material: new THREE.MeshStandardMaterial({ color: primary, roughness: 0.38, metalness: 0.12, transparent: true }),
    };
  }, []);
  useEffect(
    () => () => {
      r.g.dispose();
      s.g.dispose();
      material.dispose();
      clearRsShown();
    },
    [r, s, material],
  );

  // Rest layout (the still's pose): the pair centred on x = 0 and on its
  // mid-height; the shared pivot is its bottom centre on the baseline.
  const lay = useMemo(() => {
    const midX = ((r.c.x + s.c.x + S_X) / 2) * UNIT;
    const cy = ((r.c.y + s.c.y) / 2) * UNIT;
    // squish point: on the letter's axis, 30% of its centre height above the baseline
    const foot = (l: Letter, dx: number) => ({ x: (l.c.x + dx) * UNIT - midX, lift: l.c.y * UNIT, squish: l.c.y * UNIT * 0.3 });
    return { pivotY: -cy, R: foot(r, 0), S: foot(s, S_X) };
  }, [r, s]);

  useFrame(() => {
    const now = performance.now();
    // one clock with the still: the reveal carries on from wherever it is
    if (!run.current) run.current = { t0: rsShownAt() ?? now, loop: Infinity, frames: 0 };
    const R = run.current;
    const t = (now - R.t0) / 1000;
    if (R.frames < 2 && ++R.frames === 2) {
      // the first frame is on screen (its render can take a while: shaders):
      // the still goes. The first poke comes HOLD after the reveal ends (a
      // wave opens with LEAD of calm), or once the live letters are here if
      // the still had to hold them longer, so every wave is seen.
      R.loop = Math.max(LAG + ENTER + HOLD - LEAD, t);
      onLive?.();
    }
    // the loop's clock
    const tl = t - R.loop;
    const done = () => {
      if (!gone.current) {
        gone.current = true;
        clearRsShown();
        onGone();
      }
    };
    const setOpacity = (v: number) => {
      const m = meshR.current?.material as THREE.MeshStandardMaterial | undefined;
      if (m) m.opacity = v;
    };

    if (reduced) {
      // they simply appear; when the model is ready, a fade out
      kR.current?.scale.setScalar(1);
      kS.current?.scale.setScalar(1);
      if (exiting && exitAt.current === null) exitAt.current = t;
      const fadeOut = exitAt.current === null ? 1 : 1 - clamp01((t - exitAt.current) / FADE);
      setOpacity(fadeOut);
      if (fadeOut <= 0) done();
      return;
    }
    setOpacity(1);
    // leave at a wave boundary: after MIN_WAVES, the first one after the model is ready
    if (exiting && leaveAt.current === null) leaveAt.current = Math.max(MIN_WAVES, Math.ceil(Math.max(0, tl) / CYCLE)) * CYCLE;
    if (leaveAt.current !== null && exitAt.current === null && tl >= leaveAt.current) exitAt.current = leaveAt.current + R.loop;
    const e = exitAt.current;
    const ramp = clamp01(tl / 0.6);
    const apply = (i: 0 | 1) => {
      const k = i === 0 ? kR.current : kS.current;
      const f = i === 0 ? footR.current : footS.current;
      if (!k || !f) return 0;
      const delay = i === 0 ? 0 : LAG;
      // scale about the shared pivot: in (the reveal), out (into the pivot)
      let sc = t < delay ? 0 : outBack(clamp01((t - delay) / ENTER));
      if (e !== null) sc *= 1 - inBack(clamp01((t - e - delay) / EXIT));
      k.scale.setScalar(Math.max(0.0001, sc));
      // the poke wave, squishing about a point just above the letter's foot;
      // no new wave once it is leaving
      const wave = Math.floor(tl / CYCLE);
      const c = tl < 0 || (leaveAt.current !== null && wave >= leaveAt.current / CYCLE) ? -1 : (tl % CYCLE) - LEAD - (i === 1 ? WAVE : 0);
      const { y, sy } = poke(c);
      // the pokes at full strength from the first wave; only the drift eases in
      const syr = sy;
      const drift = Math.sin(Math.max(0, tl) * 1.9 + i * 1.3) * FLOAT * ramp;
      const base = i === 0 ? lay.R.squish : lay.S.squish;
      f.position.y = base + y + drift;
      // the sides bulge as it squishes (about half the height change)
      f.scale.set(1 + (1 - syr) * 0.5, syr, 1 + (1 - syr) * 0.5);
      return sc;
    };
    apply(0);
    const ks = apply(1);
    // a gentle sway of the pair (zero until the loop starts, so the reveal is straight on)
    if (pair.current) {
      pair.current.rotation.y = Math.sin(Math.max(0, tl) * 0.9) * 0.3 * ramp;
      pair.current.rotation.x = Math.sin(Math.max(0, tl) * 0.7) * 0.06 * ramp;
    }
    if (e !== null && t - e > LAG + EXIT && ks <= 0.001) done();
  });

  // pivot (bottom centre, on the baseline) > per letter: scale group > foot (squash, hop) > mesh
  return (
    <group ref={pair} position={[0, lay.pivotY, 0]}>
      <group ref={kR} scale={0.0001}>
        <group ref={footR} position={[lay.R.x, lay.R.squish, 0]}>
          <mesh ref={meshR} geometry={r.g} material={material} position={[0, lay.R.lift - lay.R.squish, 0]} />
        </group>
      </group>
      <group ref={kS} scale={0.0001}>
        <group ref={footS} position={[lay.S.x, lay.S.squish, 0]}>
          <mesh geometry={s.g} material={material} position={[0, lay.S.lift - lay.S.squish, 0]} />
        </group>
      </group>
    </group>
  );
}

/**
 * The viewer's default way in for a model (any model): it grows from the
 * bottom centre of its bounds, as if set down on a floor (85% → 100%, a
 * small overshoot). Reduced motion: no growth.
 */
export function AppearIn({ reduced, children }: { reduced: boolean; children: React.ReactNode }) {
  const outer = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);
  const t0 = useRef<number | null>(null);
  useFrame(() => {
    const o = outer.current, i = inner.current;
    if (!o || !i) return;
    if (t0.current === null) {
      t0.current = performance.now();
      // the pivot: the bounds' bottom centre, measured with the wrapper at
      // rest (no scale, no offset), in its parent's space
      o.scale.setScalar(1);
      o.position.set(0, 0, 0);
      i.position.set(0, 0, 0);
      o.updateWorldMatrix(true, true);
      const box = new THREE.Box3().setFromObject(i);
      if (!box.isEmpty() && o.parent) {
        box.applyMatrix4(o.parent.matrixWorld.clone().invert());
        const base = new THREE.Vector3((box.min.x + box.max.x) / 2, box.min.y, (box.min.z + box.max.z) / 2);
        o.position.copy(base);
        i.position.copy(base).multiplyScalar(-1);
      }
    }
    const p = reduced ? 1 : clamp01((performance.now() - t0.current) / 550);
    o.scale.setScalar(0.85 + 0.15 * outBack(p));
  });
  return (
    <group ref={outer} scale={reduced ? 1 : 0.85}>
      <group ref={inner}>{children}</group>
    </group>
  );
}

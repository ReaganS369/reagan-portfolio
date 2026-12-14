/** @format */

import {
  RIG_EXPRESSIONS,
  RIG_MORPH_PARTS,
  RIG_POSES,
  RIG_TURN_MAX,
  type RigHandShape,
  type RigPose,
} from '../data/activeRig';

/**
 * Drives one inline copy of the character rig (whichever version is active).
 *
 * Nothing here knows about React: the component injects the rig markup, hands
 * the host element to `createRig`, and calls `draw` from an animation frame.
 * Every write is an SVG attribute on an element looked up once, and is skipped
 * when the value has not changed.
 */

export type RigExpression = (typeof RIG_EXPRESSIONS)[number];

/** Everything that changes from frame to frame. */
export interface RigFrame {
  /** Breathing, 0 (out) to 1 (in). */
  breath: number;
  /** Where he looks: -1 (screen left / up) to 1 (screen right / down). */
  gazeX: number;
  gazeY: number;
  /** Eyelids: 0 open, 1 closed. */
  blink: number;
  /** How far each expression is mixed in over neutral, 0 to 1. Every morph part follows, the teeth with the mouth. */
  expression: Partial<Record<RigExpression, number>>;
  /** A lift of the mustache and brows on top of the expression (warmth), 0 to 1. */
  warmth: number;
  /** A small lift of the head (the "aha"), 0 to 1. */
  lift: number;
  /** Extra head tilt in degrees: positive tips the top of his head to screen right. */
  tilt: number;
  /** Front hair sway in degrees. */
  sway: number;
  /** Paper layers settling into place: 0 apart, 1 in place. */
  reveal: number;
  /** Extra rotation on top of the pose, in degrees, by joint id (a waving forearm). */
  swing: Record<string, number>;
}

export const REST_FRAME: RigFrame = {
  breath: 0,
  gazeX: 0,
  gazeY: 0,
  blink: 0,
  expression: {},
  warmth: 0,
  lift: 0,
  tilt: 0,
  sway: 0,
  reveal: 1,
  swing: {},
};

/** The same ids can exist elsewhere on the page, so each copy gets its own prefix. */
export function scopeRigMarkup(markup: string, prefix: string): string {
  return markup
    .replace(/ id="([^"]+)"/g, ` id="${prefix}$1"`)
    .replace(/href="#([^"]+)"/g, `href="#${prefix}$1"`)
    .replace(/url\(#([^)]+)\)/g, `url(#${prefix}$1)`);
}

const ARM_JOINTS = ['shoulder', 'elbow', 'wrist', 'thumb', 'index', 'middle', 'ring', 'little'];

/** `base` with one whole arm (joints, sleeve foreshortening, hand shape) taken from another pose. */
export function withArm(base: RigPose, from: RigPose, side: 'left' | 'right'): RigPose {
  const joints = { ...base.joints };
  for (const part of ARM_JOINTS) {
    const id = `joint-${side}-${part}`;
    if (from.joints[id]) joints[id] = from.joints[id];
    else delete joints[id];
  }
  const segments = { ...base.segments };
  const sleeve = `${side}-sleeve-upper`;
  if (from.segments[sleeve]) segments[sleeve] = from.segments[sleeve];
  else delete segments[sleeve];
  return { joints, segments, hands: { ...base.hands, [side]: from.hands[side] } };
}

const NUMBER = /-?\d*\.?\d+/g;
const SIDES = ['left', 'right'] as const;
/** Every sleeve leaf some pose foreshortens. */
const SEGMENT_IDS = [...new Set(Object.values(RIG_POSES).flatMap((p) => Object.keys(p.segments)))];
const HAND_IDS: Record<RigHandShape, (side: string) => string> = {
  pocket: (side) => `pocket-hand-${side}`,
  open: (side) => `hand-${side}`,
  curl: (side) => `hand-${side}-curl`,
  relaxed: (side) => `hand-${side}-relaxed`,
};

/** Pupils can travel this far inside the eye before the iris leaves the white. */
const PUPIL_REACH = { x: 6.5, y: 2.6 };
/** The front hair follows a head turn by this much of the face's slide. */
const HAIR_PARALLAX = 0.6;
/** Extra head rotation at full sideways gaze, degrees. */
const HEAD_TURN_DEG = 1.4;
/** How far each paper layer starts from its place in the reveal, in rig px. */
const REVEAL_FROM: Record<string, [number, number]> = {
  'coat-back': [-12, 8],
  joggers: [0, 16],
  chest: [9, -5],
  'shoulder-left': [-16, 2],
  'shoulder-right': [16, 2],
  'joint-collar': [0, -7],
  'joint-neck': [0, -12],
};
/** Warmth lifts these parts toward their "pleased" shape by this much. */
const WARMTH_PARTS: Record<string, number> = {
  mustache: 0.6,
  'eyebrow-left': 0.25,
  'eyebrow-right': 0.25,
  'lower-lid-left': 0.3,
  'lower-lid-right': 0.3,
};

const round = (v: number) => Math.round(v * 100) / 100;
/** Breathing is slow: a coarser step means fewer repaints for the same look. */
const soft = (v: number) => Math.round(v * 10) / 10;

interface Joint {
  el: SVGGElement;
  px: number;
  py: number;
}

interface MorphPart {
  id: string;
  el: SVGPathElement;
  /** The text between the numbers of the path data. */
  glue: string[];
  neutral: number[];
  targets: Partial<Record<RigExpression, number[]>>;
  closed: number[] | null;
}

export interface Rig {
  /** The head, for measuring where he is on screen. */
  head: SVGGElement | null;
  /** Blend from one pose to another; t = 1 is `to` exactly. */
  setPose(to: RigPose, from?: RigPose, t?: number): void;
  /** The pose as it stands right now (mid-blend included), to blend onward from. */
  pose(): RigPose;
  draw(frame: RigFrame): void;
}

export function createRig(host: SVGGElement, prefix: string): Rig {
  const find = <T extends SVGElement = SVGGElement>(id: string) =>
    host.querySelector<T>(`[id="${prefix}${id}"]`);

  /* Cached attribute writes. */
  const written = new WeakMap<Element, Map<string, string>>();
  const write = (el: Element | null, name: string, value: string | null) => {
    if (!el) return;
    let seen = written.get(el);
    if (!seen) written.set(el, (seen = new Map()));
    if (seen.get(name) === (value ?? '\u0000')) return;
    seen.set(name, value ?? '\u0000');
    if (value === null) el.removeAttribute(name);
    else el.setAttribute(name, value);
  };

  /* Joints and the leaves that can be foreshortened. */
  const joints = new Map<string, Joint>();
  host.querySelectorAll<SVGGElement>(`[id^="${prefix}joint-"]`).forEach((el) => {
    joints.set(el.id.slice(prefix.length), {
      el,
      px: Number(el.dataset.pivotX),
      py: Number(el.dataset.pivotY),
    });
  });

  const head = find('head');
  const chest = find('chest');
  const chestPivotY = Number(chest?.dataset.pivotY ?? 0);
  const shoulders = SIDES.map((side) => [`shoulder-${side}`, find(`shoulder-${side}`)] as const);
  const coatBack = find('coat-back');
  const joggers = find('joggers');
  const features = find('face-features');
  const hairFront = find('hair-front');
  const hairBack = find('hair-back');
  const hairFrontPivot = `${hairFront?.dataset.pivotX ?? 268} ${hairFront?.dataset.pivotY ?? 150}`;
  const hairBackPivot = `${hairBack?.dataset.pivotX ?? 268} ${hairBack?.dataset.pivotY ?? 190}`;

  const pupils = SIDES.map((side) => {
    const el = find(`pupil-${side}`);
    const offsets: Partial<Record<RigExpression, [number, number]>> = {};
    for (const e of RIG_EXPRESSIONS) {
      if (!el || e === 'neutral') continue;
      offsets[e] = [Number(el.getAttribute(`data-${e}-dx`) ?? 0), Number(el.getAttribute(`data-${e}-dy`) ?? 0)];
    }
    return { el, offsets };
  });

  /* Morph targets: every target of a part has the same commands, so only the numbers differ. */
  const numbersOf = (id: string) => {
    const d = find<SVGPathElement>(id)?.getAttribute('d');
    return d ? (d.match(NUMBER) ?? []).map(Number) : null;
  };
  const morphs: MorphPart[] = [];
  for (const part of RIG_MORPH_PARTS) {
    const el = find<SVGPathElement>(part);
    const d = el?.getAttribute('d');
    if (!el || !d) continue;
    const neutral = (d.match(NUMBER) ?? []).map(Number);
    const targets: MorphPart['targets'] = {};
    for (const e of RIG_EXPRESSIONS) {
      const nums = e === 'neutral' ? null : numbersOf(`${part}--${e}`);
      if (nums && nums.length === neutral.length) targets[e] = nums;
    }
    const closed = numbersOf(`${part}--closed`);
    morphs.push({
      id: part,
      el,
      glue: d.split(NUMBER),
      neutral,
      targets,
      closed: closed && closed.length === neutral.length ? closed : null,
    });
  }

  /* Pose: the joint values under the per-frame motion. */
  let pose: RigPose = { joints: {}, segments: {}, hands: { left: 'pocket', right: 'pocket' } };
  let poseDirty = true;
  const mix = (a = 0, b = 0, t = 1) => a + (b - a) * t;

  const setPose: Rig['setPose'] = (to, from, t = 1) => {
    if (!from || t >= 1) {
      pose = to;
    } else {
      const ids = new Set([...Object.keys(from.joints), ...Object.keys(to.joints)]);
      const segs = new Set([...Object.keys(from.segments), ...Object.keys(to.segments)]);
      pose = {
        joints: Object.fromEntries(
          [...ids].map((id) => {
            const a = from.joints[id] ?? {};
            const b = to.joints[id] ?? {};
            return [id, { rotate: mix(a.rotate, b.rotate, t), x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) }];
          }),
        ),
        segments: Object.fromEntries(
          [...segs].map((id) => [
            id,
            { scaleY: mix(from.segments[id]?.scaleY ?? 1, to.segments[id]?.scaleY ?? 1, t) },
          ]),
        ),
        hands: t < 0.5 ? from.hands : to.hands,
      };
    }
    poseDirty = true;
  };

  const placeJoint = (id: string, joint: Joint, dx = 0, dy = 0, dr = 0) => {
    const p = pose.joints[id];
    const x = (p?.x ?? 0) + dx;
    const y = (p?.y ?? 0) + dy;
    const shift = x || y ? `translate(${round(x)} ${round(y)}) ` : '';
    write(joint.el, 'transform', `${shift}rotate(${round((p?.rotate ?? 0) + dr)} ${joint.px} ${joint.py})`);
  };

  const applyPose = () => {
    for (const [id, joint] of joints) placeJoint(id, joint);
    for (const id of SEGMENT_IDS) {
      const leaf = find(id);
      if (!leaf) continue;
      const s = pose.segments[id]?.scaleY ?? 1;
      const py = Number(leaf.dataset.pivotY ?? 0);
      write(leaf, 'transform', s === 1 ? null : `translate(0 ${round(py * (1 - s))}) scale(1 ${Math.round(s * 1000) / 1000})`);
    }
    for (const side of SIDES) {
      for (const shape of Object.keys(HAND_IDS) as RigHandShape[]) {
        write(find(HAND_IDS[shape](side)), 'display', pose.hands[side] === shape ? null : 'none');
      }
    }
    poseDirty = false;
  };

  let faceKey = '';
  const drawFace = (frame: RigFrame) => {
    const active = RIG_EXPRESSIONS.filter((e) => e !== 'neutral' && (frame.expression[e] ?? 0) > 0.002);
    const warmth = frame.warmth > 0.002 ? frame.warmth : 0;
    const key = `${active.map((e) => `${e}${round(frame.expression[e] ?? 0)}`).join()}|${round(frame.blink)}|${round(warmth)}`;
    if (key === faceKey) return;
    faceKey = key;
    for (const part of morphs) {
      const out = part.neutral.slice();
      for (const e of active) {
        const target = part.targets[e];
        const w = frame.expression[e] ?? 0;
        if (target) for (let i = 0; i < out.length; i++) out[i] += w * (target[i] - part.neutral[i]);
      }
      const warm = warmth * (WARMTH_PARTS[part.id] ?? 0);
      const pleased = part.targets.pleased;
      if (warm && pleased) for (let i = 0; i < out.length; i++) out[i] += warm * (pleased[i] - part.neutral[i]);
      if (part.closed && frame.blink > 0.002) {
        for (let i = 0; i < out.length; i++) out[i] += frame.blink * (part.closed[i] - out[i]);
      }
      let d = part.glue[0];
      for (let i = 0; i < out.length; i++) d += Math.round(out[i] * 10) / 10 + part.glue[i + 1];
      part.el.setAttribute('d', d);
    }
  };

  /** Joints given an extra swing last frame: they need one more write when it stops. */
  let swung: string[] = [];

  const draw: Rig['draw'] = (frame) => {
    if (poseDirty) applyPose();

    // reveal: each paper layer starts a little out of place
    const apart = 1 - Math.max(0, Math.min(1, frame.reveal));
    const from = (id: string, axis: 0 | 1) => (apart ? REVEAL_FROM[id][axis] * apart : 0);
    const shift = (el: Element | null, id: string) =>
      write(el, 'transform', apart ? `translate(${round(from(id, 0))} ${round(from(id, 1))})` : null);
    shift(coatBack, 'coat-back');
    shift(joggers, 'joggers');

    // breathing: the chest stretches up from the waist, shoulders, collar and neck ride on it
    const b = frame.breath;
    const stretch = 1 + 0.006 * b;
    write(
      chest,
      'transform',
      b || apart
        ? `translate(${round(from('chest', 0))} ${soft(chestPivotY * (1 - stretch) + from('chest', 1))}) scale(1 ${Math.round(stretch * 2000) / 2000})`
        : null,
    );
    for (const [id, el] of shoulders) {
      write(el, 'transform', b || apart ? `translate(${round(from(id, 0))} ${soft(-2.2 * b + from(id, 1))})` : null);
    }

    // joints that move every frame: collar and neck ride the breath, the head turns, tilts and lifts
    const extra: Record<string, [number, number, number]> = {
      'joint-collar': [0, soft(-2.5 * b + from('joint-collar', 1)), 0],
      'joint-neck': [0, soft(-2.6 * b + from('joint-neck', 1)), 0],
      'joint-head': [0, -3 * frame.lift, HEAD_TURN_DEG * frame.gazeX - 1.2 * frame.lift + frame.tilt],
    };
    for (const id in frame.swing) {
      const e = (extra[id] ??= [0, 0, 0]);
      e[2] += frame.swing[id];
    }
    for (const id of swung) extra[id] ??= [0, 0, 0];
    swung = Object.keys(frame.swing);
    for (const id in extra) {
      const joint = joints.get(id);
      if (joint) placeJoint(id, joint, extra[id][0], extra[id][1], extra[id][2]);
    }

    // face: features slide inside the head, front hair a little less (and sways), pupils the most
    const turnX = frame.gazeX * RIG_TURN_MAX.x * 0.85;
    const turnY = frame.gazeY * RIG_TURN_MAX.y * 0.85;
    const sway = Math.abs(frame.sway) > 0.02 ? frame.sway : 0;
    write(features, 'transform', turnX || turnY ? `translate(${round(turnX)} ${round(turnY)})` : null);
    write(
      hairFront,
      'transform',
      turnX || turnY || sway
        ? `translate(${round(turnX * HAIR_PARALLAX)} ${round(turnY * HAIR_PARALLAX)}) rotate(${round(sway)} ${hairFrontPivot})`
        : null,
    );
    write(hairBack, 'transform', sway ? `rotate(${round(sway * 0.4)} ${hairBackPivot})` : null);
    for (const pupil of pupils) {
      let x = frame.gazeX * PUPIL_REACH.x;
      let y = frame.gazeY * PUPIL_REACH.y;
      for (const e of RIG_EXPRESSIONS) {
        const offset = pupil.offsets[e];
        const w = frame.expression[e] ?? 0;
        if (offset && w) {
          x += offset[0] * w;
          y += offset[1] * w;
        }
      }
      x = Math.max(-7.5, Math.min(7.5, x));
      y = Math.max(-3.4, Math.min(3.4, y));
      write(pupil.el, 'transform', x || y ? `translate(${round(x)} ${round(y)})` : null);
    }

    drawFace(frame);
  };

  return { head, setPose, pose: () => pose, draw };
}

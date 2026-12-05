/** @format */

'use client';

import { useCallback, useEffect, useRef, type CSSProperties } from 'react';
import { useAnimationFrame, useReducedMotion, type MotionValue } from 'motion/react';
import { RIG_MARKUP, RIG_POSES, RIG_SIZE, RIG_VARS, type RigPose, type RigPoseName } from '../data/activeRig';
import {
  REST_FRAME,
  createRig,
  scopeRigMarkup,
  withArm,
  type Rig,
  type RigExpression,
  type RigFrame,
} from '../lib/rig';
import '../styles/paper-character.css';

/** Parts of the figure to frame, in rig viewBox units: x, y, width, height. */
export const CHARACTER_CROPS = {
  full: [0, 0, RIG_SIZE.width, RIG_SIZE.height],
  /** Head down to the upper thigh. */
  half: [237, 45, 446, 985],
  /** Head and chest. */
  bust: [237, 45, 446, 600],
} as const;

/** A point this far to the side / above or below his eyes turns them all the way. */
const GAZE_RANGE = { x: 820, y: 300 };
const CURSOR_PULL = 0.65;
/** After this long without the cursor moving, his eyes drift back. */
const CURSOR_HOLD_MS = 2600;
const POSE_BLEND_MS = 650;
const BREATH_MS = 5200;
/** Expressions, warmth and tilt close most of the gap in about 300 ms. */
const FACE_EASE_MS = 95;
/** One wave: hand up, a few swings of the forearm, hand down. */
const WAVE = { up: 480, swing: 1250, down: 560 };
/** The outfit wipe crosses the figure in this long. */
const WIPE_MS = 780;
/** How long a glance away lasts before his eyes come back. */
const GLANCE_MS = 1100;

const clamp = (v: number, lo = -1, hi = 1) => Math.max(lo, Math.min(hi, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const toward = (now: number, want: number, dt: number, ms: number) => now + (want - now) * (1 - Math.exp(-dt / ms));

export type CharacterExpression = RigExpression | Partial<Record<RigExpression, number>>;

export interface CharacterOutfit {
  /** <defs> and #character of another outfit on the same rig. */
  markup: string;
  /** That outfit's colours, as CSS variables. */
  vars: Record<string, string>;
}

export interface PaperCharacterProps {
  /** A pose by name, or a pose object (memoise it: a new object is a new pose). */
  pose?: RigPoseName | RigPose;
  crop?: keyof typeof CHARACTER_CROPS;
  /**
   * Where he should look: a function returning a point on screen (viewport
   * px), or null. It is called when it changes identity, so memoise it on
   * whatever decides the target.
   */
  lookAt?: (() => { x: number; y: number } | null) | null;
  /** When he has nothing to look at, let his eyes drift after the cursor. */
  followCursor?: boolean;
  /** Where his eyes rest when nothing else has them, -1 to 1 on each axis. */
  restGaze?: { x: number; y: number };
  /** His mood: one expression, or a mix of them by weight. Blends over about 300 ms. */
  expression?: CharacterExpression | null;
  /** 0 to 1: a little extra lift of the mustache and brows. */
  warmth?: number;
  /** Extra head tilt in degrees, positive toward screen right. */
  tilt?: number;
  /** Bump this number to play the small "aha": eyebrows up, a lift of the head. */
  aha?: number;
  /** Bump this number to wave once with the screen-right hand, then return to the pose. */
  wave?: number;
  /** Change this to a non-zero number to make him glance away for a moment. */
  glance?: number;
  /** A second outfit on the same rig, for `wipe`. */
  outfit?: CharacterOutfit | null;
  /** Wipe the second outfit in (`on`) from one side with a wavy seam, or back out. */
  wipe?: { on: boolean; from: 'left' | 'right' };
  /** 0 to 1, read every frame: his paper layers settle into place as it reaches 1. */
  reveal?: MotionValue<number>;
  /** His horizontal position on screen, read every frame: the front hair sways as it changes. */
  travel?: MotionValue<number>;
  /** A still picture: pose and expression are applied once, nothing moves. */
  still?: boolean;
  /** Give each copy on a page its own prefix: the rig's ids are scoped with it. */
  idPrefix?: string;
  /** Accessible name. Leave it out when he is decoration beside labelled content. */
  label?: string;
  className?: string;
}

const poseOf = (pose: RigPoseName | RigPose): RigPose => (typeof pose === 'string' ? RIG_POSES[pose] : pose);

function weightsOf(expression: CharacterExpression | null | undefined): Partial<Record<RigExpression, number>> {
  if (!expression) return {};
  return typeof expression === 'string' ? { [expression]: 1 } : expression;
}

/** CSS polygons for the two outfits either side of a wavy, slightly leaning seam. */
function seamClips(progress: number, from: 'left' | 'right', now: number): [string, string] {
  const e = smooth(progress);
  const at = from === 'left' ? -14 + 128 * e : 114 - 128 * e;
  const seam: string[] = [];
  const rows = 14;
  for (let i = 0; i <= rows; i++) {
    const v = i / rows;
    const wave = 3.4 * Math.sin(i * 0.85 + now / 390) + 1.9 * Math.sin(i * 2.05 - now / 240);
    const lean = (v - 0.5) * (from === 'left' ? -9 : 9);
    seam.push(`${(at + wave + lean).toFixed(2)}% ${(v * 110 - 5).toFixed(1)}%`);
  }
  const left = `polygon(-40% -5%, ${seam.join(', ')}, -40% 105%)`;
  const right = `polygon(140% -5%, ${seam.join(', ')}, 140% 105%)`;
  // [first outfit, second outfit]: the second one comes in from the side the wipe started on
  return from === 'left' ? [right, left] : [left, right];
}

/**
 * The paper-cut character as inline SVG, alive but quiet: he breathes, blinks,
 * looks where he is told to, changes pose and mood, and can swap outfits.
 *
 * The art is the generated rig of the active version, injected once; after that every change is
 * an attribute written from an animation frame, never React state.
 */
export function PaperCharacter({
  pose = 'idle',
  crop = 'half',
  lookAt = null,
  followCursor = false,
  restGaze,
  expression = null,
  warmth = 0,
  tilt = 0,
  aha = 0,
  wave = 0,
  glance = 0,
  outfit = null,
  wipe,
  reveal,
  travel,
  still = false,
  idPrefix = 'pc-',
  label,
  className,
}: PaperCharacterProps) {
  const reduced = useReducedMotion() ?? false;
  const boxRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const altSvgRef = useRef<SVGSVGElement | null>(null);
  const rigRef = useRef<Rig | null>(null);
  const altRigRef = useRef<Rig | null>(null);

  // Everything the frame loop reads and writes. It never causes a render.
  const live = useRef({
    pose: poseOf(pose),
    from: null as RigPose | null,
    poseAt: -1,
    onScreen: true,
    target: null as { x: number; y: number } | null,
    cursor: null as { x: number; y: number; at: number } | null,
    rest: restGaze ?? { x: 0, y: 0 },
    eyes: { x: 0, y: 0 },
    gaze: { x: 0, y: 0 },
    eyesAt: 0,
    blinkAt: 0,
    blinkFrom: -1,
    ahaFrom: -1,
    ahaSeen: aha,
    waveFrom: -1,
    waveSeen: wave,
    wavePhase: 0,
    glanceFrom: -1,
    glanceSeen: glance,
    mood: weightsOf(expression),
    face: {} as Partial<Record<RigExpression, number>>,
    warmth,
    tilt,
    sway: 0,
    swayV: 0,
    travelAt: null as number | null,
    wipe: wipe?.on ? 1 : 0,
    wipeOn: wipe?.on ?? false,
    wipeFrom: wipe?.from ?? ('left' as 'left' | 'right'),
    clipKey: '',
    drawn: false,
    frame: { ...REST_FRAME, expression: {}, swing: {} } as RigFrame,
  });

  /** Both outfits take every pose together. */
  const setPoses = useCallback((to: RigPose, from?: RigPose, t?: number) => {
    rigRef.current?.setPose(to, from, t);
    altRigRef.current?.setPose(to, from, t);
  }, []);

  // Inject the art once this <g> exists. React never looks inside it again.
  const attach = useCallback(
    (host: SVGGElement | null) => {
      if (!host) return;
      host.innerHTML = scopeRigMarkup(RIG_MARKUP, idPrefix);
      const rig = createRig(host, idPrefix);
      rig.setPose(live.current.pose);
      rig.draw({ ...REST_FRAME, expression: live.current.mood });
      rigRef.current = rig;
      live.current.drawn = false;
      return () => {
        rigRef.current = null;
        host.innerHTML = '';
      };
    },
    [idPrefix],
  );

  const altMarkup = outfit?.markup ?? null;
  const attachAlt = useCallback(
    (host: SVGGElement | null) => {
      if (!host || !altMarkup) return;
      const prefix = `${idPrefix}alt-`;
      host.innerHTML = scopeRigMarkup(altMarkup, prefix);
      const rig = createRig(host, prefix);
      rig.setPose(rigRef.current?.pose() ?? live.current.pose);
      altRigRef.current = rig;
      live.current.clipKey = '';
      return () => {
        altRigRef.current = null;
        host.innerHTML = '';
      };
    },
    [idPrefix, altMarkup],
  );

  /** Where his eyes are on screen, refreshed at most a few times a second. */
  const eyesOnScreen = useCallback((now: number) => {
    const s = live.current;
    const head = rigRef.current?.head;
    if (head && now - s.eyesAt > 250) {
      const r = head.getBoundingClientRect();
      s.eyes = { x: r.left + r.width / 2, y: r.top + r.height * 0.55 };
      s.eyesAt = now;
    }
    return s.eyes;
  }, []);

  useEffect(() => {
    const s = live.current;
    const next = poseOf(pose);
    if (s.pose === next) return;
    s.from = rigRef.current?.pose() ?? s.pose;
    s.pose = next;
    s.poseAt = performance.now();
    s.waveFrom = -1; // a new pose ends a wave in progress
    s.wavePhase = 0;
    s.drawn = false;
  }, [pose]);

  useEffect(() => {
    const s = live.current;
    const point = lookAt?.() ?? null;
    if (!point) {
      s.target = null;
      return;
    }
    s.eyesAt = 0;
    const eyes = eyesOnScreen(performance.now());
    s.target = { x: clamp((point.x - eyes.x) / GAZE_RANGE.x), y: clamp((point.y - eyes.y) / GAZE_RANGE.y) };
  }, [lookAt, eyesOnScreen]);

  useEffect(() => {
    const s = live.current;
    s.mood = weightsOf(expression);
    s.warmth = warmth;
    s.tilt = tilt;
    s.rest = restGaze ?? { x: 0, y: 0 };
    s.wipeOn = wipe?.on ?? false;
    // the side is fixed for the length of one wipe: it only changes while fully formal
    if (s.wipe <= 0) s.wipeFrom = wipe?.from ?? 'left';
    s.drawn = false;
  }, [expression, warmth, tilt, restGaze, wipe]);

  useEffect(() => {
    const s = live.current;
    const now = performance.now();
    // only a number going up is a trigger: a counter that resets is not
    if (aha !== s.ahaSeen) {
      if (aha > s.ahaSeen) s.ahaFrom = now;
      s.ahaSeen = aha;
    }
    if (wave !== s.waveSeen) {
      if (wave > s.waveSeen) {
        s.waveFrom = now;
        s.wavePhase = 0;
      }
      s.waveSeen = wave;
    }
    if (glance !== s.glanceSeen) {
      s.glanceSeen = glance;
      if (glance) s.glanceFrom = now;
    }
  }, [aha, wave, glance]);

  useEffect(() => {
    if (!followCursor || reduced || still) return;
    const s = live.current;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const now = performance.now();
      const eyes = eyesOnScreen(now);
      s.cursor = {
        x: clamp((e.clientX - eyes.x) / GAZE_RANGE.x) * CURSOR_PULL,
        y: clamp((e.clientY - eyes.y) / GAZE_RANGE.y) * CURSOR_PULL,
        at: now,
      };
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      s.cursor = null;
    };
  }, [followCursor, reduced, still, eyesOnScreen]);

  // Nothing is drawn while he is off screen.
  useEffect(() => {
    const el = boxRef.current;
    if (!el || still) return;
    const s = live.current;
    const io = new IntersectionObserver(([entry]) => {
      s.onScreen = entry.isIntersecting;
    });
    io.observe(el);
    return () => io.disconnect();
  }, [still]);

  useAnimationFrame((_, delta) => {
    const rig = rigRef.current;
    const s = live.current;
    if (!rig) return;
    // a still picture is drawn once per change; a live one only while it can be seen
    if (still ? s.drawn : !s.onScreen || document.hidden) return;
    s.drawn = true;
    const now = performance.now();
    const dt = Math.min(delta, 64);
    const calm = reduced || still;
    const f = s.frame;

    // pose: blend from wherever he was
    if (s.poseAt >= 0) {
      const t = calm ? 1 : Math.min(1, (now - s.poseAt) / POSE_BLEND_MS);
      setPoses(s.pose, s.from ?? undefined, smooth(t));
      if (t >= 1) s.poseAt = -1;
    }

    // a wave borrows the screen-right arm from the wave pose, then gives it back
    let swinging = false;
    if (s.waveFrom >= 0 && !calm) {
      const t = now - s.waveFrom;
      const waving = withArm(s.pose, RIG_POSES.wave, 'right');
      if (t < WAVE.up) {
        if (s.wavePhase === 0) {
          s.from = rig.pose();
          s.wavePhase = 1;
        }
        setPoses(waving, s.from ?? undefined, smooth(t / WAVE.up));
      } else if (t < WAVE.up + WAVE.swing) {
        if (s.wavePhase < 2) {
          setPoses(waving);
          s.wavePhase = 2;
        }
        const u = (t - WAVE.up) / WAVE.swing;
        f.swing['joint-right-elbow'] = 10 * Math.sin(u * Math.PI * 5) * Math.sin(u * Math.PI);
        swinging = true;
      } else if (t < WAVE.up + WAVE.swing + WAVE.down) {
        setPoses(s.pose, waving, smooth((t - WAVE.up - WAVE.swing) / WAVE.down));
      } else {
        setPoses(s.pose);
        s.waveFrom = -1;
        s.wavePhase = 0;
      }
    } else if (s.waveFrom >= 0) {
      s.waveFrom = -1;
    }
    if (!swinging) delete f.swing['joint-right-elbow'];

    // eyes: the given target first, then a recent cursor, then where they rest
    const cursor = s.cursor && now - s.cursor.at < CURSOR_HOLD_MS ? s.cursor : null;
    let want = s.target ?? cursor ?? s.rest;
    if (s.glanceFrom >= 0) {
      // a glance away: off to the side he was not looking at, and a little down
      if (now - s.glanceFrom < GLANCE_MS) want = { x: s.rest.x > 0 ? -0.95 : 0.95, y: 0.35 };
      else s.glanceFrom = -1;
    }
    const ease = calm ? 1 : 1 - Math.exp(-dt / 140);
    const gazeWas = s.gaze.x;
    s.gaze.x += (want.x - s.gaze.x) * ease;
    s.gaze.y += (want.y - s.gaze.y) * ease;
    f.gazeX = Math.abs(s.gaze.x) < 0.002 ? 0 : s.gaze.x;
    f.gazeY = Math.abs(s.gaze.y) < 0.002 ? 0 : s.gaze.y;

    if (calm) {
      f.breath = 0;
      f.blink = 0;
    } else {
      f.breath = 0.5 - 0.5 * Math.cos((now / BREATH_MS) * Math.PI * 2);
      if (s.blinkAt === 0) s.blinkAt = now + 1800 + Math.random() * 2400;
      if (s.blinkFrom < 0 && now >= s.blinkAt) s.blinkFrom = now;
      if (s.blinkFrom >= 0) {
        const t = now - s.blinkFrom;
        f.blink = t < 70 ? smooth(t / 70) : t < 115 ? 1 : t < 255 ? 1 - smooth((t - 115) / 140) : 0;
        if (t >= 255) {
          s.blinkFrom = -1;
          s.blinkAt = now + 3000 + Math.random() * 3000;
        }
      } else {
        f.blink = 0;
      }
    }

    // the "aha": up fast, held a moment, then let go
    let glow = 0;
    if (s.ahaFrom >= 0) {
      const t = now - s.ahaFrom;
      if (calm) glow = t < 700 ? 1 : 0;
      else glow = t < 170 ? smooth(t / 170) : t < 520 ? 1 : t < 1050 ? 1 - smooth((t - 520) / 530) : 0;
      if (t >= 1050) s.ahaFrom = -1;
      if (still) s.drawn = false; // let the swap back happen
    }
    f.lift = calm ? 0 : glow;

    // mood: every expression eases to its weight; the aha adds on top of "pleased"
    for (const name of ['sad', 'unsure', 'pleased', 'very-happy'] as const) {
      const goal = s.mood[name] ?? 0;
      const weight = calm ? goal : toward(s.face[name] ?? 0, goal, dt, FACE_EASE_MS);
      s.face[name] = Math.abs(weight - goal) < 0.003 ? goal : weight;
      f.expression[name] = s.face[name];
    }
    f.expression.pleased = Math.min(1, (f.expression.pleased ?? 0) + 0.85 * glow * (1 - (f.expression['very-happy'] ?? 0)));
    f.warmth = calm ? s.warmth : toward(f.warmth, s.warmth, dt, FACE_EASE_MS * 1.4);
    f.tilt = calm ? s.tilt : toward(f.tilt, s.tilt, dt, FACE_EASE_MS * 1.6);

    // front hair: a soft spring pushed by how fast he is moving and turning his head
    if (calm) {
      f.sway = 0;
    } else {
      const x = travel ? travel.get() : null;
      const speed = x !== null && s.travelAt !== null ? ((x - s.travelAt) / dt) * 1000 : 0;
      s.travelAt = x;
      const push = clamp(-speed / 700) * 4.5 - ((s.gaze.x - gazeWas) / dt) * 260;
      s.swayV += ((push - s.sway) * 55 - s.swayV * 8.5) * (dt / 1000);
      s.sway = clamp(s.sway + s.swayV * (dt / 1000), -7, 7);
      f.sway = s.sway;
    }

    f.reveal = reveal && !calm ? reveal.get() : 1;

    rig.draw(f);

    // outfit wipe: two copies of him, each clipped to its side of a wavy seam
    const alt = altRigRef.current;
    const first = svgRef.current;
    const second = altSvgRef.current;
    if (!alt || !first || !second) {
      if (first && s.clipKey !== 'one') {
        first.style.clipPath = '';
        first.style.visibility = '';
        s.clipKey = 'one';
      }
      return;
    }
    const goal = s.wipeOn ? 1 : 0;
    if (s.wipe !== goal) s.wipe = calm ? goal : clamp(s.wipe + (goal > s.wipe ? 1 : -1) * (dt / WIPE_MS), 0, 1);
    if (s.wipe > 0) alt.draw(f);
    if (s.wipe <= 0 || s.wipe >= 1) {
      const key = s.wipe <= 0 ? 'first' : 'second';
      if (s.clipKey !== key) {
        first.style.clipPath = '';
        second.style.clipPath = '';
        first.style.visibility = s.wipe <= 0 ? '' : 'hidden';
        second.style.visibility = s.wipe <= 0 ? 'hidden' : '';
        s.clipKey = key;
      }
    } else {
      const [a, b] = seamClips(s.wipe, s.wipeFrom, now);
      first.style.visibility = '';
      second.style.visibility = '';
      first.style.clipPath = a;
      second.style.clipPath = b;
      s.clipKey = 'both';
    }
  });

  const [vx, vy, vw, vh] = CHARACTER_CROPS[crop];
  const viewBox = `${vx} ${vy} ${vw} ${vh}`;

  return (
    <div
      ref={boxRef}
      className={`paper-character${className ? ` ${className}` : ''}`}
      style={{ aspectRatio: `${vw} / ${vh}` }}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <svg
        ref={svgRef}
        className="paper-character__art"
        viewBox={viewBox}
        preserveAspectRatio="xMidYMax meet"
        style={RIG_VARS as CSSProperties}
        focusable="false"
      >
        <g ref={attach} />
      </svg>
      {outfit && (
        <svg
          ref={altSvgRef}
          className="paper-character__art"
          viewBox={viewBox}
          preserveAspectRatio="xMidYMax meet"
          style={{ ...(outfit.vars as CSSProperties), visibility: 'hidden' }}
          focusable="false"
        >
          <g ref={attachAlt} />
        </svg>
      )}
    </div>
  );
}

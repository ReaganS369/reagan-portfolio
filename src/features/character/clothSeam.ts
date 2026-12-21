/** @format */

'use client';

import type { MotionValue } from 'motion/react';
import { Noise } from './noise';
import { contact, hoverPull, NOSE_LINE, PULL_END, PULL_START, revealTilt, seam } from './outfitSplit';

/**
 * The casual | formal seam as a curtain (boss: "the mouse is like wind on a
 * curtain"). Shared by the fixed desktop avatar (ScrollAvatar) and the hero
 * avatar on phones and tablets (HomeHero).
 *
 * - Alive: the seam rests on his nose line (the middle of his face), with a
 *   small Perlin wave on top (main-before-v2's noise). Each load it arrives
 *   straight on the nose and the wave fades in over WAVE_IN_S.
 * - Hover: main-before-v2's cursor wake, stretched: a passing pointer draws
 *   the seam along its direction of motion and leaves a curve behind that
 *   fades; the slower the pointer, the longer the stretch and the wake. A
 *   hover never swaps.
 * - Holding: a drag on the grab strip (SeamHandle) holds the cloth at the
 *   grab point, which follows the hand exactly; the rest hangs and lags.
 *   Released past an end it swaps; released earlier it swings back.
 * - Smooth: ~120 points joined by quadratic curves in a clip-path `path()`,
 *   and a 1px hairline (--seam-line) drawn along the same curve.
 *
 * One rAF loop per avatar. It sleeps while the avatar is off screen, hidden or
 * not laid out, and redraws every frame while awake. prefers-reduced-motion:
 * no wave, no hover, a still seam
 * (the drag still works).
 */

export interface ClothSeamTargets {
  /** Clipped to the LEFT of the seam. */
  casual: () => HTMLElement | null;
  /** Clipped to the right of it (1px under, so no gap ever shows). */
  formal: () => HTMLElement | null;
  /** The hairline: a <path> in an <svg> laid over the same box. */
  line: () => SVGPathElement | null;
  /** The seam's ends, % of the box width (top edge, bottom edge). */
  ends: () => { top: number; bottom: number };
  /** False while the avatar is off screen: the loop sleeps. */
  onScreen: () => boolean;
  /** Changes that must wake a sleeping loop (scroll-linked values). */
  wake: MotionValue<number>[];
}

const POINTS = 120;
/** main-before-v2's box width: its wave amplitude and push radius were tuned on it. */
const REF_W = 855;

/* Idle: the seam rests on the nose line (outfitSplit's NOSE_LINE, the nose
   tip, % of the box) with a small wave on top. No drift: a wander toward the
   left eye started at a random point each load and could leave the line on
   the eye after a reload. */
const WAVE_AMP = (32 / 855) * 100; // % of the box: main-before-v2's 32 px wave on its 855 px box (3.74%)
/** Seconds for the wave to grow from 0 to full once the seam reaches the nose. */
const WAVE_IN_S = 1;

/* Hover: main-before-v2's cursor maths, exactly (ScrollAvatar ~448-530):
   radius max(160, speed*1.8), push (dir*22 + cos(angle)*speed*0.35)*force,
   v += push*0.05, spring 0.01, damping 0.9, x += v*1.5, clamp 100, a round
   influence; in its own px on its 855 px box, scaled to ours so phones match.
   Only a VERY slow pointer (moving under H_SLOW_PX_S on screen) leaves a
   longer trail: a softer spring, a longer-lasting wake and a longer reach
   along the line. A hover never swaps. */
const H_RADIUS = 160;
const H_RADIUS_SPEED = 1.8;
const H_REPEL = 22;
const H_PULL = 0.35;
const H_GAIN = 0.05;
const H_SPRING = 0.01;
const H_DAMP = 0.9;
const H_TRAVEL = 100;
const H_REACH = 1; // round, as main-before-v2
/** very slow pointer: under this many screen px per second (full effect below it, none at twice it) */
const H_SLOW_PX_S = 20;
const H_SLOW_SPRING = 0.0015; // soft enough that a slow pull can carry the line to PULL_END
const H_SLOW_DAMP = 0.96;
const H_SLOW_REACH = 4;
/* Soft limit (no wall): instead of main-before-v2's hard ±H_TRAVEL clamp, the
   push eases off as the bend nears H_SOFT × H_TRAVEL (H_SOFT_SLOW for a very
   slow pointer), so the line stretches further and slows to a stop. Only a
   slow pull can carry it past PULL_END / PULL_START, which swaps. */
const H_SOFT = 1.6;
const H_SOFT_SLOW = 4.5;
/** How slow (0 fast … 1 very slow) a hover must be before it may swap. */
const H_SWAP_SLOWNESS = 0.5;
/** Neighbour smoothing passes per frame: every bend is a wide curve, never a corner. */
const RELAX_PASSES = 3;
/* First reveal: the scroll's lean (top leads, bottom follows) around the
   same pivot, 14% down the box (ScrollAvatar's SPLIT_PIVOT_FROM). */
const REVEAL_PIVOT = 0.14;

/* The hanging cloth. A held contact bends the seam with a bell-shaped falloff
   that widens the further it is pulled (so the ends stay near rest until the
   pull is large); points are stiff near the contact and looser, later and
   swingier away from it. Let go, the cloth springs back with a slight swing. */
const HOLD_SPREAD = 0.06; // bell width at the contact, fraction of the height
const HOLD_SPREAD_GROW = 0.25; // added per full-width pull
const NEAR_K = 0.3; // spring at the contact
const FAR_K = 0.02; // spring far from it
const DAMPING = 0.87;
/** How much the cloth lags a moving seam (slide-in, a swap's follow-through). */
const TRAIL = 0.3;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export function runClothSeam(t: ClothSeamTargets): () => void {
  const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const noise = new Noise(Math.random());
  const offX = new Float32Array(POINTS + 1);
  const offV = new Float32Array(POINTS + 1);
  const xs = new Float32Array(POINTS + 1);

  // pointer (main-before-v2's mouse): client coords; its smoothed position in
  // the box's px (sx, sy), speed (vs, its px per frame) and direction (a)
  const m = { cx: 0, cy: 0, lx: 0, ly: 0, sx: 0, sy: 0, vs: 0, a: 0, set: false, fresh: true };
  /** 0 = fast, 1 = slow: how long the wake is (eases, so a slow pass leaves a long wake) */
  let slowness = 0;
  let lastSeam = seam.get();
  let raf = 0;
  let last = 0;
  let time = Math.random() * 100;
  /** 0 → 1: the wave fades in after the seam first reaches the nose line. */
  let waveIn = 0;
  let arrived = false;
  let lastKey = '';
  let lastLine = '';
  let lastEls: [HTMLElement | null, HTMLElement | null] = [null, null];
  let size = { w: 0, h: 0 };

  const box = () => t.formal() ?? t.casual();

  /** Pointer in the box's own px (it may be scaled by the scroll); null when outside. */
  const localPointer = () => {
    const el = box();
    if (!el || !m.set || !size.w) return null;
    const r = el.getBoundingClientRect();
    if (!r.width) return null;
    const sc = r.width / size.w;
    const x = (m.cx - r.left) / sc;
    const y = (m.cy - r.top) / sc;
    return { x, y, sc, inside: y >= 0 && y <= size.h && x >= -40 / sc && x <= size.w + 40 / sc };
  };

  const curve = (shift: number) => {
    const { h } = size;
    const dy = h / POINTS;
    let d = '';
    for (let i = 1; i < POINTS; i++) {
      const mx = (xs[i] + xs[i + 1]) / 2 + shift;
      d += ` Q${(xs[i] + shift).toFixed(1)} ${(i * dy).toFixed(1)} ${mx.toFixed(1)} ${((i + 0.5) * dy).toFixed(1)}`;
    }
    return `${d} L${(xs[POINTS] + shift).toFixed(1)} ${h.toFixed(1)}`;
  };

  const setLine = (d: string, opacity: number) => {
    const path = t.line();
    if (!path) return;
    const svg = path.ownerSVGElement;
    const vb = `0 0 ${size.w.toFixed(1)} ${size.h.toFixed(1)}`;
    if (svg && svg.getAttribute('viewBox') !== vb) svg.setAttribute('viewBox', vb);
    const key = `${d}|${opacity.toFixed(2)}`;
    if (key === lastLine) return;
    lastLine = key;
    path.setAttribute('d', d || 'M0 0');
    path.style.opacity = opacity.toFixed(2);
  };

  /** Returns true while the seam still needs frames. */
  const draw = (f: number) => {
    const casual = t.casual();
    const formal = t.formal();
    const el = formal ?? casual;
    if (!el) return false;
    // A newly mounted half starts from its CSS clip: redraw it.
    if (lastEls[0] !== casual || lastEls[1] !== formal) {
      lastEls = [casual, formal];
      lastKey = '';
    }
    size = { w: el.offsetWidth, h: el.offsetHeight };
    const { w: W, h: H } = size;
    if (!W || !H) return false;
    const reduced = reducedMq.matches;
    const k = W / REF_W;

    if (!casual) {
      // One look shows whole: no seam.
      if (formal && lastKey !== 'whole') {
        lastKey = 'whole';
        formal.style.clipPath = '';
      }
      setLine('', 0);
      return false;
    }

    const ends = t.ends();
    // first reveal: lean like the scroll (top leads, bottom follows)
    const rt = reduced ? 0 : revealTilt.get();
    const top = ends.top + rt * REVEAL_PIVOT;
    const bottom = ends.bottom - rt * (1 - REVEAL_PIVOT);
    if (top <= -2 && bottom <= -2) {
      // Wiped out to the left (scroll) or pulled whole to the formal side.
      if (lastKey !== 'formal') {
        lastKey = 'formal';
        casual.style.clipPath = 'inset(0 100% 0 0)';
        if (formal) formal.style.clipPath = 'none';
      }
      setLine('', 0);
      offX.fill(0);
      offV.fill(0);
      // parked hidden (outfitSplit's SEAM_HIDDEN): the jump back to the edge
      // when the split comes in is not a seam move (no trail kick)
      lastSeam = Math.max(0, seam.get());
      return false;
    }

    /* ---- the pointer ---- */
    const p = fine && !reduced ? localPointer() : null;
    if (p) {
      if (m.fresh) {
        m.sx = m.lx = p.x;
        m.sy = m.ly = p.y;
        m.fresh = false;
      }
      // per rendered frame, exactly as main-before-v2 (its feel follows the
      // display's frame rate, so this matches it on the same screen)
      m.sx += (p.x - m.sx) * 0.1;
      m.sy += (p.y - m.sy) * 0.1;
      const dx = p.x - m.lx;
      const dy = p.y - m.ly;
      const d = Math.hypot(dx, dy) / k; // its px per frame
      m.vs = Math.min(100, m.vs + (d - m.vs) * 0.1);
      if (d > 0.01) m.a = Math.atan2(dy, dx);
      m.lx = p.x;
      m.ly = p.y;
    }
    // very slow and still moving (a resting pointer is not "slow": it keeps main-before-v2's maths)
    const vScreen = p ? (m.vs * k * p.sc * 60) / Math.max(0.25, f) : 0;
    const slowNow = p && p.inside && vScreen > 2 ? 1 - clamp01((vScreen - H_SLOW_PX_S) / H_SLOW_PX_S) : 0;
    slowness += (slowNow - slowness) * Math.min(1, 0.05 * f);

    const seamNow = seam.get();
    const sAvg = (top + bottom) / 2;
    // Wave and bends fade out near either edge, so a whole outfit never shows a sliver of the other.
    const edge = clamp01(Math.min(sAvg, 100 - sAvg) / 12);
    const baseAt = (y: number) => ((top + (bottom - top) * (y / H)) / 100) * W;
    // idle: centred on the nose line. The line arrives straight; the wave
    // grows in over WAVE_IN_S from the first frame the seam sits on the nose.
    if (!arrived && Math.abs(sAvg - NOSE_LINE) < 0.5) arrived = true;
    if (arrived) waveIn = clamp01(waveIn + f / 60 / WAVE_IN_S);
    const waveGain = waveIn * waveIn * (3 - 2 * waveIn);
    const waveAt = (y: number) =>
      reduced || !waveGain
        ? 0
        : (noise.perlin2(y * 0.0018 / k + time * 0.15, 0) + noise.perlin2(y * 0.0042 / k - time * 0.08, 24.7) * 0.35) *
          (WAVE_AMP / 100) *
          W *
          waveGain;

    /* ---- the cloth: idle wave + a hanging, springy deformation ---- */
    const ds = ((seamNow - lastSeam) / 100) * W;
    lastSeam = seamNow;
    const held = contact.y >= 0;
    // the displacement the contact needs to sit exactly under the hand
    const cy = contact.y * H;
    const pull = held ? (contact.x / 100) * W - baseAt(cy) - waveAt(cy) : 0;
    const spread = HOLD_SPREAD + HOLD_SPREAD_GROW * Math.min(1, Math.abs(pull) / W);
    let moving = held || Math.abs(ds) > 0.05;
    // hover (main-before-v2's maths, stretched; see the constants)
    const hovering = !!p && p.inside && !held;
    const radius = Math.max(H_RADIUS, m.vs * H_RADIUS_SPEED) * k;
    const reach = H_REACH + (H_SLOW_REACH - H_REACH) * slowness;
    const spring = H_SPRING + (H_SLOW_SPRING - H_SPRING) * slowness;
    const damp = H_DAMP + (H_SLOW_DAMP - H_DAMP) * slowness;
    const travel = H_TRAVEL * k;
    // One push direction for the whole bend, read where the pointer is: rows
    // above and below that sit on the other side of the pointer used to be
    // pushed the opposite way, which folded the line into a hard corner.
    let hoverDir = 0;
    let hoverDx = 0;
    if (hovering) {
      const iy = Math.max(0, Math.min(POINTS, Math.round((m.sy / H) * POINTS)));
      hoverDx = baseAt(m.sy) + waveAt(m.sy) + offX[iy] - m.sx;
      hoverDir = hoverDx >= 0 ? 1 : -1;
    }
    for (let i = 0; i <= POINTS; i++) {
      const y = (i / POINTS) * H;
      const wave = waveAt(y);
      if (!reduced) {
        const dn = Math.abs(i / POINTS - contact.y);
        let target = 0;
        let stiff = spring;
        if (held) {
          target = pull * Math.exp(-((dn / spread) ** 2));
          stiff = FAR_K + (NEAR_K - FAR_K) * Math.exp(-((dn / 0.05) ** 2));
        }
        // a moving seam (slide-in, a swap's follow-through): the cloth lags it
        // (not during the leaning first reveal: it arrives straight, no overshoot)
        if (ds && !rt) offV[i] -= ds * TRAIL * (held ? 1 - Math.exp(-((dn / 0.12) ** 2)) : 1);
        if (hovering) {
          const dist = Math.hypot(hoverDx, (y - m.sy) / reach);
          if (dist < radius && dist > 0) {
            // smooth at the centre and at the rim (no cone point, no edge step)
            const q = dist / radius;
            const force = (1 - q * q) ** 2;
            const push = hoverDir * H_REPEL + Math.cos(m.a) * m.vs * H_PULL;
            offV[i] += push * force * k * H_GAIN;
          }
        }
        // held: time-based; free (hover, spring back): per frame like main-before-v2
        const fs = held ? f : f > 0 ? 1 : 0;
        offV[i] += (target - offX[i]) * stiff * fs;
        offV[i] *= (held ? DAMPING : damp) ** fs;
        if (held) {
          const lim = 1.1 * W;
          offX[i] = Math.max(-lim, Math.min(lim, offX[i] + offV[i] * fs));
        } else {
          // soft limit: outward steps shrink as the bend nears `lim`; past it
          // (the limit eases down as a slow pass ends) it relaxes back in
          const lim = travel * (H_SOFT + (H_SOFT_SLOW - H_SOFT) * slowness);
          let step = offV[i] * 1.5 * fs;
          if (step * offX[i] > 0) step *= Math.max(0, 1 - (offX[i] / lim) ** 2);
          let x = offX[i] + step;
          if (Math.abs(x) > lim) x = Math.sign(x) * (lim + (Math.abs(x) - lim) * 0.85);
          offX[i] = x;
        }
        if (held) {
          // exact under the hand
          const w = Math.exp(-((dn / 0.02) ** 2));
          offX[i] += (target - offX[i]) * w;
        }
        if (Math.abs(offV[i]) > 0.02 || Math.abs(offX[i] - target) > 0.2) moving = true;
      } else {
        // reduced motion: no springs; a drag bends the seam straight to its shape
        const dn = Math.abs(i / POINTS - contact.y);
        offX[i] = held ? pull * Math.exp(-((dn / spread) ** 2)) : 0;
        offV[i] = 0;
      }
      xs[i] = wave;
    }
    // relax kinks along the seam so every bend is a wide curve (held: one
    // pass, keeping the contact exact under the hand)
    for (let pass = 0; pass < (held ? 1 : RELAX_PASSES) && !reduced; pass++) {
      let prev = offX[0];
      for (let i = 1; i < POINTS; i++) {
        const cur = offX[i];
        const keep = held ? Math.exp(-(((i / POINTS - contact.y) / 0.03) ** 2)) : 0;
        offX[i] = cur * keep + ((prev + cur * 2 + offX[i + 1]) / 4) * (1 - keep);
        prev = cur;
      }
    }
    for (let i = 0; i <= POINTS; i++) {
      const y = (i / POINTS) * H;
      // wide bounds: a leaning line runs on past the box (clipped there) instead of folding at its edge
      xs[i] = Math.max(-0.5 * W, Math.min(1.5 * W, baseAt(y) + (xs[i] + offX[i]) * edge));
    }

    const seamPath = `M${xs[0].toFixed(1)} 0${curve(0)}`;
    const casualClip = `path('M0 0 L${xs[0].toFixed(1)} 0${curve(0)} L0 ${H.toFixed(1)} Z')`;
    if (casualClip !== lastKey) {
      lastKey = casualClip;
      casual.style.clipPath = casualClip;
      if (formal) {
        formal.style.clipPath = `path('M${W.toFixed(1)} 0 L${(xs[0] - 1).toFixed(1)} 0${curve(-1)} L${W.toFixed(1)} ${H.toFixed(1)} Z')`;
      }
    }
    setLine(seamPath, edge);
    // a slow mouse pull that carries the line past an end swaps, like a drag
    // released there; a normal or fast hover can't reach it (soft limit)
    if (hovering && slowness > H_SWAP_SLOWNESS && window.scrollY <= 8) {
      let lo = W;
      let hi = 0;
      for (let i = 0; i <= POINTS; i++) {
        if (xs[i] < lo) lo = xs[i];
        if (xs[i] > hi) hi = xs[i];
      }
      if ((hi / W) * 100 >= PULL_END) hoverPull('casual');
      else if ((lo / W) * 100 <= PULL_START) hoverPull('formal');
    }
    return moving || !reduced;
  };

  /* ---- the loop ---- */
  // Every frame is redrawn (the idle wave too, like main-before-v2).
  const step = (f: number) => {
    const again = draw(f);
    return again;
  };
  const loop = (now: number) => {
    raf = 0;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    time += dt;
    if (document.hidden) {
      last = 0;
      return;
    }
    if (!t.onScreen()) {
      // off screen: one last still frame (so a scroll that ended past the
      // hero leaves the wipe finished), then sleep
      step(0);
      last = 0;
      return;
    }
    if (step(dt * 60)) raf = requestAnimationFrame(loop);
    else last = 0;
  };
  const start = () => {
    if (!raf) raf = requestAnimationFrame(loop);
  };

  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    m.cx = e.clientX;
    m.cy = e.clientY;
    m.set = true;
    if (t.onScreen()) start();
  };
  const onLeave = () => {
    m.set = false;
    m.fresh = true;
    m.vs = 0;
    start();
  };

  step(1);
  start();
  const unsubs = [...t.wake.map((v) => v.on('change', start)), seam.on('change', start)];
  const onScroll = () => start();
  document.addEventListener('visibilitychange', start);
  window.addEventListener('resize', start);
  window.addEventListener('scroll', onScroll, { passive: true });
  reducedMq.addEventListener('change', start);
  if (fine) {
    window.addEventListener('pointermove', onPointer, { passive: true });
    document.documentElement.addEventListener('mouseleave', onLeave);
    window.addEventListener('blur', onLeave);
  }
  return () => {
    if (raf) cancelAnimationFrame(raf);
    unsubs.forEach((u) => u());
    document.removeEventListener('visibilitychange', start);
    window.removeEventListener('resize', start);
    window.removeEventListener('scroll', onScroll);
    reducedMq.removeEventListener('change', start);
    window.removeEventListener('pointermove', onPointer);
    document.documentElement.removeEventListener('mouseleave', onLeave);
    window.removeEventListener('blur', onLeave);
  };
}

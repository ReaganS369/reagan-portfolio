/** @format */

'use client';

import { RefObject, useState, useLayoutEffect, useEffect, useRef } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useMotionValue,
  useSpring,
  useReducedMotion,
  cubicBezier,
} from 'motion/react';
import { characterHandoff } from '@/src/features/paper-character/stage';
import { CHAR_RATIO } from '@/src/config/character';
import { optimizedSrc } from '@/src/lib/optimizedImage';
import { CharacterArt } from '@/src/features/character/CharacterArt';
import { useCharacterState } from '@/src/features/character/store';
import { useLiveCharacter } from '@/src/features/character/live';
import { useMediaQuality } from '@/src/lib/media/quality';
import './scroll-avatar.css';

interface ScrollAvatarProps {
  heroRef: RefObject<HTMLElement | null>;
  /** Hidden while a cinematic hero video covers the avatar spot. */
  suppressed?: boolean;
}

/** natural image aspect: 535 × 1809 (the kit canvas; same as the old PNGs) */
const IMG_RATIO = CHAR_RATIO;

/** Portion of the character's height framed inside the 3D card — a tight
 *  head-and-chest portrait rather than the full standing body. */
const CARD_PORTRAIT_FRACTION = 0.34;

/** Fraction of the (scaled) character height cropped ABOVE the card's top
 *  edge, so the top of the hair runs out of frame like a real portrait. */
const CARD_TOP_CROP = 0.05;

/* ----------------------------------------------------------------------------
   The casual | formal seam
   ----------------------------------------------------------------------------
   Two layers share one seam polygon: casual is clipped to its left, formal to
   its right (so the suit's wider shoulders never peek past the shirt). The seam leans and wipes with scroll,
   flows gently on its own, and bends away from the pointer (Round 1's
   interaction, restored). The loop runs only while the hero is on screen.
   Rest position: 46.7% (x = 500 of 1070 at 2x), ChatGPT's Round 7 pick for
   the split-fitted presets: the undershirt meets the dark suit panel there,
   clear of the collar and tie (a 50% seam sliced the tie).
---------------------------------------------------------------------------- */

const SEAM_POINTS = 56;
const SEAM_REST = 46.7;

/** document-space top/left ignoring motion transforms (offset chain) */
function docTop(el: HTMLElement): number {
  let t = 0;
  let e: HTMLElement | null = el;
  while (e) {
    t += e.offsetTop;
    e = e.offsetParent as HTMLElement | null;
  }
  return t;
}

function docLeft(el: HTMLElement): number {
  let l = 0;
  let e: HTMLElement | null = el;
  while (e) {
    l += e.offsetLeft;
    e = e.offsetParent as HTMLElement | null;
  }
  return l;
}

interface PageMarks {
  heroEnd: number;
  vh: number;
  vw: number;
  /** fixed-root geometry, derived from the same CSS math as .scroll-avatar-root */
  rootW: number;
  rootCenterX: number;
  card: { top: number; height: number; centerX: number } | null;
  footerTop: number | null;
}

/** keep keyframe inputs strictly increasing (useTransform requirement) */
function mono(values: number[]): number[] {
  const out = [...values];
  for (let i = 1; i < out.length; i++) {
    if (out[i] <= out[i - 1]) out[i] = out[i - 1] + 2;
  }
  return out;
}

/** Scroll-linked values ease instead of stepping with each wheel notch. */
const SCROLL_SPRING = {
  stiffness: 320,
  damping: 42,
  mass: 0.5,
  restDelta: 0.25,
};

export function ScrollAvatar({ heroRef, suppressed }: ScrollAvatarProps) {
  const { scrollY: rawScrollY, scrollYProgress } = useScroll();
  const prefersReducedMotion = useReducedMotion();
  const springY = useSpring(rawScrollY, SCROLL_SPRING);
  const scrollY = prefersReducedMotion ? rawScrollY : springY;

  const { look, defaultOutfit, split: rotation, config, fallback } = useCharacterState();
  const quality = useMediaQuality();

  const [marks, setMarks] = useState<PageMarks | null>(null);

  const innerRef = useRef<HTMLDivElement>(null);
  const clipRef = useRef<HTMLDivElement>(null);
  const clipArtRef = useRef<HTMLDivElement>(null);
  const casualRef = useRef<HTMLDivElement>(null);
  const formalRef = useRef<HTMLDivElement>(null);
  /** inner box size in CSS px (before the scroll scale) */
  const boxRef = useRef({ w: 855, h: 855 * IMG_RATIO });

  useLayoutEffect(() => {
    const measure = () => {
      const hero = heroRef.current;
      if (!hero) return;

      const vw = window.innerWidth;
      const vh = window.innerHeight;

      // mirror the CSS: width clamp(320px, 45vw, 855px), right edge aligned
      // with the hero character column
      const rootW = Math.min(855, Math.max(320, vw * 0.45));
      const container = Math.min(1600, vw * 0.92);
      const rootRight = (vw - container) / 2 - container * 0.0168;
      const rootCenterX = vw - rootRight - rootW / 2;
      boxRef.current = { w: rootW, h: rootW * IMG_RATIO };

      const cardEl = document.querySelector<HTMLElement>('.bento-card--3d');
      const footerEl = document.querySelector<HTMLElement>('.home-footer');

      setMarks({
        heroEnd: hero.offsetHeight,
        vh,
        vw,
        rootW,
        rootCenterX,
        card: cardEl
          ? {
              top: docTop(cardEl),
              height: cardEl.offsetHeight,
              centerX: docLeft(cardEl) + cardEl.offsetWidth / 2,
            }
          : null,
        footerTop: footerEl ? docTop(footerEl) : null,
      });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener('resize', measure);
    const late = window.setTimeout(measure, 1500);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
      window.clearTimeout(late);
    };
  }, [heroRef]);

  const heroEnd = marks?.heroEnd ?? 999999;

  /* ---------------- hero: casual/formal cinematic split wipe ------------- */

  const SPLIT_REST_TILT = 0; // diagonal amount (%) already visible at rest
  const SPLIT_TILT = 240; // total horizontal drift (%) → a ~35° diagonal
  const SPLIT_PIVOT_FROM = 14; // pivot height (% from top) — neck / lower chin
  const SPLIT_PIVOT_TO = 8; // pivot eases upward as the scroll progresses
  const split = useTransform(scrollY, [0, heroEnd * 0.55], [SEAM_REST, -45], {
    clamp: true,
    ease: cubicBezier(0.55, 0, 1, 0.45),
  });
  const splitTilt = useTransform(scrollY, [0, heroEnd * 0.22], [SPLIT_REST_TILT, SPLIT_TILT], { clamp: true });
  const splitPivot = useTransform(scrollY, [0, heroEnd], [SPLIT_PIVOT_FROM, SPLIT_PIVOT_TO], { clamp: true });
  const splitTop = useTransform([split, splitTilt, splitPivot] as const, ([s, t, p]: number[]) => s + (t * p) / 100);
  const splitBottom = useTransform(
    [split, splitTilt, splitPivot] as const,
    ([s, t, p]: number[]) => s - (t * (100 - p)) / 100,
  );

  /* ----- continuous character: hero → 3D card (stops after feature section) ----- */

  let yIn = [0, 1];
  let yOut = [0, 0];
  let sIn = [0, 0.85];
  let sOut = [1, 0.5];
  let xIn = [0, 1];
  let xOut = [0, 0];
  let bIn = [0, 1];
  let bOut = [0, 0];
  let useProgressScale = true;

  if (marks && marks.card) {
    const { vh, rootW, rootCenterX, card } = marks;
    const H = rootW * IMG_RATIO; // full unscaled character height

    const kCard = Math.min(1, card.height / (H * CARD_PORTRAIT_FRACTION));

    const approachStart = heroEnd * 0.55;
    const sA = Math.max(card.top - vh * 0.8, approachStart + vh * 0.45);
    const sB = card.top + card.height;

    // Image top sits ABOVE the card's top edge so the hair is cropped
    const yCardAt = (s: number) => card.top - s - H * kCard * CARD_TOP_CROP;
    const xCard = card.centerX - rootCenterX;

    const visibleFraction = CARD_TOP_CROP + card.height / (H * kCard);
    const bCard = Math.max(0, (1 - visibleFraction) * 100);

    const inputs = mono([0, approachStart, sA, sB]);

    yOut = [0, 0, yCardAt(inputs[2]), yCardAt(inputs[3])];
    sOut = [1, 1, kCard, kCard];
    xOut = [0, 0, xCard, xCard];
    bOut = [0, 0, bCard, bCard];

    yIn = inputs;
    sIn = inputs;
    xIn = inputs;
    bIn = inputs;
    useProgressScale = false;
  }

  const avatarY = useTransform(scrollY, yIn, yOut, { clamp: true });
  const avatarX = useTransform(scrollY, xIn, xOut, { clamp: true });
  const avatarScalePx = useTransform(scrollY, sIn, sOut, { clamp: true });
  const bottomClip = useTransform(scrollY, bIn, bOut, { clamp: true });
  const avatarScaleFallback = useTransform(scrollYProgress, [0, 0.85], [1.0, 0.5], {
    clamp: true,
  });
  const avatarScale = useProgressScale ? avatarScaleFallback : avatarScalePx;

  const fadeStart = marks?.footerTop ? marks.footerTop - (marks.vh ?? 900) * 0.75 : null;
  const fadePx = useTransform(
    scrollY,
    fadeStart !== null ? [fadeStart, fadeStart + (marks!.vh ?? 900) * 0.4] : [0, 1],
    fadeStart !== null ? [1, 0] : [1, 1],
    { clamp: true },
  );
  const fadeFallback = useTransform(scrollYProgress, [0.88, 0.95], [1, 0], {
    clamp: true,
  });
  const footerFade = fadeStart !== null ? fadePx : fadeFallback;

  // From How I Think down, the paper-cut character has the stage: HomeCharacter
  // raises this shared value from 0 to 1 as it takes over (and lowers it again
  // on the way back up), so the 3D image fades exactly as fast as he appears.
  const avatarOpacity = useTransform(
    [footerFade, characterHandoff] as const,
    ([footer, handoff]: number[]) => footer * (1 - handoff),
  );

  const heroFadeOpacity = useTransform(scrollY, [0, heroEnd], [1, 0], {
    clamp: true,
  });

  /* ---------------- the seam: one clip, pointer-reactive ---------------- */
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    let raf = 0;
    let last = 0;
    let time = 0;
    let lastClip = '';
    let lastPoly = '';
    // pointer as a fraction of the art box, a smoothed copy, and its speed
    const m = { fx: 0, fy: 0, sx: 0, sy: 0, lx: 0, ly: 0, vs: 0, a: 0, set: false, cx: 0, cy: 0, stale: false };
    const offs = Array.from({ length: SEAM_POINTS + 1 }, () => ({ x: 0, v: 0 }));

    const readPointer = () => {
      const el = casualRef.current;
      if (!el || !m.set) return;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      m.fx = (m.cx - r.left) / r.width;
      m.fy = (m.cy - r.top) / r.height;
      m.stale = false;
    };

    /** Returns true while the seam still needs frames. */
    const draw = (dt: number) => {
      const { w: W, h: H } = boxRef.current;
      // Card phase: hide the bottom of the character (the window shows the bust).
      const clip = clipRef.current;
      const clipArt = clipArtRef.current;
      if (clip && clipArt) {
        const b = (bottomClip.get() / 100) * H;
        const key = b.toFixed(1);
        if (key !== lastClip) {
          lastClip = key;
          clip.style.transform = b ? `translateY(${(-b).toFixed(2)}px)` : '';
          clipArt.style.transform = b ? `translateY(${b.toFixed(2)}px)` : '';
        }
      }
      const casual = casualRef.current;
      const formal = formalRef.current;
      if (!casual) {
        // One picked look: the formal layer shows the whole character.
        if (formal && lastPoly !== 'whole') {
          lastPoly = 'whole';
          formal.style.clipPath = '';
        }
        return false;
      }
      const top = splitTop.get();
      const bottom = splitBottom.get();
      if (top <= -2 && bottom <= -2) {
        if (lastPoly !== 'none') {
          lastPoly = 'none';
          casual.style.clipPath = 'inset(0 100% 0 0)';
          if (formal) formal.style.clipPath = 'none';
        }
        return false;
      }

      if (m.stale) readPointer();
      let moving = false;
      if (m.set) {
        const k = Math.min(1, dt * 6);
        m.sx += (m.fx - m.sx) * k;
        m.sy += (m.fy - m.sy) * k;
        const dx = (m.fx - m.lx) * W;
        const dy = (m.fy - m.ly) * H;
        const d = Math.hypot(dx, dy);
        m.vs = Math.min(100, m.vs + (d - m.vs) * 0.1);
        if (d > 0.01) m.a = Math.atan2(dy, dx);
        m.lx = m.fx;
        m.ly = m.fy;
        if (m.vs > 0.05) moving = true;
      }

      const mxPx = m.sx * W;
      const myPx = m.sy * H;
      const radius = Math.max(220, m.vs * 2.2);
      // The formal half is clipped to the other side of the same seam (1px
      // under it, so the anti-aliased edges never leave a hairline), so its
      // wider suit shoulders never show past the casual shirt.
      const ys: number[] = [];
      const bases: number[] = [];
      for (let i = 0; i <= SEAM_POINTS; i++) {
        // denser samples near the top, where the hero shows the character
        const n = i / SEAM_POINTS;
        const ny = n * n * 0.85 + n * 0.15;
        const y = ny * H;
        const base = ((top + (bottom - top) * ny) / 100) * W;
        // The neckline and head use the resting seam. Let the clothing below
        // the collar move without leaving the fitted x=470–530 artwork band.
        const bendable = Math.min(1, Math.max(0, (ny - 0.28) / 0.07));
        const wave = reduced ? 0 : (W / 1070) * bendable * (
          12 * Math.sin(y / 230 + time * 0.7) + 5 * Math.sin(y / 95 - time * 1.1 + 1.3)
        );
        ys.push(ny);
        bases.push(base + wave);
        const o = offs[i];
        if (m.set && finePointer && !reduced && bendable > 0) {
          // distance from the undisplaced seam, so the bend is a smooth
          // function of height (not one point dragged along with the pointer)
          const dx = base + wave - mxPx;
          const dy = y - myPx;
          const dist = Math.hypot(dx, dy);
          if (dist < radius && dist > 0) {
            const s = 1 - dist / radius;
            o.v += ((dx >= 0 ? 1 : -1) * 14 + Math.cos(m.a) * m.vs * 0.22) * s * s * 0.05 * bendable;
          }
        }
        o.v += -o.x * 0.01;
        o.v *= 0.9;
        o.x = Math.max(-60, Math.min(60, o.x + o.v * 1.5)) * bendable;
        if (Math.abs(o.v) > 0.02 || Math.abs(o.x) > 0.2) moving = true;
      }
      // Relax the offsets along the seam so a bend is a soft bulge, never a
      // spike where the pointer lingered.
      for (let pass = 0; pass < 3; pass++) {
        let prev = offs[0].x;
        for (let i = 1; i < SEAM_POINTS; i++) {
          const cur = offs[i].x;
          offs[i].x = (prev + cur * 2 + offs[i + 1].x) / 4;
          prev = cur;
        }
      }
      let poly = 'polygon(0% 0%';
      const seam: string[] = [];
      const under = (1 / W) * 100;
      const seamAtRest = top === SEAM_REST && bottom === SEAM_REST;
      for (let i = 0; i <= SEAM_POINTS; i++) {
        const overlap = seamAtRest
          ? Math.max(470 / 1070 * W, Math.min(530 / 1070 * W, bases[i] + offs[i].x))
          : bases[i] + offs[i].x;
        const xPct = Math.max(0, Math.min(100, (overlap / W) * 100));
        const yPct = (ys[i] * 100).toFixed(2);
        poly += `, ${xPct.toFixed(2)}% ${yPct}%`;
        seam.push(`${Math.max(0, xPct - under).toFixed(2)}% ${yPct}%`);
      }
      poly += ', 0% 100%)';
      if (poly !== lastPoly) {
        lastPoly = poly;
        casual.style.clipPath = poly;
        if (formal) formal.style.clipPath = `polygon(${seam[0]}, 100% 0%, 100% 100%, ${seam.reverse().join(', ')})`;
      }
      // The wave flows on its own unless motion is reduced.
      active = moving;
      return moving || !reduced;
    };

    const heroOnScreen = () => rawScrollY.get() < heroEnd;
    // When only the slow idle wave moves (no pointer bend, no scroll), the
    // seam is redrawn every other frame: it travels well under a pixel per
    // frame, and each redraw re-rasterises both clipped halves.
    let active = true;
    let lastSplit = '';
    let frame = 0;
    const loop = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      time += dt;
      const split = `${splitTop.get()}|${splitBottom.get()}|${bottomClip.get()}`;
      const idle = !active && split === lastSplit;
      lastSplit = split;
      if (idle && frame++ % 2 === 1 && !document.hidden && heroOnScreen()) {
        raf = requestAnimationFrame(loop);
        return;
      }
      const again = draw(idle ? dt * 2 : dt);
      if (again && !document.hidden && heroOnScreen()) raf = requestAnimationFrame(loop);
      else last = 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      m.cx = e.clientX;
      m.cy = e.clientY;
      const first = !m.set;
      m.set = true;
      readPointer();
      if (first) {
        m.sx = m.lx = m.fx;
        m.sy = m.ly = m.fy;
      }
      if (heroOnScreen()) kick();
    };
    const onScroll = () => {
      m.stale = true;
    };

    draw(0);
    kick();
    const unsubs = [splitTop.on('change', kick), splitBottom.on('change', kick), bottomClip.on('change', kick)];
    document.addEventListener('visibilitychange', kick);
    window.addEventListener('resize', kick);
    window.addEventListener('scroll', onScroll, { passive: true });
    if (finePointer && !reduced) window.addEventListener('pointermove', onPointer, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      unsubs.forEach((u) => u());
      document.removeEventListener('visibilitychange', kick);
      window.removeEventListener('resize', kick);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointer);
    };
  }, [splitTop, splitBottom, bottomClip, heroEnd, marks, rawScrollY]);

  // will-change only while something moves: scrolling, or the hero wave.
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let idle = 0;
    const onScroll = () => {
      rootRef.current?.classList.add('is-moving');
      window.clearTimeout(idle);
      idle = window.setTimeout(() => {
        // The hero's wave keeps the halves animated while the hero is in view.
        if (window.scrollY > heroEnd) rootRef.current?.classList.remove('is-moving');
      }, 400);
    };
    if (window.scrollY <= heroEnd) rootRef.current?.classList.add('is-moving');
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(idle);
    };
  }, [heroEnd]);

  // Subtle 3D-like bust tilt & parallax when the mouse hovers inside the 3D card
  const targetTiltX = useMotionValue(0);
  const targetTiltY = useMotionValue(0);
  const targetPanX = useMotionValue(0);
  const targetPanY = useMotionValue(0);
  const targetHoverScale = useMotionValue(1);

  const springConfig = { stiffness: 180, damping: 24, mass: 0.6 };
  const tiltX = useSpring(targetTiltX, springConfig);
  const tiltY = useSpring(targetTiltY, springConfig);
  const panX = useSpring(targetPanX, springConfig);
  const panY = useSpring(targetPanY, springConfig);
  const hoverScale = useSpring(targetHoverScale, springConfig);
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const reset = () => {
      targetTiltX.set(0);
      targetTiltY.set(0);
      targetPanX.set(0);
      targetPanY.set(0);
      targetHoverScale.set(1);
    };

    if (prefersReducedMotion) {
      reset();
      return;
    }

    const updateForPoint = (clientX: number, clientY: number) => {
      const cardEl = document.querySelector<HTMLElement>('.bento-card--3d');
      if (!cardEl) {
        reset();
        return;
      }
      const rect = cardEl.getBoundingClientRect();
      const inside = clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom;

      if (!inside || rect.width === 0 || rect.height === 0) {
        reset();
        return;
      }

      const nx = Math.max(-1, Math.min(1, ((clientX - rect.left) / rect.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((clientY - rect.top) / rect.height) * 2 - 1));

      targetTiltY.set(nx * 4.5);
      targetTiltX.set(-ny * 1);
      targetPanX.set(nx * 5);
      targetPanY.set(ny * 0.8);
      targetHoverScale.set(1.012);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
      updateForPoint(e.clientX, e.clientY);
    };

    const onScroll = () => {
      if (lastPointerRef.current) {
        updateForPoint(lastPointerRef.current.x, lastPointerRef.current.y);
      }
    };

    const onLeave = () => {
      lastPointerRef.current = null;
      reset();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    window.addEventListener('blur', onLeave);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('blur', onLeave);
    };
  }, [prefersReducedMotion, targetTiltX, targetTiltY, targetPanX, targetPanY, targetHoverScale]);

  // Hero only: he turns toward the pointer, breathes, and starts when clicked.
  const liveRef = useRef<HTMLDivElement>(null);
  useLiveCharacter(liveRef, heroRef);

  const wholeLook = look ?? defaultOutfit?.look;
  const primaryLook = wholeLook ?? rotation?.formal;
  const fallbackSide = defaultOutfit?.side ?? 'formal';

  // 2× only on dense screens on the high tier (the brief's rule): at 1× the
  // 535px art drawn up to 648px reads the same as the old 640px avatar, and
  // the smaller textures keep the masked seam layers cheap to composite.
  const hiRes = quality.hiDpi;
  const blink = config.blink && quality.known && quality.tier !== 'lite';

  return (
    <motion.div
      ref={rootRef}
      className={`scroll-avatar-root${suppressed ? ' scroll-avatar-root--suppressed' : ''}`}
      style={{ opacity: avatarOpacity }}
    >
      <motion.div ref={innerRef} className="scroll-avatar-inner" style={{ x: avatarX, y: avatarY, scale: avatarScale }}>
        <motion.div
          className="scroll-avatar-tilt"
          style={{
            x: panX,
            y: panY,
            scale: hoverScale,
            rotateX: tiltX,
            rotateY: tiltY,
            transformPerspective: 950,
          }}
        >
          <div className="sa-reveal">
            <div className="sa-live ch-live" ref={liveRef}>
              <div className="sa-clip" ref={clipRef}>
                <div className="sa-clip__art" ref={clipArtRef}>
                  {/* Primary outfit, also used for the formal half when the split is enabled. */}
                  <div className="sa-layer sa-layer--formal" ref={formalRef}>
                    {primaryLook && <CharacterArt
                      look={primaryLook}
                      stacked={!look}
                      hiRes={hiRes}
                      blink={blink}
                      priority
                      lazy
                      fallbackSrc={look ? null : optimizedSrc(fallback[fallbackSide] ?? '', 1080)}
                    />}
                  </div>
                  {/* Casual: clipped by the seam polygon (left of the seam). One
                      picked look shows whole, so no casual layer then. */}
                  {!wholeLook && rotation && (
                    <div className="sa-layer sa-layer--casual" ref={casualRef}>
                      <CharacterArt
                        look={rotation.casual}
                        stacked
                        hiRes={hiRes}
                        blink={blink}
                        priority
                        lazy
                        fallbackSrc={optimizedSrc(fallback.casual ?? '', 1080)}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Hero-only top-down fade, black 50% → 0 opacity */}
      <motion.div className="scroll-avatar-hero-fade" style={{ opacity: heroFadeOpacity }} aria-hidden="true" />
    </motion.div>
  );
}

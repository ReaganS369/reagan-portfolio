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
import { CHAR_RATIO, presetLook } from '@/src/config/character';
import { optimizedSrc } from '@/src/lib/optimizedImage';
import { CharacterArt } from '@/src/features/character/CharacterArt';
import { useCharacterState } from '@/src/features/character/store';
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
   Round 1 rebuilt two 36-point clip-path polygons every frame, which repainted
   two 855 × 2890 images per frame. The seam is now two huge clipping boxes
   (one per half) whose straight inner edge carries a wavy alpha mask. Moving
   or tilting the seam only changes their `transform`; each half's art gets the
   inverse transform so it stays still on screen. The wave flows by sliding
   both boxes along their own edge (the mask tile repeats). All of it is
   compositor work: no layout, no paint after the first frame.
---------------------------------------------------------------------------- */

const WAVE_TILE = 64; // px; the wave's centre line sits at 32
const WAVE_PERIOD = 640; // px along the seam
const WAVE_SPEED = 14; // px / s

function waveX(y: number) {
  const t = (y / WAVE_PERIOD) * Math.PI * 2;
  return WAVE_TILE / 2 + 14 * Math.sin(t) + 6 * Math.sin(2 * t + 1);
}

function waveMask(side: 'left' | 'right') {
  const pts: string[] = [];
  for (let y = 0; y <= WAVE_PERIOD; y += 8) pts.push(`${waveX(y).toFixed(2)},${y}`);
  const edge =
    side === 'left'
      ? `M0,0 L${pts.join(' L')} L0,${WAVE_PERIOD} Z`
      : `M${WAVE_TILE},0 L${pts.join(' L')} L${WAVE_TILE},${WAVE_PERIOD} Z`;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${WAVE_TILE}' height='${WAVE_PERIOD}' viewBox='0 0 ${WAVE_TILE} ${WAVE_PERIOD}'><path d='${edge}' fill='black'/></svg>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
}

const MASK_LEFT = waveMask('left');
const MASK_RIGHT = waveMask('right');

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

  const { look, config, fallback } = useCharacterState();
  const quality = useMediaQuality();

  const [marks, setMarks] = useState<PageMarks | null>(null);

  const innerRef = useRef<HTMLDivElement>(null);
  const clipRef = useRef<HTMLDivElement>(null);
  const clipArtRef = useRef<HTMLDivElement>(null);
  const casualBoxRef = useRef<HTMLDivElement>(null);
  const casualArtRef = useRef<HTMLDivElement>(null);
  const formalBoxRef = useRef<HTMLDivElement>(null);
  const formalArtRef = useRef<HTMLDivElement>(null);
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
  const split = useTransform(scrollY, [0, heroEnd * 0.55], [50, -45], {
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

  /* ---------------- the seam: transforms only ---------------- */
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let flow = 0; // px travelled along the seam
    let last = 0;
    // Skip writes that wouldn't change anything (each write restyles).
    let lastL = '';
    let lastBox = '';
    let lastClip = '';

    const apply = () => {
      const { w: W, h: H } = boxRef.current;
      const L = Math.ceil(Math.max(W, H) * 1.25);
      const ax = (splitTop.get() / 100) * W;
      const bx = (splitBottom.get() / 100) * W;
      const phi = Math.atan2(ax - bx, H); // lean of the seam from vertical
      const deg = (phi * 180) / Math.PI;
      const tau = flow % WAVE_PERIOD;
      const box = `translate(${ax.toFixed(2)}px, 0px) rotate(${deg.toFixed(4)}deg) translate(0px, ${tau.toFixed(2)}px)`;
      const art = `translate(0px, ${(-tau).toFixed(2)}px) rotate(${(-deg).toFixed(4)}deg) translate(${(-ax).toFixed(2)}px, 0px)`;
      const cb = casualBoxRef.current;
      const ca = casualArtRef.current;
      const fb = formalBoxRef.current;
      const fa = formalArtRef.current;
      if (cb && ca && fb && fa && box !== lastBox) {
        if (`${L}` !== lastL) {
          lastL = `${L}`;
          cb.style.setProperty('--L', `${L}px`);
          fb.style.setProperty('--L', `${L}px`);
        }
        lastBox = box;
        cb.style.transform = box;
        fb.style.transform = box;
        ca.style.transform = art;
        fa.style.transform = art;
      }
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
    };

    // The wave flows only while the seam can be seen.
    const seamVisible = () => splitTop.get() > -2 || splitBottom.get() > -2;
    const loop = (t: number) => {
      raf = 0;
      if (last) flow += ((t - last) / 1000) * WAVE_SPEED;
      last = t;
      apply();
      if (!document.hidden && seamVisible() && rawScrollY.get() < heroEnd) raf = requestAnimationFrame(loop);
      else last = 0;
    };
    const kick = () => {
      if (reduced) {
        apply();
        return;
      }
      if (!raf) raf = requestAnimationFrame(loop);
    };

    apply();
    kick();
    const unsubs = [splitTop.on('change', kick), splitBottom.on('change', kick), bottomClip.on('change', apply)];
    document.addEventListener('visibilitychange', kick);
    window.addEventListener('resize', apply);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      unsubs.forEach((u) => u());
      document.removeEventListener('visibilitychange', kick);
      window.removeEventListener('resize', apply);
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

  // One look for both halves once the visitor picks an outfit; the default
  // split otherwise (presets from config, admin-overridable).
  const casualLook = look ?? presetLook(config.split.casual);
  const formalLook = look ?? presetLook(config.split.formal);
  if (!casualLook || !formalLook) return null;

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
            <div className="sa-clip" ref={clipRef}>
              <div className="sa-clip__art" ref={clipArtRef}>
                {/* Formal (right of the seam) */}
                <div className="sa-half sa-half--formal" ref={formalBoxRef}>
                  <div className="sa-half__mask" style={{ ['--wave' as string]: MASK_RIGHT }}>
                    <div className="sa-half__art" ref={formalArtRef}>
                      <CharacterArt
                        look={formalLook}
                        hiRes={hiRes}
                        blink={blink}
                        priority
                        fallbackSrc={look ? null : optimizedSrc(fallback.formal ?? '', 1080)}
                      />
                    </div>
                  </div>
                </div>
                {/* Casual (left of the seam) */}
                <div className="sa-half sa-half--casual" ref={casualBoxRef}>
                  <div className="sa-half__mask" style={{ ['--wave' as string]: MASK_LEFT }}>
                    <div className="sa-half__art" ref={casualArtRef}>
                      <CharacterArt
                        look={casualLook}
                        hiRes={hiRes}
                        blink={blink}
                        priority
                        fallbackSrc={look ? null : optimizedSrc(fallback.casual ?? '', 1080)}
                      />
                    </div>
                  </div>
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

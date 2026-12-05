/** @format */

'use client';

import { optimizedSrc } from '@/src/lib/optimizedImage';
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
import './scroll-avatar.css';

export interface AvatarProfile {
  casual_avatar: string;
  formal_avatar: string;
}

interface ScrollAvatarProps {
  heroRef: RefObject<HTMLElement | null>;
  profile: AvatarProfile | null;
  /** Hidden while a cinematic hero video covers the avatar spot. */
  suppressed?: boolean;
}

/** natural image aspect: 855 × 2890 */
const IMG_RATIO = 2890 / 855;

/** Portion of the character's height framed inside the 3D card — a tight
 *  head-and-chest portrait rather than the full standing body. */
const CARD_PORTRAIT_FRACTION = 0.34;

/** Fraction of the (scaled) character height cropped ABOVE the card's top
 *  edge, so the top of the hair runs out of frame like a real portrait. */
const CARD_TOP_CROP = 0.05;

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

class Grad {
  x: number;
  y: number;
  z: number;

  constructor(x: number, y: number, z: number) {
    this.x = x;
    this.y = y;
    this.z = z;
  }

  dot2(x: number, y: number): number {
    return this.x * x + this.y * y;
  }
}

class Noise {
  grad3: Grad[];
  p: number[];
  perm: number[];
  gradP: Grad[];

  constructor(seed = 0) {
    this.grad3 = [
      new Grad(1, 1, 0),
      new Grad(-1, 1, 0),
      new Grad(1, -1, 0),
      new Grad(-1, -1, 0),
      new Grad(1, 0, 1),
      new Grad(-1, 0, 1),
      new Grad(1, 0, -1),
      new Grad(-1, 0, -1),
      new Grad(0, 1, 1),
      new Grad(0, -1, 1),
      new Grad(0, 1, -1),
      new Grad(0, -1, -1),
    ];
    this.p = [
      151, 160, 137, 91, 90, 15, 131, 13, 201, 95, 96, 53, 194, 233, 7, 225, 140, 36, 103, 30, 69, 142, 8, 99, 37, 240,
      21, 10, 23, 190, 6, 148, 247, 120, 234, 75, 0, 26, 197, 62, 94, 252, 219, 203, 117, 35, 11, 32, 57, 177, 33, 88,
      237, 149, 56, 87, 174, 20, 125, 136, 171, 168, 68, 175, 74, 165, 71, 134, 139, 48, 27, 166, 77, 146, 158, 231, 83,
      111, 229, 122, 60, 211, 133, 230, 220, 105, 92, 41, 55, 46, 245, 40, 244, 102, 143, 54, 65, 25, 63, 161, 1, 216,
      80, 73, 209, 76, 132, 187, 208, 89, 18, 169, 200, 196, 135, 130, 116, 188, 159, 86, 164, 100, 109, 198, 173, 186,
      3, 64, 52, 217, 226, 250, 124, 123, 5, 202, 38, 147, 118, 126, 255, 82, 85, 212, 207, 206, 59, 227, 47, 16, 58,
      17, 182, 189, 28, 42, 223, 183, 170, 213, 119, 248, 152, 2, 44, 154, 163, 70, 221, 153, 101, 155, 167, 43, 172, 9,
      129, 22, 39, 253, 19, 98, 108, 110, 79, 113, 224, 232, 178, 185, 112, 104, 218, 246, 97, 228, 251, 34, 242, 193,
      238, 210, 144, 12, 191, 179, 162, 241, 81, 51, 145, 235, 249, 14, 239, 107, 49, 192, 214, 31, 181, 199, 106, 157,
      184, 84, 204, 176, 115, 121, 50, 45, 127, 4, 150, 254, 138, 236, 205, 93, 222, 114, 67, 29, 24, 72, 243, 141, 128,
      195, 78, 66, 215, 61, 156, 180,
    ];
    this.perm = new Array(512);
    this.gradP = new Array(512);
    this.seed(seed);
  }

  seed(seed: number) {
    if (seed > 0 && seed < 1) seed *= 65536;
    seed = Math.floor(seed);
    if (seed < 256) seed |= seed << 8;
    for (let i = 0; i < 256; i++) {
      const v = i & 1 ? this.p[i] ^ (seed & 255) : this.p[i] ^ ((seed >> 8) & 255);
      this.perm[i] = this.perm[i + 256] = v;
      this.gradP[i] = this.gradP[i + 256] = this.grad3[v % 12];
    }
  }

  fade(t: number): number {
    return t * t * t * (t * (t * 6 - 15) + 10);
  }

  lerp(a: number, b: number, t: number): number {
    return (1 - t) * a + t * b;
  }

  perlin2(x: number, y: number): number {
    const X = Math.floor(x) & 255;
    const Y = Math.floor(y) & 255;
    const xFrac = x - Math.floor(x);
    const yFrac = y - Math.floor(y);

    const n00 = this.gradP[X + this.perm[Y]].dot2(xFrac, yFrac);
    const n01 = this.gradP[X + this.perm[Y + 1]].dot2(xFrac, yFrac - 1);
    const n10 = this.gradP[X + 1 + this.perm[Y]].dot2(xFrac - 1, yFrac);
    const n11 = this.gradP[X + 1 + this.perm[Y + 1]].dot2(xFrac - 1, yFrac - 1);

    const u = this.fade(xFrac);
    return this.lerp(this.lerp(n00, n10, u), this.lerp(n01, n11, u), this.fade(yFrac));
  }
}

export function ScrollAvatar({
  heroRef,
  profile,
  suppressed,
}: ScrollAvatarProps) {
  // Pixel scroll — every phase below is keyed in document pixels
  const { scrollY, scrollYProgress } = useScroll();

  const [marks, setMarks] = useState<PageMarks | null>(null);

  // Dynamic organic wave split refs
  const innerRef = useRef<HTMLDivElement>(null);
  const casualImgRef = useRef<HTMLImageElement>(null);
  const formalImgRef = useRef<HTMLImageElement>(null);
  const noiseRef = useRef<Noise | null>(null);
  const cursorOffsetsRef = useRef<{ vx: number; x: number }[]>(
    Array.from({ length: 45 }, () => ({ vx: 0, x: 0 })),
  );
  const mouseRef = useRef<{
    x: number;
    y: number;
    lx: number;
    ly: number;
    sx: number;
    sy: number;
    v: number;
    vs: number;
    a: number;
    set: boolean;
  }>({
    x: -1000,
    y: -1000,
    lx: -1000,
    ly: -1000,
    sx: -1000,
    sy: -1000,
    v: 0,
    vs: 0,
    a: 0,
    set: false,
  });
  const frameIdRef = useRef<number | null>(null);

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
  const SPLIT_TILT = 240; // total horizontal drift (%) to achieve ~35° diagonal tilt matching user diagram
  const SPLIT_PIVOT_FROM = 14; // pivot height (% from top) — neck / lower chin
  const SPLIT_PIVOT_TO = 8; // pivot eases upward as the scroll progresses
  const split = useTransform(
    scrollY,
    [0, heroEnd * 0.55],
    [50, -45],
    {
      clamp: true,
      ease: cubicBezier(0.55, 0, 1, 0.45),
    },
  );
  const splitTilt = useTransform(
    scrollY,
    [0, heroEnd * 0.22],
    [SPLIT_REST_TILT, SPLIT_TILT],
    { clamp: true },
  );
  const splitPivot = useTransform(
    scrollY,
    [0, heroEnd],
    [SPLIT_PIVOT_FROM, SPLIT_PIVOT_TO],
    { clamp: true },
  );
  const splitTop = useTransform(
    [split, splitTilt, splitPivot] as const,
    ([s, t, p]: number[]) => s + (t * p) / 100,
  );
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
  const bottomEdge = useTransform(bottomClip, (v: number) => 100 - v);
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
  const fadeFallback = useTransform(scrollYProgress, [0.88, 0.95], [1, 0], { clamp: true });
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

  // Dynamic organic wave split animation loop
  useEffect(() => {
    if (!noiseRef.current) {
      noiseRef.current = new Noise(Math.random());
    }

    function updateMouse(clientX: number, clientY: number) {
      const mouse = mouseRef.current;
      const el = innerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      mouse.x = clientX - rect.left;
      mouse.y = clientY - rect.top;
      if (!mouse.set) {
        mouse.sx = mouse.x;
        mouse.sy = mouse.y;
        mouse.lx = mouse.x;
        mouse.ly = mouse.y;
        mouse.set = true;
      }
    }

    function onMouseMove(e: MouseEvent) {
      updateMouse(e.clientX, e.clientY);
    }

    function onTouchMove(e: TouchEvent) {
      if (e.touches.length > 0) {
        updateMouse(e.touches[0].clientX, e.touches[0].clientY);
      }
    }

    function tick(time: number) {
      const el = innerRef.current;
      const casualImg = casualImgRef.current;
      const formalImg = formalImgRef.current;
      if (!el || !casualImg || !formalImg) {
        frameIdRef.current = requestAnimationFrame(tick);
        return;
      }

      const rect = el.getBoundingClientRect();
      const width = rect.width || 855;
      const height = rect.height || 2890;

      const mouse = mouseRef.current;
      if (mouse.set) {
        mouse.sx += (mouse.x - mouse.sx) * 0.1;
        mouse.sy += (mouse.y - mouse.sy) * 0.1;
        const dx = mouse.x - mouse.lx;
        const dy = mouse.y - mouse.ly;
        const d = Math.hypot(dx, dy);
        mouse.v = d;
        mouse.vs += (d - mouse.vs) * 0.1;
        mouse.vs = Math.min(100, mouse.vs);
        mouse.lx = mouse.x;
        mouse.ly = mouse.y;
        mouse.a = Math.atan2(dy, dx);
      }

      const currentSplitTop = splitTop.get();
      const currentSplitBottom = splitBottom.get();
      const currentBottomEdge = bottomEdge.get();
      const edgeFactor = Math.min(100, Math.max(0, currentBottomEdge));

      // If casual is fully wiped out to the left, casual is hidden and formal takes full width
      if (currentSplitTop <= 0 && currentSplitBottom <= 0) {
        casualImg.style.clipPath = 'polygon(0% 0%, 0% 0%, 0% 0%, 0% 0%)';
        formalImg.style.clipPath = `polygon(0% 0%, 100% 0%, 100% ${edgeFactor.toFixed(2)}%, 0% ${edgeFactor.toFixed(2)}%)`;
        frameIdRef.current = requestAnimationFrame(tick);
        return;
      }

      const numPoints = 35;
      const t = time * 0.001;
      const noise = noiseRef.current;
      const cursorOffsets = cursorOffsetsRef.current;

      const pts: { x: number; y: number }[] = [];

      for (let i = 0; i <= numPoints; i++) {
        const normY = i / numPoints;
        const yPct = normY * edgeFactor;
        const pixelY = (yPct / 100) * height;

        const baseSplitPct =
          currentSplitTop + (currentSplitBottom - currentSplitTop) * normY;

        let wavePx = 0;
        if (noise) {
          const n1 = noise.perlin2(pixelY * 0.0018 + t * 0.01 * 15, 0);
          const n2 = noise.perlin2(pixelY * 0.0042 - t * 0.01 * 8, 24.7) * 0.35;
          wavePx = (n1 + n2) * 32; // wave amplitude in px
        }

        const cursor = cursorOffsets[i] || { vx: 0, x: 0 };
        if (mouse.set) {
          const pointPixelX = (baseSplitPct / 100) * width + wavePx + cursor.x;
          const dx = pointPixelX - mouse.sx;
          const dy = pixelY - mouse.sy;
          const dist = Math.hypot(dx, dy);
          const radius = Math.max(160, mouse.vs * 1.8);
          if (dist < radius && dist > 0) {
            const s = 1 - dist / radius;
            const force = s * s;
            const pushDir = dx >= 0 ? 1 : -1;
            const velInfluence = Math.cos(mouse.a) * mouse.vs * 0.35;
            const pushX = (pushDir * 22 + velInfluence) * force;
            cursor.vx += pushX * 0.05;
          }
        }

        cursor.vx += (0 - cursor.x) * 0.01;
        cursor.vx *= 0.9;
        cursor.x += cursor.vx * 1.5;
        cursor.x = Math.min(100, Math.max(-100, cursor.x));
        cursorOffsets[i] = cursor;

        const wavePct = ((wavePx + cursor.x) / width) * 100;
        const totalXPct = Math.max(0, Math.min(100, baseSplitPct + wavePct));
        pts.push({ x: totalXPct, y: yPct });
      }

      // Build Casual polygon (Left side: 0% to wave boundary)
      let casualPoly = `polygon(0% 0%`;
      for (let i = 0; i < pts.length; i++) {
        casualPoly += `, ${pts[i].x.toFixed(2)}% ${pts[i].y.toFixed(2)}%`;
      }
      casualPoly += `, 0% ${edgeFactor.toFixed(2)}%)`;
      casualImg.style.clipPath = casualPoly;

      // Build Formal polygon (Right side: wave boundary to 100%)
      let formalPoly = `polygon(${pts[0].x.toFixed(2)}% 0%, 100% 0%, 100% ${edgeFactor.toFixed(2)}%`;
      for (let i = pts.length - 1; i >= 0; i--) {
        formalPoly += `, ${pts[i].x.toFixed(2)}% ${pts[i].y.toFixed(2)}%`;
      }
      formalPoly += `)`;
      formalImg.style.clipPath = formalPoly;

      frameIdRef.current = requestAnimationFrame(tick);
    }

    frameIdRef.current = requestAnimationFrame(tick);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('touchmove', onTouchMove, { passive: true });

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('touchmove', onTouchMove);
      if (frameIdRef.current !== null) {
        cancelAnimationFrame(frameIdRef.current);
      }
    };
  }, [splitTop, splitBottom, bottomEdge]);

  // Subtle 3D-like bust tilt & parallax when the mouse hovers inside the 3D card
  const prefersReducedMotion = useReducedMotion();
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
      const inside =
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom;

      if (!inside || rect.width === 0 || rect.height === 0) {
        reset();
        return;
      }

      const nx = Math.max(-1, Math.min(1, ((clientX - rect.left) / rect.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((clientY - rect.top) / rect.height) * 2 - 1));

      // Keep angles and shift subtle so the 2D portrait feels volumetric without exposing flatness;
      // vertical movement stays minimal (~75-80% less than horizontal)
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

  if (!profile) return null;

  return (
    <motion.div
      className={`scroll-avatar-root${suppressed ? ' scroll-avatar-root--suppressed' : ''}`}
      style={{ opacity: avatarOpacity }}
    >
      <motion.div
        ref={innerRef}
        className="scroll-avatar-inner"
        style={{ x: avatarX, y: avatarY, scale: avatarScale }}
      >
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
          {/* Formal (Right half) — clipped to the right of the wave seam */}
          <motion.img
            ref={formalImgRef}
            src={optimizedSrc(profile.formal_avatar)}
            className="scroll-avatar-img"
            alt=""
            style={{ clipPath: 'polygon(50% 0%, 100% 0%, 100% 100%, 50% 100%)' }}
            draggable={false}
          />
          {/* Casual (Left half) — clipped to the left of the wave seam */}
          <motion.img
            ref={casualImgRef}
            src={optimizedSrc(profile.casual_avatar)}
            className="scroll-avatar-img"
            alt=""
            style={{ clipPath: 'polygon(0% 0%, 50% 0%, 50% 100%, 0% 100%)' }}
            draggable={false}
          />
        </motion.div>
      </motion.div>

      {/* Hero-only top-down fade, black 50% → 0 opacity */}
      <motion.div
        className="scroll-avatar-hero-fade"
        style={{ opacity: heroFadeOpacity }}
        aria-hidden="true"
      />
    </motion.div>
  );
}

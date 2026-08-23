/** @format */

'use client';

import { RefObject, useState, useLayoutEffect, useEffect, useRef } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useMotionTemplate,
} from 'motion/react';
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

/** Portion of the character framed beside the skills section — head down to
 *  the upper thigh, i.e. a half body rather than the full standing figure. */
const SKILLS_PORTRAIT_FRACTION = 0.52;

/** How much of the viewport height that half body fills. Parked (not glued to
 *  the section), so the framing holds for the whole skills scroll. */
const SKILLS_VIEW_FRACTION = 0.78;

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
  /** fixed-root geometry, derived from the same CSS math as .scroll-avatar-root */
  rootW: number;
  rootCenterX: number;
  card: { top: number; height: number; centerX: number } | null;
  contact: { top: number; height: number; anchorX: number } | null;
  /** The Journey's full scroll runway (the sticky track, not the 100vh pane).
   *  The section paints over the character, so the card→skills hand-off is
   *  timed to finish before this runway ends. */
  journey: { top: number; height: number } | null;
  /** The skills section — the character parks beside it as a half body. */
  skills: { top: number; height: number } | null;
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
      const contactEl = document.querySelector<HTMLElement>('.contact-cta-section');
      const journeyEl = document.querySelector<HTMLElement>('.journey-scroll-track');
      const skillsEl = document.querySelector<HTMLElement>('.brain-section');
      const footerEl = document.querySelector<HTMLElement>('.home-footer');

      setMarks({
        heroEnd: hero.offsetHeight,
        vh,
        rootW,
        rootCenterX,
        card: cardEl
          ? {
              top: docTop(cardEl),
              height: cardEl.offsetHeight,
              centerX: docLeft(cardEl) + cardEl.offsetWidth / 2,
            }
          : null,
        contact: contactEl
          ? {
              top: docTop(contactEl),
              height: contactEl.offsetHeight,
              anchorX: docLeft(contactEl) + contactEl.offsetWidth * 0.8,
            }
          : null,
        journey: journeyEl
          ? { top: docTop(journeyEl), height: journeyEl.offsetHeight }
          : null,
        skills: skillsEl
          ? { top: docTop(skillsEl), height: skillsEl.offsetHeight }
          : null,
        footerTop: footerEl ? docTop(footerEl) : null,
      });
    };

    measure();
    // content height shifts as Supabase data arrives — remeasure when the
    // document grows, and once more after everything settles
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

  // One shared boundary line between the two halves. At rest it's already a
  // diagonal cut (top tilts right, bottom tilts left) rather than a plain
  // vertical split — then as scrolling begins the diagonal steepens and the
  // line sweeps left and rides off the image, the casual half dissolving
  // away until only the formal character remains.
  const SPLIT_REST_TILT = 0; // diagonal amount (%) already visible at rest
  const SPLIT_TILT = 22; // total horizontal drift (%) once fully wiping away
  const SPLIT_PIVOT_FROM = 14; // pivot height (% from top) — neck / lower chin
  const SPLIT_PIVOT_TO = 8; // pivot eases upward as the scroll progresses
  const split = useTransform(scrollY, [0, heroEnd], [50, -SPLIT_TILT], {
    clamp: true,
  });
  const splitTilt = useTransform(
    scrollY,
    [0, heroEnd * 0.35],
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

  /* ----- one continuous character: hero → 3D card → skills → contact ----- */

  // Keyframes are computed from measured page geometry. Until measurement
  // lands (or if a section is missing) we fall back to the old gentle shrink.
  let yIn = [0, 1];
  let yOut = [0, 0];
  let sIn = [0, 0.85];
  let sOut = [1, 0.5];
  let xIn = [0, 1];
  let xOut = [0, 0];
  let bIn = [0, 1];
  let bOut = [0, 0];
  let useProgressScale = true;

  if (marks && marks.card && marks.contact) {
    const { vh, rootW, rootCenterX, card, contact, journey, skills, footerTop } =
      marks;
    const H = rootW * IMG_RATIO; // full unscaled character height

    // The 3D card frames a head-and-chest PORTRAIT: scale up until the
    // CARD_PORTRAIT_FRACTION slice of the character fills the card height;
    // everything below runs past the card and is hidden by the black cover.
    const kCard = Math.min(1, card.height / (H * CARD_PORTRAIT_FRACTION));
    // By the contact section the FULL standing body is revealed beside the
    // "let's build something together" copy — fit the whole height there.
    const kContact = Math.min(0.32, (contact.height * 0.8) / H);

    // while these scroll ranges pass, the character is glued to the section
    // (slope −1 keyframes make the fixed element track document content)
    const approachStart = heroEnd * 0.55;
    const sA = Math.max(card.top - vh * 0.8, approachStart + vh * 0.45);
    const sB = card.top + card.height;
    const sC = contact.top - vh * 0.85; // approach contact
    const sEnd = (footerTop ?? contact.top + contact.height) - vh * 0.05;

    // Image top sits ABOVE the card's top edge so the hair is cropped
    const yCardAt = (s: number) => card.top - s - H * kCard * CARD_TOP_CROP;
    const yContactAt = (s: number) =>
      contact.top - s + contact.height / 2 - (H * kContact) / 2;

    const xCard = card.centerX - rootCenterX;
    const xContact = contact.anchorX - rootCenterX;

    // Bottom clip (% of the image) while docked: everything below the card's
    // portrait window folds away, so the body never runs past the frame.
    const visibleFraction = CARD_TOP_CROP + card.height / (H * kCard);
    const bCard = Math.max(0, (1 - visibleFraction) * 100);

    // Skills stop — a half body parked at the lower right. Unlike the card and
    // contact stops this one is NOT glued to the section: the y is a viewport
    // constant, so the framing holds identically for the whole section instead
    // of drifting up and out of frame as it scrolls.
    const kSkills = Math.min(
      1,
      (vh * SKILLS_VIEW_FRACTION) / (H * SKILLS_PORTRAIT_FRACTION),
    );
    const skillsVisibleH = H * kSkills * SKILLS_PORTRAIT_FRACTION;
    const ySkills = vh - skillsVisibleH; // half body standing on the fold
    const bSkills = (1 - SKILLS_PORTRAIT_FRACTION) * 100;

    // The card→skills hand-off is timed to land before the Journey's runway
    // ends, because the Journey paints over the character (z 6) — the whole
    // re-framing happens out of sight and it emerges already composed.
    const journeyEnd = journey
      ? journey.top + journey.height
      : (skills?.top ?? sC);
    const sS0 = Math.max(sB + vh * 0.3, journeyEnd - vh * 0.5);
    const sS1 = skills
      ? Math.max(sS0 + vh * 0.3, skills.top + skills.height - vh * 0.45)
      : sS0 + vh * 0.3;

    const raw = [0, approachStart, sA, sB];
    if (skills) raw.push(sS0, sS1);
    raw.push(sC, sEnd);

    const inputs = mono(raw);
    const iC = inputs.length - 2;
    const iEnd = inputs.length - 1;

    yOut = [0, 0, yCardAt(inputs[2]), yCardAt(inputs[3])];
    sOut = [1, 1, kCard, kCard];
    xOut = [0, 0, xCard, xCard];
    bOut = [0, 0, bCard, bCard];
    if (skills) {
      yOut.push(ySkills, ySkills);
      sOut.push(kSkills, kSkills);
      xOut.push(0, 0); // already right-aligned by the fixed root
      bOut.push(bSkills, bSkills);
    }
    yOut.push(yContactAt(inputs[iC]), yContactAt(inputs[iEnd]));
    sOut.push(kContact, kContact);
    xOut.push(xContact, xContact);
    bOut.push(0, 0);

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
  const formalClipPath = useMotionTemplate`polygon(0% 0%, 100% 0%, 100% ${bottomEdge}%, 0% ${bottomEdge}%)`;
  const avatarScaleFallback = useTransform(scrollYProgress, [0, 0.85], [1.0, 0.5], {
    clamp: true,
  });
  const avatarScale = useProgressScale ? avatarScaleFallback : avatarScalePx;

  // Fade only when the footer arrives — the character stays visible standing
  // beside the contact section
  const fadeStart = marks?.footerTop ? marks.footerTop - (marks.vh ?? 900) * 0.75 : null;
  const fadePx = useTransform(
    scrollY,
    fadeStart !== null ? [fadeStart, fadeStart + (marks!.vh ?? 900) * 0.4] : [0, 1],
    fadeStart !== null ? [1, 0] : [1, 1],
    { clamp: true },
  );
  const fadeFallback = useTransform(scrollYProgress, [0.88, 0.95], [1, 0], { clamp: true });
  const footerFade = fadeStart !== null ? fadePx : fadeFallback;

  // The Journey section needs no opacity ramp: it paints above the character
  // (z 6, see about-journey.css) and simply occludes it while it owns the
  // viewport — no dissolve to mistime, and nothing spills over the footage.
  const avatarOpacity = footerFade;

  // Top-down black fade over the split casual/formal avatar — hero only.
  // Fully faded out by the time the hero scrolls away, so it never shows
  // up once the character docks into the 3D card or the contact section.
  const heroFadeOpacity = useTransform(scrollY, [0, heroEnd], [1, 0], {
    clamp: true,
  });

  // Dynamic organic wave split animation loop
  const casualImgRef = useRef<HTMLImageElement>(null);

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
      if (!el || !casualImg) {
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

      // If casual is fully wiped out to the left, clip it out entirely
      if (currentSplitTop <= 0 && currentSplitBottom <= 0) {
        casualImg.style.clipPath = 'polygon(0% 0%, 0% 0%, 0% 0%, 0% 0%)';
        frameIdRef.current = requestAnimationFrame(tick);
        return;
      }

      const numPoints = 35;
      const t = time * 0.001;
      const noise = noiseRef.current;
      const cursorOffsets = cursorOffsetsRef.current;

      const edgeFactor = Math.min(100, Math.max(0, currentBottomEdge));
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

      let poly = `polygon(0% 0%`;
      for (let i = 0; i < pts.length; i++) {
        poly += `, ${pts[i].x.toFixed(2)}% ${pts[i].y.toFixed(2)}%`;
      }
      poly += `, 0% ${edgeFactor.toFixed(2)}%)`;

      casualImg.style.clipPath = poly;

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
        {/* Formal behind — revealed as casual clips away */}
        <motion.img
          src={profile.formal_avatar}
          className="scroll-avatar-img"
          alt=""
          style={{ clipPath: formalClipPath }}
          draggable={false}
        />
        {/* Casual on top — clips dynamically using the organic wave path */}
        <motion.img
          ref={casualImgRef}
          src={profile.casual_avatar}
          className="scroll-avatar-img"
          alt=""
          style={{ clipPath: 'polygon(0% 0%, 50% 0%, 50% 100%, 0% 100%)' }}
          draggable={false}
        />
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

/** @format */

'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useAnimationFrame, useMotionValue, useReducedMotion, useScroll } from 'motion/react';
import { COMPACT_LAYOUT_QUERY } from '@/src/lib/breakpoints';
import { useMediaQuery } from '@/src/hooks/useMediaQuery';
import {
  CHARACTER_CROPS,
  PaperCharacter,
  type CharacterExpression,
  type CharacterOutfit,
} from '@/src/features/paper-character/components/PaperCharacter';
import { RIG_SIZE, loadCasualRig, type RigPoseName } from '@/src/features/paper-character/data/activeRig';
import { characterHandoff, useCharacterCue } from '@/src/features/paper-character/stage';
import { FIGURE, leanSpot, listenSpot, popupSpot, thinkSpot, type Placement } from './characterSpots';
import './home-character.css';

/**
 * The paper-cut character for the lower half of the homepage: one fixed
 * figure that takes over from the 3D image at How I Think and stays to the
 * footer.
 *
 *   away     above How I Think: hidden, the 3D image has the stage
 *   think    beside the brain explorer, thinking about what is in focus
 *   listen   beside What Others Say, head tilted to the reviews
 *   popup    beside the open review popup, reacting to the rating
 *   wings    off stage between What Others Say and Contact
 *   contact  leaning on the Contact heading; waves as the footer comes in
 *
 * Which scene is on is decided from the scroll position every frame. Where he
 * stands, how he arrives and leaves, and the fade against the 3D image are all
 * motion values written from that same frame; React state only changes when
 * the scene does.
 */
type Scene = 'away' | 'think' | 'listen' | 'popup' | 'wings' | 'contact';
type Move = 'none' | 'fade' | 'slide' | 'reveal';

const OFF_STAGE: Scene[] = ['away', 'wings'];
const SWAP = (a: Scene, b: Scene) => (a === 'think' && b === 'listen') || (a === 'listen' && b === 'think');

/** How he leaves one scene for another: the move and its length in ms. */
function leaving(from: Scene, to: Scene): [Move, number] {
  if (OFF_STAGE.includes(from) || SWAP(from, to)) return ['none', 0];
  if (from === 'think' && to === 'away') return ['reveal', 380];
  if (from === 'popup' || to === 'popup') return ['fade', 170];
  if (from === 'listen' || from === 'contact') return ['slide', 430];
  return ['fade', 160];
}

/** How he arrives in a scene. */
function arriving(from: Scene, to: Scene): [Move, number] {
  if (OFF_STAGE.includes(to) || SWAP(from, to)) return ['none', 0];
  if (from === 'away' && to === 'think') return ['reveal', 540];
  if (from === 'popup' || to === 'popup') return ['fade', 300];
  if (to === 'contact') return ['slide', 950];
  if (to === 'listen' && from !== 'away') return ['slide', 700];
  return ['fade', 260];
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const easeIn = (t: number) => t ** 3;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** document-space top, ignoring transforms */
function docTop(el: HTMLElement): number {
  let top = 0;
  for (let e: HTMLElement | null = el; e; e = e.offsetParent as HTMLElement | null) top += e.offsetTop;
  return top;
}

interface Marks {
  vw: number;
  vh: number;
  think: { top: number; height: number } | null;
  says: { top: number; height: number; clearY: number } | null;
  contact: {
    el: HTMLElement;
    /** the text of the line he leans on, measured live because it slides */
    line: Range;
    /** document y of that line, for deciding when the scene starts */
    lineTop: number;
    /** from the top of the line's text box down to the top of its capitals */
    capInset: number;
  } | null;
  footerTop: number | null;
}

/** The line of the Contact heading he leans on: the widest one, so its end is clear of the others. */
const LEAN_LINE = 2;

/** Distance from the top of an inline text box to the top of its capital letters. */
function capInsetOf(el: HTMLElement): number {
  const style = getComputedStyle(el);
  const size = parseFloat(style.fontSize) || 16;
  const ctx = document.createElement('canvas').getContext('2d');
  if (ctx) {
    ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const m = ctx.measureText(el.textContent || 'H');
    if (m.fontBoundingBoxAscent && m.actualBoundingBoxAscent) return m.fontBoundingBoxAscent - m.actualBoundingBoxAscent;
  }
  return size * 0.2;
}

const REST = {
  think: { x: -0.3, y: 0.1 },
  listen: { x: -0.5, y: 0.08 },
  popup: { x: 0.45, y: 0.05 },
  contact: { x: -0.2, y: 0.08 },
  none: { x: 0, y: 0 },
};

const MOOD: Record<number, CharacterExpression | null> = {
  1: 'sad',
  2: 'unsure',
  3: null,
  4: 'pleased',
  5: 'very-happy',
};
const FRIENDLY: CharacterExpression = { pleased: 0.45 };

function Stage() {
  const reduced = useReducedMotion() ?? false;
  // Motion reads the scroll position once per frame in its read phase; reading
  // window.scrollY here instead forced a style recalculation every frame
  // (other loops have already written transforms by the time this runs).
  const { scrollY } = useScroll();
  const think = useCharacterCue('think');
  const review = useCharacterCue('review');
  const contact = useCharacterCue('contact');

  const [view, setView] = useState<{ scene: Scene; settled: boolean }>({ scene: 'away', settled: false });
  /** px per rig unit the figure is laid out at: its largest size, so every other scene scales down */
  const [base, setBase] = useState<number | null>(null);
  const [near, setNear] = useState<{ on: boolean; from: 'left' | 'right' }>({ on: false, from: 'left' });
  const [waves, setWaves] = useState(0);
  const [casual, setCasual] = useState<CharacterOutfit | null>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const scale = useMotionValue(1);
  const opacity = useMotionValue(0);
  const reveal = useMotionValue(1);
  const figure = useRef<HTMLDivElement | null>(null);

  const dir = useRef({
    marks: null as Marks | null,
    scene: 'away' as Scene,
    phase: 'steady' as 'steady' | 'out' | 'in',
    move: 'none' as Move,
    since: 0,
    ms: 0,
    presence: 0,
    settled: false,
    place: null as Placement | null,
    shown: false,
    reviewOpen: false,
    modal: null as Element | null,
    modalLeft: null as number | null,
    modalAt: 0,
    waved: false,
    presenting: false,
  });

  /* ---- where the sections are ---------------------------------------- */
  useLayoutEffect(() => {
    const measure = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const thinkEl = document.querySelector<HTMLElement>('.brain-section');
      const saysEl = document.querySelector<HTMLElement>('.testimonials-section');
      const metaEl = saysEl?.querySelector<HTMLElement>('.testimonials-heading-meta') ?? null;
      const contactEl = document.querySelector<HTMLElement>('.contact-cta-section');
      const lineEl = contactEl?.querySelectorAll<HTMLElement>('.contact-cta-line')[LEAN_LINE] ?? null;
      const footerEl = document.querySelector<HTMLElement>('.home-footer');

      let lean: Marks['contact'] = null;
      if (contactEl && lineEl) {
        let text: Node = lineEl;
        while (text.firstChild) text = text.firstChild;
        const line = document.createRange();
        line.selectNodeContents(text);
        lean = { el: contactEl, line, lineTop: docTop(lineEl), capInset: capInsetOf(lineEl) };
      }
      const saysTop = saysEl ? docTop(saysEl) : 0;
      dir.current.marks = {
        vw,
        vh,
        think: thinkEl ? { top: docTop(thinkEl), height: thinkEl.offsetHeight } : null,
        says: saysEl
          ? {
              top: saysTop,
              height: saysEl.offsetHeight,
              clearY: metaEl ? docTop(metaEl) + metaEl.offsetHeight - saysTop : 0,
            }
          : null,
        contact: lean,
        footerTop: footerEl ? docTop(footerEl) : null,
      };
      setBase(thinkSpot(vw, vh).u);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener('resize', measure);
    // fonts and late sections move things after the first paint
    const late = window.setTimeout(measure, 1500);
    document.fonts?.ready.then(measure).catch(() => {});
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
      window.clearTimeout(late);
      characterHandoff.set(0);
    };
  }, []);

  useEffect(() => {
    dir.current.reviewOpen = !!review;
  }, [review]);

  /* ---- the frame: pick the scene, place him, run arrivals and exits ---- */
  useAnimationFrame(() => {
    const s = dir.current;
    const m = s.marks;
    const el = figure.current;
    if (!m || !el || base === null) return;
    const now = performance.now();
    const top = scrollY.get();
    const { vw, vh } = m;

    // beside the popup, when there is room there
    let beside: Placement | null = null;
    if (s.reviewOpen) {
      if (!s.modal?.isConnected) s.modal = document.querySelector('.review-modal');
      if (s.modal && now - s.modalAt > 200) {
        s.modalLeft = s.modal.getBoundingClientRect().left;
        s.modalAt = now;
      }
      beside = s.modalLeft !== null ? popupSpot({ left: s.modalLeft }, vh) : null;
    } else {
      s.modal = null;
      s.modalLeft = null;
    }

    // which scene the page is asking for (with a little hysteresis either side of each edge)
    let want: Scene = 'away';
    if (beside) {
      want = 'popup';
    } else if (m.think) {
      const saysTop = m.says ? m.says.top : Infinity;
      const saysEnd = m.says ? m.says.top + m.says.height : Infinity;
      const leanAt = m.contact ? m.contact.lineTop - vh * (s.scene === 'contact' ? 0.9 : 0.78) : Infinity;
      if (top < m.think.top - vh * (s.scene === 'away' ? 0.12 : 0.3)) want = 'away';
      else if (top < saysTop - vh * 0.5) want = 'think';
      else if (top >= leanAt) want = 'contact';
      else if (top < saysEnd - vh * (s.scene === 'listen' ? 0.5 : 0.58)) want = 'listen';
      else want = 'wings';
    }

    // Off stage above How I Think and nothing changing: nothing to write.
    // (This loop runs every frame of the hero scroll; skipping it there is
    // the single biggest saving in the hero's frame budget.)
    if (want === 'away' && s.scene === 'away' && s.phase === 'steady' && s.shown === false) return;

    const arrive = (next: Scene) => {
      const [move, ms] = arriving(s.scene, next);
      s.scene = next;
      if (move === 'none' || reduced) {
        s.phase = 'steady';
        s.move = 'none';
        s.presence = OFF_STAGE.includes(next) ? 0 : 1;
        s.settled = true;
      } else {
        s.phase = 'in';
        s.move = move;
        s.since = now;
        s.ms = ms;
        s.presence = 0;
        s.settled = false;
      }
      setView({ scene: next, settled: s.settled });
    };

    if (s.phase === 'steady' && want !== s.scene) {
      const [move, ms] = leaving(s.scene, want);
      if (move === 'none' || reduced) {
        arrive(want);
      } else {
        s.phase = 'out';
        s.move = move;
        s.since = now;
        s.ms = ms;
      }
    }
    if (s.phase === 'out') {
      s.presence = 1 - clamp01((now - s.since) / s.ms);
      if (s.presence <= 0) arrive(want);
    } else if (s.phase === 'in') {
      s.presence = clamp01((now - s.since) / s.ms);
      // he settles into his pose as he comes to a stop, a little before a slide ends
      if (!s.settled && s.presence >= (s.move === 'slide' ? 0.5 : 1)) {
        s.settled = true;
        setView({ scene: s.scene, settled: true });
      }
      if (s.presence >= 1) {
        s.phase = 'steady';
        s.move = 'none';
      }
    }

    // where this scene puts him
    let place = s.place ?? thinkSpot(vw, vh);
    if (s.scene === 'popup') {
      place = beside ?? place;
    } else if (s.scene === 'contact' && m.contact) {
      const text = m.contact.line.getBoundingClientRect();
      const floor = m.contact.el.getBoundingClientRect().bottom;
      place = leanSpot({ right: text.right, top: text.top + m.contact.capInset }, floor);
    } else if (s.scene === 'away' || s.scene === 'think' || s.scene === 'listen') {
      // one spot that sinks from beside the brain to beside the reviews as the page scrolls between them
      const a = thinkSpot(vw, vh);
      const b = m.says ? listenSpot(vw, vh, m.says.clearY) : a;
      const t = m.says ? smooth(clamp01((top - (m.says.top - vh)) / (vh * 0.9))) : 0;
      place = { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), u: lerp(a.u, b.u, t) };
    }
    s.place = place;

    const hidden = OFF_STAGE.includes(s.scene) && s.phase === 'steady';
    const offRight = vw - (place.x + FIGURE.reach * place.u) + 24;
    const slid = s.move === 'slide' ? (s.phase === 'in' ? 1 - easeOut(s.presence) : easeIn(1 - s.presence)) : 0;
    const shownAs = s.move === 'fade' ? s.presence : s.move === 'reveal' ? easeOut(s.presence) : hidden ? 0 : 1;

    x.set(place.x + slid * offRight);
    y.set(place.y);
    scale.set(place.u / base);
    opacity.set(shownAs);
    reveal.set(s.move === 'reveal' ? easeOut(s.presence) : 1);
    // the 3D image gives way exactly as fast as he appears, and stays away while he is on
    characterHandoff.set(s.scene === 'away' ? 0 : s.move === 'reveal' ? easeOut(s.presence) : 1);
    if (s.shown !== !hidden) {
      s.shown = !hidden;
      el.style.display = hidden ? 'none' : '';
    }

    // A wave goodbye at the end of the page. He is glued to the heading, so on a
    // tall screen his head is already leaving the top when the footer's edge
    // arrives: the wave starts at whichever comes first, the footer coming in or
    // his head nearing the top, and only while his head is still on screen.
    if (!reduced && s.scene === 'contact' && s.phase === 'steady' && m.footerTop !== null) {
      const gap = m.footerTop - top;
      const headTop = place.y + FIGURE.hairTop * place.u;
      const leaving = gap < vh * 0.97 || headTop < vh * 0.2;
      if (!s.waved && !s.presenting && leaving && headTop > -vh * 0.04) {
        s.waved = true;
        setWaves((n) => n + 1);
      } else if (s.waved && gap > vh * 1.2 && headTop > vh * 0.36) {
        s.waved = false;
      }
    }
  });

  /* ---- Contact: the cursor near him swaps the outfit ------------------ */
  const inContact = view.scene === 'contact';
  useEffect(() => {
    if (!inContact) return;
    const onMove = (e: PointerEvent) => {
      const place = dir.current.place;
      if (!place || e.pointerType !== 'mouse') return;
      const left = place.x + 150 * place.u;
      const right = place.x + FIGURE.right * place.u;
      const topY = place.y + FIGURE.hairTop * place.u;
      const bottom = place.y + FIGURE.soles * place.u;
      const dx = Math.max(left - e.clientX, 0, e.clientX - right);
      const dy = Math.max(topY - e.clientY, 0, e.clientY - bottom);
      const far = Math.hypot(dx, dy);
      setNear((was) => {
        const on = far < (was.on ? 270 : 220);
        if (on === was.on) return was;
        return { on, from: on ? (e.clientX < (left + right) / 2 ? 'left' : 'right') : was.from };
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [inContact]);

  // the second outfit is only fetched once he is on his way to Contact
  const wantCasual = !casual && (view.scene === 'listen' || view.scene === 'wings' || inContact);
  useEffect(() => {
    if (!wantCasual) return;
    let cancelled = false;
    loadCasualRig().then((rig) => {
      if (!cancelled) setCasual(rig);
    });
    return () => {
      cancelled = true;
    };
  }, [wantCasual]);

  /* ---- what he is doing in this scene --------------------------------- */
  const { scene, settled } = view;
  const presenting = inContact && !!contact?.button;
  // no wave while he is busy presenting a button
  useEffect(() => {
    dir.current.presenting = presenting;
  }, [presenting]);
  const pose: RigPoseName =
    scene === 'think'
      ? settled
        ? 'thinking'
        : 'idle'
      : scene === 'listen'
        ? 'listening'
        : inContact
          ? presenting
            ? 'presenting'
            : settled
              ? 'leaning'
              : 'idle'
          : scene === 'popup'
            ? // beside the review / comment popups: both hands out of the pockets
              'relaxed'
            : 'idle';

  // the popup's cue only counts while he is standing beside it
  const popup = scene === 'popup' ? review : null;
  const expression = popup ? MOOD[popup.rating] : presenting ? FRIENDLY : null;
  const lookAt =
    scene === 'think'
      ? (think?.lookAt ?? null)
      : popup
        ? popup.field
        : inContact
          ? (contact?.button ?? null)
          : null;

  return (
    <div className={`home-character${scene === 'popup' ? ' home-character--over' : ''}`} aria-hidden="true">
      <motion.div
        ref={figure}
        className="home-character__figure"
        style={{
          width: base === null ? 0 : RIG_SIZE.width * base,
          height: base === null ? 0 : RIG_SIZE.height * base,
          x,
          y,
          scale,
          opacity,
          display: 'none',
        }}
      >
        {base !== null && (
          <PaperCharacter
            idPrefix="home-"
            crop="full"
            pose={pose}
            expression={expression}
            warmth={popup?.recommend === 'yes' ? 1 : 0}
            tilt={popup ? (popup.recommend === 'yes' ? 5 : popup.recommend === 'no' ? 0.5 : 2.2) : 0}
            glance={popup?.recommend === 'no' ? 1 : 0}
            lookAt={lookAt}
            followCursor
            restGaze={scene === 'think' || scene === 'listen' || scene === 'popup' || scene === 'contact' ? REST[scene] : REST.none}
            aha={think?.aha ?? 0}
            wave={waves}
            outfit={casual}
            wipe={{ on: near.on && inContact && settled && !presenting, from: near.from }}
            reveal={reveal}
            travel={x}
          />
        )}
      </motion.div>
    </div>
  );
}

/**
 * Phones and upright tablets: no fixed figure on the page (the 3D image is
 * hidden there too), but while a review / comment pop-up is open he peeks
 * over its bottom sheet: head and upper chest (the "bust" crop), standing on
 * the sheet's top edge, centred, reacting to the rating like on desktop.
 * Hidden when the sheet leaves too little room above it.
 */
const COMPACT_MAX_H = 240;
const COMPACT_MIN_H = 96;
const [, , BUST_W, BUST_H] = CHARACTER_CROPS.bust;

function CompactPopupCharacter() {
  const review = useCharacterCue('review');
  const open = !!review;
  const [top, setTop] = useState<number | null>(null);

  // follow the sheet's top edge (it slides in, and grows with the form)
  useEffect(() => {
    if (!open) return;
    let raf = 0;
    let last = -1;
    const tick = () => {
      const modal = document.querySelector('.review-modal');
      const t = modal ? Math.round(modal.getBoundingClientRect().top) : -1;
      if (t !== last) {
        last = t;
        setTop(t < 0 ? null : t);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      setTop(null);
    };
  }, [open]);

  if (!review || top === null) return null;
  const height = Math.min(COMPACT_MAX_H, top - 8);
  if (height < COMPACT_MIN_H) return null;
  const width = (height * BUST_W) / BUST_H;
  return (
    <div
      className="home-character-compact"
      aria-hidden="true"
      style={{ top: top - height, left: `calc(50% - ${width / 2}px)`, width, height }}
    >
      <PaperCharacter
        idPrefix="home-compact-"
        crop="bust"
        pose="relaxed"
        expression={MOOD[review.rating] ?? null}
        warmth={review.recommend === 'yes' ? 1 : 0}
        tilt={review.recommend === 'yes' ? 5 : review.recommend === 'no' ? 0.5 : 2.2}
        glance={review.recommend === 'no' ? 1 : 0}
        lookAt={review.field}
        restGaze={{ x: 0, y: 0.2 }}
      />
    </div>
  );
}

/**
 * Mount once on the homepage (and on pages with the comment pop-up). Phones
 * and upright tablets get only the small one over the pop-up's sheet; Contact
 * shows a small still one of its own on those screens.
 */
export function HomeCharacter() {
  const compact = useMediaQuery(COMPACT_LAYOUT_QUERY, true);
  return compact ? <CompactPopupCharacter /> : <Stage />;
}

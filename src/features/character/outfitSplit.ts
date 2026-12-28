/** @format */

'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { animate, motionValue, type AnimationPlaybackControls } from 'motion/react';
import {
  CASUAL_IDS,
  FORMAL_IDS,
  HERO_MUSTACHE,
  HERO_MUSTACHE_POOL,
  HERO_MUSTACHE_RANDOM,
  MAIN_FORMAL,
  OUTFIT_FILES,
  mustacheSrc,
  type MustacheId,
} from '@/src/config/outfits';
import { decodeImage } from './art';
import { introPlaysThisLoad } from '@/src/components/ui/loading/introDecision';

/**
 * The v3 hero split (HERO_OUTFITS_V3): casual on the LEFT, formal on the RIGHT,
 * one seam between them, shared by the fixed desktop avatar (ScrollAvatar) and
 * the compact hero avatar (HomeHero).
 *
 * - Load: the formal shows whole (seam at 0). The first visit, the one with the
 *   intro, is always the main final formal; every later load picks a random
 *   formal. About 1 s after the intro has gone, the seam slides in (1.2 s) from
 *   the left to its rest and reveals a random casual.
 * - Pull: drag the seam (SeamHandle) all the way to one side and the outfit
 *   pulled into view shows whole for 3 s; then a new split slides in, bringing
 *   a NEW outfit of the other type. Only the outfit in the previous split on
 *   that side is excluded (so it can come back a pull later).
 * - Reduced motion: no auto slide-in; the split shows at rest at once, and a
 *   pull swaps without the slide.
 *
 * - Mustache, like the clothes: each half has its own (the first visit:
 *   curled on both); every later load picks each half's at random
 *   (HERO_MUSTACHE_RANDOM), and a half that comes in after a swap gets a new
 *   one, never the one that half just showed.
 *
 * Only the outfit about to come in is fetched (decoded before it shows, with
 * its mustache patch).
 */

/** The old kit split's seam rest, % of the art box width (the Round 7 fit). */
export const SEAM_REST = 46.7;

/* v3 seam landmarks, % of the art box width, measured on the outfits-v3
   frames (formal, F1, C0, C3 agree within 1 px): the nose line (midpoint of
   the pupils, x 320.5 of the 656 px frame) and the middle of his left-on-
   screen eye (pupil, x 270). Frame -> box: 6.6355 + 88.879 * x / 656. The
   seam rests on the nose line; its idle wander stays between the two
   (clothSeam.ts). */
export const NOSE_LINE = 50.1;
export const LEFT_EYE = 43.2;
const REST = NOSE_LINE;
/** A drag released past these ends goes all the way. */
export const PULL_END = 85;
export const PULL_START = 100 - PULL_END;

const FIRST_REVEAL_MS = 1000;
const WHOLE_HOLD_MS = 3000;
const SLIDE_S = 1.2;
const SLIDE_EASE = [0.65, 0, 0.35, 1] as const;

export type SplitPhase = 'whole' | 'sliding' | 'split' | 'dragging';

export interface SplitState {
  formal: string;
  casual: string;
  /** false until the casual layer is mounted. It mounts fully hidden (the
      seam at SEAM_HIDDEN) and only slides in once its pictures are painted. */
  casualShown: boolean;
  phase: SplitPhase;
  /** Each half's own mustache (the first visit: curled on both). */
  mustacheFormal: MustacheId;
  mustacheCasual: MustacheId;
}

/** The seam, % of the art box from the left: 0 = formal whole, 100 = casual whole. */
export const seam = motionValue(REST);
/** The first reveal's lean, % of drift (clothSeam.ts adds it like the
    scroll's tilt: top leads, bottom follows). 0 at rest. */
export const revealTilt = motionValue(0);
const REVEAL_TILT = 50;
/** The seam while the casual is mounted but must not show: far enough left
    that even the desktop's scroll lean (up to +34% at the top) keeps both
    ends past clothSeam's "formal whole" cut-off (-2). */
const SEAM_HIDDEN = -60;

let state: SplitState | null = null;
const listeners = new Set<() => void>();
let reduced = false;

function emit() {
  for (const l of listeners) l();
}

function set(patch: Partial<SplitState>) {
  if (!state) return;
  state = { ...state, ...patch };
  emit();
}

function pick<T extends string>(ids: readonly T[], exclude?: T): T {
  const pool = ids.filter((id) => id !== exclude);
  const from = pool.length ? pool : ids;
  return from[Math.floor(Math.random() * from.length)];
}

/** First client read decides this page load's outfits. */
function init(): SplitState {
  if (state) return state;
  reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // first visit = this load plays the intro (decided once; see introDecision.ts)
  const introPlays = introPlaysThisLoad();
  // later loads on compact layouts: FirstStill's script already picked (and
  // shows) the formal and its mustache
  const picked = introPlays ? undefined : window.__heroPick;
  state = {
    formal: introPlays ? MAIN_FORMAL : (picked?.formal ?? pick(FORMAL_IDS)),
    casual: pick(CASUAL_IDS),
    casualShown: false,
    phase: 'whole',
    mustacheFormal: picked?.mustache ?? randomMustache(introPlays),
    mustacheCasual: 'curled',
  };
  // Each half its own: after the first visit the casual never repeats the
  // formal's (independent picks matched one load in four, and with the seam
  // on the nose a matching pair reads as one whole mustache).
  state.mustacheCasual = randomMustache(introPlays, state.mustacheFormal);
  seam.set(SEAM_HIDDEN);
  return state;
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

/** null in the server HTML; the outfits are picked on the client. */
export function useSplitState(): SplitState | null {
  return useSyncExternalStore(
    subscribe,
    () => init(),
    () => null,
  );
}

let anim: AnimationPlaybackControls | null = null;
let holdTimer = 0;

function slideTo(to: number, then?: () => void) {
  anim?.stop();
  if (reduced) {
    seam.set(to);
    then?.();
    return;
  }
  anim = animate(seam, to, { duration: SLIDE_S, ease: SLIDE_EASE });
  anim.finished.then(() => then?.());
}

/** A half's mustache: curled (HERO_MUSTACHE) on the first visit, else random,
    never the one that half just showed. */
function randomMustache(firstVisit: boolean, exclude?: MustacheId): MustacheId {
  if (firstVisit || !HERO_MUSTACHE_RANDOM) return HERO_MUSTACHE;
  return pick(HERO_MUSTACHE_POOL, exclude);
}

/** Fetch + decode an outfit's open frame (and its mustache patch) before it
    is shown: true once both are decoded, false if either fails. No timeout:
    a half is never drawn before its picture is here (on a slow phone a
    timed-out reveal showed a half-empty split with a hard edge), so on a very
    slow connection the hero simply stays on the whole formal. */
function ready(id: string, mustache: MustacheId): Promise<boolean> {
  const files = OUTFIT_FILES[id];
  if (!files) return Promise.resolve(false);
  const patch = mustacheSrc(mustache, id);
  return Promise.all([decodeImage(files['1x']), patch ? decodeImage(patch['1x']) : null]).then(
    () => true,
    () => false,
  );
}

/** The layers of one half that are on screen: HomeHero's on compact layouts,
    ScrollAvatar's on desktop (the other copy is display: none and never
    loads its lazy images, so it is skipped). */
function shownLayers(side: 'casual' | 'formal'): HTMLElement[] {
  const sel = side === 'casual' ? '.character--casual, .sa-layer--casual' : '.character--formal, .sa-layer--formal';
  return [...document.querySelectorAll<HTMLElement>(sel)].filter((el) => el.getClientRects().length > 0);
}

const isPainted = (img: HTMLImageElement | null | undefined) => !!img && img.complete && img.naturalWidth > 0;

/** A half that is waited on is wanted now: its layer is fully clipped and its
    <img>s are lazy and low priority, so on a slow line they queued behind
    everything else (70 s+ on throttled Slow 4G). */
function hurry(img: HTMLImageElement | null | undefined) {
  if (!img || img.complete) return;
  if (img.loading !== 'eager') img.loading = 'eager';
  if (img.fetchPriority !== 'high') img.fetchPriority = 'high';
}

/**
 * Resolves true once the half's REAL <img>s on the page (its outfit frame and
 * its mustache patch, in every copy on screen) have loaded and decoded, so the
 * seam never moves over a half that is not painted yet. A separate decode of
 * the same file is not enough: the mounted <img> may fetch it again (no cache
 * headers in dev) or pick the 2x. No timeout (a slow phone stays on the whole
 * formal); false only once `current()` says this wait is stale.
 */
function whenPainted(side: 'casual' | 'formal', id: string, mustache: MustacheId, current: () => boolean): Promise<boolean> {
  const needsPatch = !!mustacheSrc(mustache, id);
  const check = (): HTMLImageElement[] | null => {
    const layers = shownLayers(side);
    if (!layers.length) return null;
    const imgs: HTMLImageElement[] = [];
    for (const layer of layers) {
      const frame = [...layer.querySelectorAll<HTMLImageElement>('img.ch-frame__img')].find((i) =>
        (i.currentSrc || i.src).includes(`/${id}-open`),
      );
      hurry(frame);
      if (!isPainted(frame)) return null;
      imgs.push(frame!);
      if (needsPatch) {
        const patch = [...layer.querySelectorAll<HTMLImageElement>('img.ch-art__mustache')].find((i) =>
          (i.currentSrc || i.src).includes(`/${mustache}-${id}-`),
        );
        hurry(patch);
        if (!isPainted(patch)) return null;
        imgs.push(patch!);
      }
    }
    return imgs;
  };
  return new Promise((resolve) => {
    const poll = () => {
      if (!current()) return resolve(false);
      const imgs = check();
      if (!imgs) {
        window.setTimeout(poll, 100);
        return;
      }
      void Promise.all(imgs.map((i) => i.decode().catch(() => {}))).then(() =>
        // one more frame, so the decoded pictures are on screen before the seam moves
        requestAnimationFrame(() => requestAnimationFrame(() => resolve(current()))),
      );
    };
    poll();
  });
}

/** Bumped by every new reveal or swap (and on unmount): older waits drop out. */
let waitToken = 0;

/** The split comes in: the seam slides from the side that is showing whole to
    rest. The first reveal sweeps in leaning like the scroll (top leads, bottom
    follows) and settles straight on the nose. */
function bringSplitIn(first = false) {
  // from the hidden spot the slide starts at the formal's edge, as before
  if (seam.get() < 0) seam.set(0);
  set({ phase: 'sliding', casualShown: true });
  if (first && !reduced) {
    revealTilt.set(0);
    animate(revealTilt, [0, REVEAL_TILT, 0], { duration: SLIDE_S, times: [0, 0.4, 1], ease: ['easeOut', 'easeInOut'] });
  }
  slideTo(REST, () => set({ phase: 'split' }));
}

/** A slow hover carried the line past an end (clothSeam.ts): swap as a drag
    released there would. Only at rest in the split. */
export function hoverPull(side: 'casual' | 'formal') {
  if (!state || state.phase !== 'split') return;
  if (side === 'casual') slideToEnd(100, 'casual');
  else slideToEnd(0, 'formal');
}

/**
 * Mount once (HomeHero). Runs the first reveal: once the intro has gone (and,
 * on compact layouts, he has sharpened: HomeHero's `ready`) the
 * casual layer mounts, fully hidden; ~1 s later at the earliest, and only once
 * BOTH halves (and their mustache patches) are painted on the page, the split
 * slides in whole. Never one half first.
 */
export function useOutfitDirector(enabled: boolean, ready: boolean) {
  useEffect(() => {
    if (!enabled || !ready || !state || state.phase !== 'whole' || state.casualShown) return;
    const token = ++waitToken;
    const current = () => token === waitToken && !!state && state.phase === 'whole';
    let timer = 0;
    const s = state;
    set({ casualShown: true });
    void Promise.all([
      new Promise<void>((r) => {
        timer = window.setTimeout(r, reduced ? 0 : FIRST_REVEAL_MS);
      }),
      whenPainted('formal', s.formal, s.mustacheFormal, current),
      whenPainted('casual', s.casual, s.mustacheCasual, current),
    ]).then(([, formal, casual]) => {
      if (formal && casual && current()) bringSplitIn(true);
    });
    return () => {
      window.clearTimeout(timer);
      if (token === waitToken) waitToken++;
    };
  }, [enabled, ready]);

  useEffect(
    () => () => {
      anim?.stop();
      window.clearTimeout(holdTimer);
      waitToken++;
    },
    [],
  );
}

/** A pull went all the way: hold the whole outfit, then bring in a new opposite one. */
function holdWhole(side: 'casual' | 'formal') {
  const s = state;
  if (!s) return;
  // pulled whole to the formal: park the casual where no scroll lean shows it
  if (side === 'formal') seam.set(SEAM_HIDDEN);
  set({ phase: 'whole' });
  // The side going away is fully clipped now; pick and fetch its replacement
  // while the whole outfit holds.
  const incoming = side === 'casual' ? 'formal' : 'casual';
  const next = side === 'casual' ? pick(FORMAL_IDS, s.formal) : pick(CASUAL_IDS, s.casual);
  // the incoming half gets a new mustache too (never the one it just showed)
  const nextMustache =
    side === 'casual' ? randomMustache(false, s.mustacheFormal) : randomMustache(false, s.mustacheCasual);
  const token = ++waitToken;
  const current = () => token === waitToken;
  // Fetched first, then swapped into its (hidden) layer, then waited on until
  // that layer's real pictures are painted: only then does the split slide in.
  const painted = ready(next, nextMustache).then((ok) => {
    // The new outfit failed to load: the previous one (still mounted under
    // its clip, and painted) comes back instead.
    if (!ok || !current()) return ok;
    set(incoming === 'formal' ? { formal: next, mustacheFormal: nextMustache } : { casual: next, mustacheCasual: nextMustache });
    return whenPainted(incoming, next, nextMustache, current);
  });
  window.clearTimeout(holdTimer);
  const hold = new Promise<void>((r) => {
    holdTimer = window.setTimeout(r, WHOLE_HOLD_MS);
  });
  void Promise.all([hold, painted]).then(() => {
    if (current()) bringSplitIn();
  });
}

function slideToEnd(to: number, side: 'casual' | 'formal') {
  set({ phase: 'sliding' });
  anim?.stop();
  if (reduced) {
    seam.set(to);
    holdWhole(side);
    return;
  }
  anim = animate(seam, to, { duration: 0.45, ease: [0.22, 1, 0.36, 1] });
  anim.finished.then(() => holdWhole(side));
}

/**
 * The cloth seam is held at one CONTACT point (a drag's grab point): `y` is its height as a fraction of the art box
 * (-1: nobody holds the seam), `x` where it is pulled to, % of the box width.
 * Holding never moves the seam's rest value: clothSeam.ts bends the cloth
 * around the contact (exact at the contact, softer and later further away),
 * and only a finish past PULL_END / PULL_START swaps the outfit.
 */
export const contact = { y: -1, x: REST };

/** The held contact is let go at `x` (% of the box). */
function finishHold(x: number) {
  contact.y = -1;
  if (!state || state.phase !== 'dragging') return;
  // Past an end: the rest of the cloth follows over (the seam slides there),
  // then the whole outfit, the hold and a new split. Short of it: the cloth
  // swings back by itself (clothSeam.ts); the seam never moved.
  if (x >= PULL_END) slideToEnd(100, 'casual');
  else if (x <= PULL_START) slideToEnd(0, 'formal');
  else set({ phase: 'split' });
}

/**
 * Drag on the seam handle (mouse or finger); returns the detach function. The
 * handle sits inside the art box; `touch-action: pan-y` on it keeps vertical
 * swipes scrolling the page. Only at rest in the hero (not mid-slide, not
 * scrolled away). The grab point follows the hand exactly; released past an
 * end it swaps, released earlier the cloth swings back. The handle stays on
 * the seam's rest.
 */
export function attachSeamDrag(el: HTMLElement): () => void {
  let drag: { id: number; box: DOMRect } | null = null;
  const at = (x: number, box: DOMRect) => Math.max(0, Math.min(100, ((x - box.left) / box.width) * 100));

  const onDown = (e: PointerEvent) => {
    if (!state || state.phase !== 'split' || e.button > 0 || window.scrollY > 8) return;
    const box = el.parentElement?.getBoundingClientRect();
    if (!box || !box.width) return;
    anim?.stop();
    drag = { id: e.pointerId, box };
    contact.y = (e.clientY - box.top) / box.height;
    contact.x = at(e.clientX, box);
    el.setPointerCapture(e.pointerId);
    set({ phase: 'dragging' });
  };
  const onMove = (e: PointerEvent) => {
    if (!drag || drag.id !== e.pointerId) return;
    contact.y = Math.max(0, Math.min(1, (e.clientY - drag.box.top) / drag.box.height));
    contact.x = at(e.clientX, drag.box);
  };
  const onUp = (e: PointerEvent) => {
    const d = drag;
    if (!d || d.id !== e.pointerId) return;
    drag = null;
    finishHold(e.type === 'pointercancel' ? REST : at(e.clientX, d.box));
  };
  const place = (v: number) => {
    el.style.left = `${v}%`;
  };

  el.addEventListener('pointerdown', onDown);
  el.addEventListener('pointermove', onMove);
  el.addEventListener('pointerup', onUp);
  el.addEventListener('pointercancel', onUp);
  place(seam.get());
  const unsub = seam.on('change', place);
  return () => {
    unsub();
    el.removeEventListener('pointerdown', onDown);
    el.removeEventListener('pointermove', onMove);
    el.removeEventListener('pointerup', onUp);
    el.removeEventListener('pointercancel', onUp);
  };
}

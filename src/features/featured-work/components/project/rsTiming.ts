/** @format */

/**
 * When the RS loader first showed (Dec 2026). The hero's loading card
 * (ModelLoading, with the RS still in it on the heart page) marks the moment
 * it first renders on the client; the live 3D RS (RSMonogram) reads it to
 * know whether the still was already on screen (then it takes over in the
 * same pose, with no second entrance) and to time the TEMP minimum. Cleared
 * when the RS leaves, so the next visit starts afresh.
 *
 * Tiny and free of three.js on purpose: the page bundle imports it.
 */

let shownAt: number | null = null;

/** Called while the loading card renders on the client (before it commits). */
export function markRsShown() {
  if (typeof window === 'undefined' || shownAt !== null) return;
  // Hydrating a full page load: the card is already in the document, painted
  // with the HTML (first contentful paint). A client-side visit: it shows now.
  const painted = document.querySelector('.mv__stage');
  const fcp = performance.getEntriesByName('first-contentful-paint')[0]?.startTime;
  shownAt = painted && fcp !== undefined ? fcp : performance.now();
}

export function rsShownAt() {
  return shownAt;
}

export function clearRsShown() {
  shownAt = null;
}

/** The CSS animations that run on the RS clock: the still's reveal
    (rsStill.ts) and the viewer's side controls coming in (model-viewer.css). */
const ON_RS_CLOCK = new Set(['mv-rs-in', 'mv-ctl-in']);

/**
 * Puts a card's clock-driven animations (the still's reveal on its ::before /
 * ::after, the controls' stagger) on the RS clock: a card that mounts later
 * (the viewer chunk swapping its placeholder, the viewer's own stage) picks
 * them up where they are instead of starting them again. Call before paint.
 */
export function syncRsStill(el: Element | null) {
  if (!el || shownAt === null || typeof el.getAnimations !== 'function') return;
  const elapsed = performance.now() - shownAt;
  for (const a of el.getAnimations({ subtree: true })) {
    if (ON_RS_CLOCK.has((a as CSSAnimation).animationName)) a.currentTime = elapsed;
  }
}

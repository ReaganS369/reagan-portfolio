/** @format */

import { TEMP_SHOW_EVERY_REFRESH } from './introStream';

declare global {
  interface Window {
    /** Set once by INTRO_CHECK (GlobalLoadingProvider) at parse time: true when
        this page load skips the once-per-session home intro. */
    __introSkip?: boolean;
  }
}

let decided: boolean | null = null;

/**
 * Does THIS page load play the home intro (the first visit of the session)?
 * Decided once per load and then fixed, whatever later happens to
 * html[data-intro] (the intro clears it, a re-render of <html> can drop it).
 *
 * Read in order: the value INTRO_CHECK stored at parse time; the attribute it
 * set; else the same rules computed here (home path, not yet watched this
 * session, no reduced motion, no Save-Data / 2G, no ?quality=lite). Call it
 * before the intro ends (it marks the session watched when it does).
 */
export function introPlaysThisLoad(): boolean {
  if (decided !== null) return decided;
  if (typeof window === 'undefined') return false;
  if (typeof window.__introSkip === 'boolean') return (decided = !window.__introSkip);
  if (document.documentElement.dataset.intro === 'skip') return (decided = false);
  try {
    const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const skip =
      location.pathname !== '/' ||
      (!TEMP_SHOW_EVERY_REFRESH && sessionStorage.getItem('reagan-intro-watched') === '1') ||
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !!(c && (c.saveData || /2g$/.test(c.effectiveType || ''))) ||
      /[?&]quality=lite/.test(location.search);
    return (decided = !skip);
  } catch {
    return (decided = false);
  }
}

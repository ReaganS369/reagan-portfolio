/** @format */

'use client';

import { useEffect } from 'react';
import { BLINK_TIMING } from '@/src/config/character';

/**
 * One blink clock for every copy of the character on the page, so both
 * outfit halves (each overlay clipped by its own half's seam) close their
 * eyes on the same frame.
 *
 * Timing (INTERACTIVE_RESEARCH.md): a random 3.5–7 s gap, now and then a
 * double blink; 28 ms fade in, 60 ms hold, 30 ms fade out. Opacity only, via
 * WAAPI (compositor). Paused while the tab is hidden, the hero is off screen
 * or reduced motion is on.
 */
const targets = new Set<HTMLElement>();

export function registerBlinkTarget(el: HTMLElement) {
  targets.add(el);
  return () => {
    targets.delete(el);
  };
}

const T = BLINK_TIMING;
const TOTAL = T.fadeIn + T.hold + T.fadeOut;
const KEYFRAMES: Keyframe[] = [
  { opacity: 0, offset: 0 },
  { opacity: 1, offset: T.fadeIn / TOTAL },
  { opacity: 1, offset: (T.fadeIn + T.hold) / TOTAL },
  { opacity: 0, offset: 1 },
];

export function blinkNow() {
  for (const el of targets) {
    if (!el.isConnected) continue;
    el.animate(KEYFRAMES, { duration: TOTAL, easing: 'linear' });
  }
}

/**
 * Runs the clock while `enabled` and `watch` (the hero) is on screen.
 * Returns nothing; mount it once.
 */
export function useBlinkClock(enabled: boolean, watch: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!enabled) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let onScreen = true;
    let timer = 0;

    const schedule = () => {
      window.clearTimeout(timer);
      if (document.hidden || !onScreen || reduced.matches) return;
      const gap = T.minGap + Math.random() * (T.maxGap - T.minGap);
      timer = window.setTimeout(() => {
        blinkNow();
        if (Math.random() < T.doubleChance) window.setTimeout(blinkNow, TOTAL + T.doubleGap);
        schedule();
      }, gap);
    };

    const io =
      watch.current &&
      new IntersectionObserver(([e]) => {
        onScreen = e.isIntersecting;
        schedule();
      });
    if (io && watch.current) io.observe(watch.current);
    document.addEventListener('visibilitychange', schedule);
    reduced.addEventListener('change', schedule);
    schedule();
    return () => {
      window.clearTimeout(timer);
      io?.disconnect();
      document.removeEventListener('visibilitychange', schedule);
      reduced.removeEventListener('change', schedule);
    };
  }, [enabled, watch]);
}

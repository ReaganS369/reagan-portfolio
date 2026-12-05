/** @format */

'use client';

import { useEffect } from 'react';

/**
 * Magnetic snap for full-screen sections (How I Think, What Others Say).
 *
 * When scrolling comes to rest with one of these sections' top edge close to
 * the top of the viewport, the page glides so that section fills the screen —
 * so two sections never sit half-and-half on screen. Any wheel, touch or key
 * input during the glide hands control straight back to the user.
 */

const IDLE_DELAY_MS = 140;
/** Only snap when the section top is within this fraction of the viewport. */
const CAPTURE_FRACTION = 0.38;
const MIN_SNAP_DISTANCE = 4;

const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

export function useSectionSnap(selectors: string[]) {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Desktop only — on phones/tablets sections are not full-screen.
    const desktop = window.matchMedia('(min-width: 1200px), (min-width: 901px) and (orientation: landscape)');

    let idle: number | null = null;
    let raf: number | null = null;
    let animating = false;
    let touching = false;

    const cancel = () => {
      if (raf !== null) cancelAnimationFrame(raf);
      raf = null;
      animating = false;
    };

    const glideTo = (target: number) => {
      const start = window.scrollY;
      const dist = target - start;
      if (Math.abs(dist) <= MIN_SNAP_DISTANCE) return;
      animating = true;
      const dur = 320 + 240 * Math.min(1, Math.abs(dist) / window.innerHeight);
      const t0 = performance.now();
      const step = (now: number) => {
        if (!animating) return;
        const t = Math.min(1, (now - t0) / dur);
        window.scrollTo(0, start + dist * ease(t));
        if (t < 1) raf = requestAnimationFrame(step);
        else cancel();
      };
      raf = requestAnimationFrame(step);
    };

    const check = () => {
      idle = null;
      if (animating || touching || !desktop.matches) return;
      if (document.documentElement.classList.contains('auto-journey-lock')) return;
      if (document.body.style.overflow === 'hidden') return; // a modal is open
      const vh = window.innerHeight;
      for (const sel of selectors) {
        const el = document.querySelector<HTMLElement>(sel);
        if (!el) continue;
        const top = el.getBoundingClientRect().top;
        if (Math.abs(top) > MIN_SNAP_DISTANCE && Math.abs(top) < vh * CAPTURE_FRACTION) {
          glideTo(window.scrollY + top);
          return;
        }
      }
    };

    const onScroll = () => {
      if (animating) return;
      if (idle !== null) window.clearTimeout(idle);
      idle = window.setTimeout(check, IDLE_DELAY_MS);
    };
    const interrupt = () => {
      if (animating) cancel();
    };
    const onTouchStart = () => {
      touching = true;
      cancel();
    };
    const onTouchEnd = () => {
      touching = false;
      onScroll();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('wheel', interrupt, { passive: true });
    window.addEventListener('keydown', interrupt);
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      cancel();
      if (idle !== null) window.clearTimeout(idle);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('wheel', interrupt);
      window.removeEventListener('keydown', interrupt);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
    };
    // selectors is a static list
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

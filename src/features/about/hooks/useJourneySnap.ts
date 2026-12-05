/** @format */

'use client';

import { RefObject, useEffect } from 'react';

/**
 * Magnetic scroll snap between the end of the Journey timeline (Section 02)
 * and the top of the next section (Section 03 — How I Think / BrainSkills).
 *
 * When the user finishes the Journey chapters (reaches "FUTURE — The Vision"
 * at the bottom of the 500vh sticky track) and scrolls downward, the viewport
 * glides to align the next section cleanly at the top of the screen instead of
 * getting stranded halfway between the two sections.
 *
 * Similarly, scrolling upward out of Section 03 back into the gap glides up
 * to align the Journey finale full-screen.
 *
 * The glide waits for scroll momentum to settle (idle delay) so it never
 * fights active trackpad or wheel gestures. Any reverse scroll or touch
 * immediately cancels the animation.
 */

const IDLE_DELAY_MS = 80;
const MIN_SNAP_DISTANCE = 4;
const BASE_DURATION_MS = 320;
const EXTRA_DURATION_MS = 220;

/** Smootherstep: zero velocity and acceleration at both ends. */
const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

export function useJourneySnap(trackRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let rafId: number | null = null;
    let idleTimer: number | null = null;
    let animating = false;
    let touchActive = false;
    let lastY = window.scrollY;
    let direction: 1 | -1 | 0 = 0;
    let snapDirection: 1 | -1 = 1;

    const cancelGlide = () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = null;
      animating = false;
    };

    const clearIdleTimer = () => {
      if (idleTimer !== null) window.clearTimeout(idleTimer);
      idleTimer = null;
    };

    const isAutoJourneyActive = () => {
      return document.documentElement.classList.contains('auto-journey-lock');
    };

    const getMetrics = (track: HTMLElement) => {
      const vh = window.innerHeight;
      const rect = track.getBoundingClientRect();
      const bottom = rect.bottom;
      const currentY = window.scrollY;

      // When track bottom is at 0, the next section is at top: 0 of viewport
      const downTarget = bottom + currentY;
      // When track bottom is at vh, the sticky finale fills [0, vh] of viewport
      const upTarget = bottom + currentY - vh;

      return { vh, bottom, currentY, downTarget, upTarget };
    };

    const glideTo = (targetY: number, dir: 1 | -1) => {
      const startY = window.scrollY;
      const distance = targetY - startY;
      if (Math.abs(distance) <= MIN_SNAP_DISTANCE) return;

      animating = true;
      snapDirection = dir;

      const duration =
        BASE_DURATION_MS +
        EXTRA_DURATION_MS * Math.min(1, Math.abs(distance) / window.innerHeight);
      const startTime = performance.now();

      const step = (now: number) => {
        if (!animating) return;
        const t = Math.min(1, (now - startTime) / duration);
        window.scrollTo(0, startY + distance * ease(t));
        lastY = window.scrollY;
        if (t < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          animating = false;
          rafId = null;
        }
      };

      rafId = requestAnimationFrame(step);
    };

    const maybeArm = () => {
      clearIdleTimer();
      const track = trackRef.current;
      if (!track || animating || touchActive || isAutoJourneyActive()) return;

      const { vh, bottom, currentY, downTarget, upTarget } = getMetrics(track);

      // Downward snap: user reached or passed the end of the Journey (bottom <= vh + 15)
      // and is in the transition gap into Section 03 (bottom > MIN_SNAP_DISTANCE).
      if (direction === 1 && bottom <= vh + 15 && bottom > MIN_SNAP_DISTANCE) {
        if (downTarget - currentY <= MIN_SNAP_DISTANCE) return;

        idleTimer = window.setTimeout(() => {
          idleTimer = null;
          const trk = trackRef.current;
          if (!trk || animating || touchActive || isAutoJourneyActive()) return;
          const m = getMetrics(trk);
          if (m.bottom > MIN_SNAP_DISTANCE && m.bottom <= m.vh + 15) {
            glideTo(m.downTarget, 1);
          }
        }, IDLE_DELAY_MS);
        return;
      }

      // Upward snap: user is in the transition gap scrolling up towards Journey,
      // well past How I Think's snap zone (bottom > vh * 0.4) so scrolling up
      // into How I Think never gets hijacked back to The Vision.
      if (direction === -1 && bottom > vh * 0.4 && bottom < vh - MIN_SNAP_DISTANCE) {
        if (currentY - upTarget <= MIN_SNAP_DISTANCE) return;

        idleTimer = window.setTimeout(() => {
          idleTimer = null;
          const trk = trackRef.current;
          if (!trk || animating || touchActive || isAutoJourneyActive()) return;
          const m = getMetrics(trk);
          if (m.bottom < m.vh - MIN_SNAP_DISTANCE && m.bottom > m.vh * 0.4) {
            glideTo(m.upTarget, -1);
          }
        }, IDLE_DELAY_MS);
      }
    };

    const onScroll = () => {
      const y = window.scrollY;
      if (animating) {
        lastY = y;
        return;
      }
      if (y !== lastY) {
        direction = y > lastY ? 1 : -1;
      }
      lastY = y;

      maybeArm();
    };

    const onWheel = (ev: WheelEvent) => {
      if (animating) {
        // Reverse wheel during glide immediately returns user control
        if ((snapDirection === 1 && ev.deltaY < 0) || (snapDirection === -1 && ev.deltaY > 0)) {
          cancelGlide();
          clearIdleTimer();
        }
      }
    };

    const onTouchStart = () => {
      touchActive = true;
      cancelGlide();
      clearIdleTimer();
    };

    const onTouchEnd = () => {
      touchActive = false;
      maybeArm();
    };

    const onKeyDown = (ev: KeyboardEvent) => {
      if (animating) {
        if (
          (snapDirection === 1 && (ev.key === 'ArrowUp' || ev.key === 'PageUp' || ev.key === 'Home')) ||
          (snapDirection === -1 && (ev.key === 'ArrowDown' || ev.key === 'PageDown' || ev.key === 'End'))
        ) {
          cancelGlide();
          clearIdleTimer();
        }
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
      cancelGlide();
      clearIdleTimer();
    };
  }, [trackRef]);
}

/** @format */

'use client';

import { RefObject, useEffect } from 'react';
import { blinkNow } from './blink';

/**
 * Keeps the hero character alive (v3, Reagan: "it should be live").
 *
 * - Looks toward the pointer (mouse), the finger (touch) or, on phones that
 *   allow it without a permission prompt, the way the phone is tilted. It
 *   writes two smoothed numbers, `--live-x` and `--live-y` (-1…1), on the
 *   target; character.css turns them into a small turn of the figure.
 * - Breathes: `.is-live` runs a slow CSS loop (character.css) while the hero
 *   is on screen.
 * - Tap or click on the head or chest: he blinks and gives a small start
 *   (`.is-poked`). Links, buttons and fields under the finger keep the tap.
 *
 * Light on phones: one rAF loop that runs only while the turn is easing and
 * stops once it settles; nothing runs while the hero is off screen or the tab
 * is hidden. prefers-reduced-motion turns all of it off (CSS too).
 *
 * The target box must be the character canvas's width with its top at the
 * canvas top (the hero wrapper on phones, the scroll avatar's art box on
 * desktop): the face is found from its width.
 */

/** Glasses centre on the 535-wide canvas (KIT.md landmarks). */
const FACE_X = 272 / 535;
const FACE_Y = 275 / 535;
/** Head and chest, as fractions of the canvas width, for tap hits. */
const HIT = { left: 0.15, right: 0.85, bottom: 1.2 };
const INTERACTIVE = 'a, button, input, textarea, select, label, summary, [role="button"], [contenteditable="true"]';
/** How long a finger's aim holds before he looks back. */
const TOUCH_HOLD_MS = 1400;
const POKE_MS = 650;

const clamp = (v: number) => Math.max(-1, Math.min(1, v));

interface DeviceOrientationCtor {
  requestPermission?: () => Promise<string>;
}

export function useLiveCharacter(
  target: RefObject<HTMLElement | null>,
  watch: RefObject<HTMLElement | null>,
  enabled = true,
) {
  useEffect(() => {
    const el = target.current;
    if (!enabled || !el) return;
    const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    let onScreen = true;
    let raf = 0;
    let last = 0;
    let holdUntil = 0;
    let releaseTimer = 0;
    let pokeTimer = 0;
    const cur = { x: 0, y: 0 };
    const goal = { x: 0, y: 0 };
    let tilt: { x: number; y: number } | null = null;
    let betaRest: number | null = null;
    let down: { x: number; y: number; t: number } | null = null;

    const active = () => onScreen && !document.hidden && !reducedMq.matches;

    const write = () => {
      el.style.setProperty('--live-x', cur.x.toFixed(3));
      el.style.setProperty('--live-y', cur.y.toFixed(3));
    };

    const aimFor = () => (performance.now() < holdUntil || !tilt ? goal : tilt);

    const tick = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      const aim = aimFor();
      const k = 1 - Math.exp(-dt * 5);
      cur.x += (aim.x - cur.x) * k;
      cur.y += (aim.y - cur.y) * k;
      write();
      if (Math.abs(aim.x - cur.x) > 0.002 || Math.abs(aim.y - cur.y) > 0.002) kick();
      else last = 0;
    };

    function kick() {
      if (!raf && active()) raf = requestAnimationFrame(tick);
    }

    const face = () => {
      const r = el.getBoundingClientRect();
      if (!r.width) return null;
      return { r, x: r.left + FACE_X * r.width, y: r.top + FACE_Y * r.width };
    };

    const aimAt = (cx: number, cy: number) => {
      const f = face();
      if (!f) return;
      goal.x = clamp((cx - f.x) / Math.max(240, window.innerWidth * 0.5));
      goal.y = clamp((cy - f.y) / Math.max(240, window.innerHeight * 0.6));
      kick();
    };

    const lookBack = () => {
      goal.x = 0;
      goal.y = 0;
      kick();
    };

    /* ---- mouse ---- */
    const onMouse = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !active()) return;
      aimAt(e.clientX, e.clientY);
    };

    /* ---- finger: touch events keep coming while the page scrolls ---- */
    const onTouch = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t || !active()) return;
      holdUntil = performance.now() + TOUCH_HOLD_MS;
      window.clearTimeout(releaseTimer);
      aimAt(t.clientX, t.clientY);
    };
    const onTouchEnd = () => {
      window.clearTimeout(releaseTimer);
      releaseTimer = window.setTimeout(() => {
        lookBack();
      }, TOUCH_HOLD_MS);
    };

    /* ---- phone tilt, only where no permission prompt is needed ---- */
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null || !active()) return;
      // The way the phone is held now is "straight ahead"; drift slowly
      // towards a new grip so he never stays stuck looking down.
      betaRest = betaRest == null ? e.beta : betaRest + (e.beta - betaRest) * 0.01;
      tilt = { x: clamp(e.gamma / 30), y: clamp((e.beta - betaRest) / 30) };
      kick();
    };
    const DOE = (window as unknown as { DeviceOrientationEvent?: DeviceOrientationCtor }).DeviceOrientationEvent;
    const useTilt = !fine && !!DOE && typeof DOE.requestPermission !== 'function';

    /* ---- tap / click on the head or chest ---- */
    const onDown = (e: PointerEvent) => {
      down = { x: e.clientX, y: e.clientY, t: performance.now() };
    };
    const onUp = (e: PointerEvent) => {
      const d = down;
      down = null;
      if (!d || !active() || e.button > 0) return;
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10 || performance.now() - d.t > 500) return;
      if ((e.target as Element | null)?.closest?.(INTERACTIVE)) return;
      const f = face();
      if (!f) return;
      const { r } = f;
      const inside =
        e.clientX >= r.left + HIT.left * r.width &&
        e.clientX <= r.left + HIT.right * r.width &&
        e.clientY >= r.top &&
        e.clientY <= r.top + HIT.bottom * r.width;
      if (!inside) return;
      blinkNow();
      el.classList.remove('is-poked');
      void el.offsetWidth; // restart the CSS animation
      el.classList.add('is-poked');
      window.clearTimeout(pokeTimer);
      pokeTimer = window.setTimeout(() => el.classList.remove('is-poked'), POKE_MS);
    };

    const sync = () => {
      const on = active();
      el.classList.toggle('is-live', on);
      if (!on) {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        last = 0;
        cur.x = cur.y = goal.x = goal.y = 0;
        tilt = null;
        write();
      }
    };

    const io =
      watch.current &&
      new IntersectionObserver(([entry]) => {
        onScreen = entry.isIntersecting;
        sync();
      });
    if (io && watch.current) io.observe(watch.current);

    sync();
    window.addEventListener('pointermove', onMouse, { passive: true });
    document.documentElement.addEventListener('mouseleave', lookBack);
    window.addEventListener('blur', lookBack);
    window.addEventListener('touchstart', onTouch, { passive: true });
    window.addEventListener('touchmove', onTouch, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    if (useTilt) window.addEventListener('deviceorientation', onTilt, { passive: true });
    document.addEventListener('visibilitychange', sync);
    reducedMq.addEventListener('change', sync);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.clearTimeout(releaseTimer);
      window.clearTimeout(pokeTimer);
      io?.disconnect();
      window.removeEventListener('pointermove', onMouse);
      document.documentElement.removeEventListener('mouseleave', lookBack);
      window.removeEventListener('blur', lookBack);
      window.removeEventListener('touchstart', onTouch);
      window.removeEventListener('touchmove', onTouch);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('deviceorientation', onTilt);
      document.removeEventListener('visibilitychange', sync);
      reducedMq.removeEventListener('change', sync);
      el.classList.remove('is-live', 'is-poked');
    };
  }, [target, watch, enabled]);
}

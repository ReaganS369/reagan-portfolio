/** @format */

'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { animate } from 'motion/react';

import type { MarqueeMessage } from '../../types';
import { StoryItem } from './StoryItem';

type StoryMessage = Exclude<MarqueeMessage, string>;
type Phase = 'hero' | 'spinning' | 'settled';

interface StoryTrackProps {
  messages: MarqueeMessage[];
  /** hero: looping · spinning: running down to the resting slot · settled: nav */
  phase: Phase;
  /** Called once the loop has landed on its resting slot. */
  onSettled: () => void;
}

/** Seconds for one full pass of the label set (desktop / phone + tablet). */
const LOOP_SECONDS = 60;
const LOOP_SECONDS_COMPACT = 20;
const COMPACT_QUERY = '(max-width: 1023px)';

/** Settle timing — same feel as the CSS loop's old run-down in useRibbonDock. */
const SETTLE_FULL_MS = 1150;
const SETTLE_MIN_MS = 280;
const SETTLE_EASE = [0.25, 0, 0.2, 1] as const;

/** Box count before the first measure (desktop: 100vw / 20.5vw, rounded up, + 1). */
const DEFAULT_COUNT = 6;

/**
 * The gray ribbon's labels as a recycling conveyor.
 *
 * Only enough boxes to cover the screen plus one are rendered — 6 on desktop,
 * 7 on phone/tablet where the slots are narrower. Position
 * is tracked in slots; whenever the leftmost box slides fully out, the window
 * advances by one — that box is dropped and a new one joins on the right with
 * the next label. So the row never runs out (no blank tail, no snap back to
 * the start), and text always arrives from the right.
 *
 * Every box is one nav slot wide, so docking is still a pure stop: the loop
 * runs on to the next point where BUILDS sits just right of the monogram and
 * the settled CSS takes over on the very same frame.
 */
export function StoryTrack({ messages, phase, onSettled }: StoryTrackProps) {
  const items = messages.filter(
    (m): m is StoryMessage => typeof m !== 'string',
  );
  const n = items.length;

  const trackRef = useRef<HTMLDivElement | null>(null);
  /** Distance travelled, in slots. Only ever increases. */
  const pos = useRef(0);
  const slotPx = useRef(0);
  const loopSeconds = useRef(LOOP_SECONDS);
  /** First rendered box's absolute index, as last committed to the DOM. */
  const committedStart = useRef(0);
  const phaseRef = useRef(phase);
  const onSettledRef = useRef(onSettled);

  const [start, setStart] = useState(0);
  const [count, setCount] = useState(DEFAULT_COUNT);
  const [autoShort, setAutoShort] = useState(false);

  useLayoutEffect(() => {
    phaseRef.current = phase;
    onSettledRef.current = onSettled;
  });

  /** Writes the sub-slot offset. Settled, the CSS owns the transform. */
  const paint = () => {
    const el = trackRef.current;
    if (!el) return;
    if (phaseRef.current === 'settled' || !slotPx.current) {
      el.style.transform = '';
      return;
    }
    const x = -(pos.current - committedStart.current) * slotPx.current;
    el.style.transform = `translate3d(${x}px, 0, 0)`;
  };

  // Re-anchor right after React swaps the boxes, so the shift of one slot in
  // the DOM and the matching jump in offset land on the same frame.
  useLayoutEffect(() => {
    committedStart.current = start;
    paint();
  });

  // Measure slot + ribbon width; recount boxes and pick the loop speed.
  // Layout effect so the auto-short check lands before the first paint.
  useLayoutEffect(() => {
    const el = trackRef.current;
    const ribbon = el?.parentElement;
    if (!el || !ribbon) return;
    const mq = window.matchMedia(COMPACT_QUERY);

    const measure = () => {
      const first = el.firstElementChild;
      if (!first) return;
      // Computed widths: unrounded, and unaffected by the ribbon's tilt.
      const slot = parseFloat(getComputedStyle(first).width);
      // Only the on-screen part matters: the ribbon is 110vw so its tilted
      // corners stay covered, but that extra 10vw hangs off the right edge.
      const visibleW = Math.min(
        parseFloat(getComputedStyle(ribbon).width),
        document.documentElement.clientWidth,
      );
      if (!slot || !visibleW) return;
      slotPx.current = slot;
      loopSeconds.current = mq.matches ? LOOP_SECONDS_COMPACT : LOOP_SECONDS;
      // Boxes that fit, rounded up, plus one for the box half-gone on the
      // left: 6 on desktop (20.5vw slots), 7 on phone/tablet (19vw slots).
      setCount(Math.max(n, Math.ceil(visibleW / slot) + 1));

      // Auto-switch to short labels when the widest long label leaves < 4px
      // horizontal padding on each side of its slot. Measures whichever label
      // is showing — the hero sentence over the hero, the docked word once the
      // bar is a nav — so a sentence too wide for the marquee doesn't leave
      // the docked bar stuck on short labels. A hidden label reads 0.
      const labels = el.querySelectorAll<HTMLElement>(
        '.story-item__label-hero, .story-item__label-docked',
      );
      let maxLabelW = 0;
      labels.forEach((h) => {
        if (h.offsetWidth > maxLabelW) maxLabelW = h.offsetWidth;
      });
      if (maxLabelW > 0) {
        setAutoShort(slot - maxLabelW < 8);
      }

      paint();
    };

    let cancelled = false;
    measure();
    document.fonts?.ready?.then(() => {
      if (!cancelled) measure();
    });
    const ro = new ResizeObserver(measure);
    ro.observe(ribbon);
    ro.observe(document.documentElement);
    mq.addEventListener('change', measure);

    return () => {
      cancelled = true;
      ro.disconnect();
      mq.removeEventListener('change', measure);
    };
    // `phase` re-runs the measure when the bar settles or undocks: the label
    // on show changes then, while nothing resizes.
  }, [n, phase]);

  // Hero: the conveyor.
  useEffect(() => {
    if (phase !== 'hero' || !n) return;
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      // Time-based like the old CSS loop, so a slow or throttled frame rate
      // never slows the ribbon. Capped only so a tab returning from the
      // background doesn't race through minutes of travel at once.
      // A frame's timestamp can predate the `last` taken when this effect
      // started, so never let a step run backwards.
      const dt = Math.min(Math.max(now - last, 0), 1000) / 1000;
      last = now;
      // Same rule the old CSS loop used (`.story-ribbon:hover` paused it), so
      // hover behaves identically on mouse and touch.
      const paused = trackRef.current?.parentElement?.matches(':hover');
      if (!paused) pos.current += (dt * n) / loopSeconds.current;
      if (!(pos.current >= 0)) pos.current = 0; // also catches NaN
      setStart(Math.floor(pos.current));
      paint();
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase, n]);

  // Spinning: run on to the next stop where BUILDS sits just right of the
  // monogram, never backwards, then hand over to the settled CSS.
  useEffect(() => {
    const el = trackRef.current;
    if (phase !== 'spinning' || !el || !n || !slotPx.current) return;

    const brand = el.parentElement?.querySelector('.story-ribbon__brand');
    const brandSlots = brand
      ? parseFloat(getComputedStyle(brand).width) / slotPx.current
      : 0;

    const k = Math.ceil((pos.current + brandSlots) / n + 1e-6);
    const target = k * n - brandSlots;
    const ms = Math.max(
      SETTLE_MIN_MS,
      ((target - pos.current) / n) * SETTLE_FULL_MS,
    );

    const controls = animate(pos.current, target, {
      duration: ms / 1000,
      ease: SETTLE_EASE,
      onUpdate: (v) => {
        pos.current = v;
        setStart(Math.floor(v));
        paint();
      },
      onComplete: () => {
        pos.current = target;
        // Settled CSS lays the track out from its first box at the monogram's
        // edge, so the window must start on BUILDS.
        setStart(k * n);
        onSettledRef.current();
      },
    });

    return () => controls.stop();
  }, [phase, n]);

  return (
    <div
      className={`story-track${autoShort ? ' story-track--auto-short' : ''}`}
      ref={trackRef}
    >
      {Array.from({ length: count }, (_, i) => {
        const index = start + i;
        // Wrap safely even if an index ever dips below zero.
        const slot = ((index % n) + n) % n;
        const message = items[slot];
        return (
          <StoryItem
            key={index}
            label={message.label}
            shortLabel={message.shortLabel}
            href={message.href}
            itemIndex={slot}
            // The first n boxes are always n distinct labels in order; the
            // rest are repeats there to fill the ribbon.
            decorative={i >= n}
          />
        );
      })}
    </div>
  );
}

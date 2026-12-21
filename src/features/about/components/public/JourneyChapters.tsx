/** @format */

'use client';

import { useEffect, useState, type CSSProperties, type KeyboardEvent, type RefObject } from 'react';
import { JOURNEY } from '../../constants';

/**
 * Direct chapter controls for The Journey (INTERACTIVE_RESEARCH.md › The
 * Journey, rank 1): a bottom tab bar, one tab per milestone year with a
 * sliding active indicator (bug list 2026-12-21, bug 7: no arrows, no "Next").
 *
 * Each chapter owns a slice of the pinned scroll track (AboutJourney maps
 * progress → activeIndex), so a jump scrolls to the middle of that slice. The
 * row is fixed over the pinned frame — it adds nothing to the 100vh height
 * budget — and only shows while the track is on screen. ←/→ move between
 * chapters while focus is in the bar. Only the real years appear: the
 * 2021 / 2023 gaps are intentional.
 */
export function JourneyChapters({
  trackRef,
  activeIndex,
}: {
  trackRef: RefObject<HTMLDivElement | null>;
  activeIndex: number;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, [trackRef]);

  const n = JOURNEY.length;

  const goTo = (i: number) => {
    const track = trackRef.current;
    if (!track) return;
    const index = Math.max(0, Math.min(n - 1, i));
    const top = track.getBoundingClientRect().top + window.scrollY;
    const runway = track.offsetHeight - window.innerHeight;
    // Same mapping as AboutJourney: progress 0.02 → 1 spreads the chapters.
    const p = 0.02 + ((index + 0.5) / n) * 0.98;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: top + p * runway, behavior: reduced ? 'auto' : 'smooth' });
  };

  const current = Math.max(0, activeIndex);

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      goTo(current + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      goTo(current - 1);
    }
  };

  return (
    <nav
      className={`journey-chapters${visible ? ' journey-chapters--visible' : ''}`}
      aria-label="Journey chapters"
      onKeyDown={onKeyDown}
      style={{ '--n': n, '--i': current } as CSSProperties}
    >
      <ol className="journey-chapters__list">
        {JOURNEY.map((m, i) => (
          <li key={m.id}>
            <button
              type="button"
              className="journey-chapters__tab"
              onClick={() => goTo(i)}
              aria-current={i === activeIndex ? 'step' : undefined}
              aria-label={`${m.year === 'FUTURE' ? 'Future' : m.year}: ${m.title}`}
            >
              <span aria-hidden="true">{m.year === 'FUTURE' ? 'Future' : m.year}</span>
            </button>
          </li>
        ))}
      </ol>
      <span
        className={`journey-chapters__indicator${activeIndex >= 0 ? ' journey-chapters__indicator--on' : ''}`}
        aria-hidden="true"
      />
    </nav>
  );
}

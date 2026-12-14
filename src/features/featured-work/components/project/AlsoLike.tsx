/** @format */

'use client';

import { useCallback, useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react';
import { usePrefersReducedMotion } from '@/src/hooks/usePrefersReducedMotion';
import type { ProjectItem } from '../../data/projectsData';
import { ALSO_LIKE_COUNT, pickAlsoLike } from '../../lib/alsoLike';
import { BlockHead } from './BlockHead';
import { ProjectMiniCard } from './ProjectShell';
import './also-like.css';

const ROTATE_MS = 5000;
/** A pointer that moves further than this is a drag, not a click. */
const DRAG_PX = 6;

/**
 * "You might also like": 5 rotating cards at the bottom of every project page
 * (Reagan, Dec 2026). The picks are random per visit, so they're made on the
 * client after mount; until then the row holds 5 empty slots of the same
 * size, so nothing jumps and server and client markup match.
 */
export function AlsoLike({ project, next }: { project: ProjectItem; next: ProjectItem }) {
  const [picks, setPicks] = useState<ProjectItem[] | null>(null);
  const [active, setActive] = useState(0);
  const reduced = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const activeRef = useRef(0);
  const targetRef = useRef<number | null>(null);
  const pausedRef = useRef({ hover: false, focus: false, touch: false, offscreen: true });
  const lastInteraction = useRef(0);
  const drag = useRef({ id: -1, x: 0, left: 0, moved: false });

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- random per visit, so picked after hydration
    setPicks(pickAlsoLike(project, next));
    activeRef.current = 0;
    setActive(0);
    trackRef.current?.scrollTo({ left: 0 });
  }, [project, next]);

  const setActiveIndex = useCallback((i: number) => {
    activeRef.current = i;
    setActive(i);
  }, []);

  /** Scroll so card i sits at the start (clamped at the row's end). */
  const goTo = useCallback(
    (i: number, smooth: boolean) => {
      const track = trackRef.current;
      const card = track?.children[i] as HTMLElement | undefined;
      if (!track || !card) return;
      const max = track.scrollWidth - track.clientWidth;
      const left = Math.min(Math.max(card.offsetLeft - parseFloat(getComputedStyle(track).paddingLeft), 0), max);
      targetRef.current = i;
      setActiveIndex(i);
      track.scrollTo({ left, behavior: smooth ? 'smooth' : 'auto' });
    },
    [setActiveIndex],
  );

  /* Keep the indicator in sync with the scroll position. */
  useEffect(() => {
    const track = trackRef.current;
    if (!track || !picks) return;
    let t = 0;
    const settle = () => {
      const cards = Array.from(track.children) as HTMLElement[];
      const pad = parseFloat(getComputedStyle(track).paddingLeft);
      const offset = (c: HTMLElement) => c.offsetLeft - pad;
      const max = track.scrollWidth - track.clientWidth;
      const atEnd = track.scrollLeft >= max - 2;
      const target = targetRef.current;
      targetRef.current = null;
      // A card asked for by a dot or the timer: keep it if the row landed there
      // (cards past the row's end all land at the end).
      if (target != null) {
        const want = Math.min(Math.max(offset(cards[target]), 0), max);
        if (Math.abs(track.scrollLeft - want) < 4) return setActiveIndex(target);
      }
      if (atEnd && max > 0) return setActiveIndex(cards.length - 1);
      let best = 0;
      cards.forEach((c, i) => {
        if (Math.abs(offset(c) - track.scrollLeft) < Math.abs(offset(cards[best]) - track.scrollLeft)) best = i;
      });
      setActiveIndex(best);
    };
    const onScroll = () => {
      window.clearTimeout(t);
      t = window.setTimeout(settle, 120);
    };
    track.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.clearTimeout(t);
      track.removeEventListener('scroll', onScroll);
    };
  }, [picks, setActiveIndex]);

  /* Pause off-screen. */
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      pausedRef.current.offscreen = !e.isIntersecting;
      if (e.isIntersecting) lastInteraction.current = performance.now();
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* Auto-advance one card every 5s, unless paused or reduced motion. */
  useEffect(() => {
    if (reduced || !picks) return;
    const id = window.setInterval(() => {
      const p = pausedRef.current;
      if (p.hover || p.focus || p.touch || p.offscreen || document.hidden) return;
      if (performance.now() - lastInteraction.current < ROTATE_MS) return;
      lastInteraction.current = performance.now();
      goTo((activeRef.current + 1) % picks.length, true);
    }, 500);
    return () => window.clearInterval(id);
  }, [reduced, picks, goTo]);

  const touched = useCallback(() => {
    lastInteraction.current = performance.now();
  }, []);

  /* Mouse drag scrolls the row; a drag never opens a card. Touch and pens
     scroll natively. */
  const onPointerDown = (e: PointerEvent<HTMLUListElement>) => {
    touched();
    if (e.pointerType !== 'mouse') {
      pausedRef.current.touch = true;
      return;
    }
    if (e.button !== 0 || !trackRef.current) return;
    drag.current = { id: e.pointerId, x: e.clientX, left: trackRef.current.scrollLeft, moved: false };
  };
  const onPointerMove = (e: PointerEvent<HTMLUListElement>) => {
    const d = drag.current;
    const track = trackRef.current;
    if (d.id !== e.pointerId || !track) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > DRAG_PX) {
      d.moved = true;
      track.setPointerCapture(e.pointerId);
      track.classList.add('is-dragging');
    }
    if (d.moved) track.scrollLeft = d.left - dx;
  };
  const endDrag = (e: PointerEvent<HTMLUListElement>) => {
    touched();
    if (e.pointerType !== 'mouse') pausedRef.current.touch = false;
    const d = drag.current;
    const track = trackRef.current;
    if (d.id !== e.pointerId || !track) return;
    d.id = -1;
    if (!d.moved) return;
    if (track.hasPointerCapture(e.pointerId)) track.releasePointerCapture(e.pointerId);
    track.classList.remove('is-dragging');
    // Snap to the nearest card once released.
    const cards = Array.from(track.children) as HTMLElement[];
    const pad = parseFloat(getComputedStyle(track).paddingLeft);
    let best = 0;
    cards.forEach((c, i) => {
      const off = (el: HTMLElement) => Math.abs(el.offsetLeft - pad - track.scrollLeft);
      if (off(c) < off(cards[best])) best = i;
    });
    goTo(best, !reduced);
  };
  const onClickCapture = (e: MouseEvent<HTMLUListElement>) => {
    if (drag.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      drag.current.moved = false;
    }
  };

  const count = picks?.length ?? ALSO_LIKE_COUNT;

  return (
    <section
      ref={sectionRef}
      className="pj-block pj-related pj-alsolike"
      aria-labelledby="pj-related-h"
      aria-roledescription="carousel"
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') pausedRef.current.hover = true;
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse') pausedRef.current.hover = false;
        touched();
      }}
      onFocus={(e) => {
        // Keyboard focus pauses; a mouse click on a dot doesn't leave it stuck.
        pausedRef.current.focus = (e.target as HTMLElement).matches(':focus-visible');
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          pausedRef.current.focus = false;
          touched();
        }
      }}
    >
      <BlockHead
        kicker="Keep exploring"
        title="You might also like"
        id="pj-related-h"
        aside={
          <div className="pj-alsolike__dots" role="group" aria-label="Choose a card">
            {Array.from({ length: count }, (_, i) => {
              const p = picks?.[i];
              return (
                <button
                  key={i}
                  type="button"
                  className={`pj-alsolike__dot${i === active ? ' is-active' : ''}`}
                  aria-label={`Card ${i + 1} of ${count}${p ? `: ${p.title}` : ''}`}
                  aria-current={i === active ? 'true' : undefined}
                  disabled={!picks}
                  onClick={() => {
                    touched();
                    goTo(i, !reduced);
                  }}
                >
                  <span aria-hidden="true" />
                </button>
              );
            })}
          </div>
        }
      />
      <ul
        ref={trackRef}
        className="pj-alsolike__track"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={onClickCapture}
        onDragStart={(e) => e.preventDefault()}
        onWheel={touched}
      >
        {picks
          ? picks.map((p, i) => (
              <li
                key={p.slug}
                className="pj-alsolike__item"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${picks.length}`}
              >
                <ProjectMiniCard project={p} />
              </li>
            ))
          : Array.from({ length: ALSO_LIKE_COUNT }, (_, i) => (
              <li key={i} className="pj-alsolike__item" aria-hidden="true">
                <span className="pj-alsolike__slot" />
              </li>
            ))}
      </ul>
    </section>
  );
}

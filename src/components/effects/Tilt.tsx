/** @format */

'use client';

import { useRef, type HTMLAttributes, type PointerEvent, type ReactNode, type Ref } from 'react';
import './tilt.css';

const MAX_DEG = 6;

function allowed() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches
  );
}

/**
 * Pointer handlers for a 3D tilt (≤ 6°) plus a cursor-follow light. Writes
 * --tilt-x / --tilt-y / --light-x / --light-y / --light-o on the element;
 * tilt.css turns them into transform and a radial highlight. Mouse only and
 * off under reduced motion; transform + opacity only.
 */
export function useTiltHandlers() {
  const raf = useRef(0);
  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse' || !allowed()) return;
    const el = e.currentTarget;
    const { clientX, clientY } = e;
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      const px = (clientX - r.left) / r.width;
      const py = (clientY - r.top) / r.height;
      el.style.setProperty('--tilt-x', `${((0.5 - py) * 2 * MAX_DEG).toFixed(2)}deg`);
      el.style.setProperty('--tilt-y', `${((px - 0.5) * 2 * MAX_DEG).toFixed(2)}deg`);
      el.style.setProperty('--light-x', `${(px * 100).toFixed(1)}%`);
      el.style.setProperty('--light-y', `${(py * 100).toFixed(1)}%`);
      el.style.setProperty('--light-o', '1');
    });
  };
  const onPointerLeave = (e: PointerEvent<HTMLElement>) => {
    cancelAnimationFrame(raf.current);
    const el = e.currentTarget;
    el.style.setProperty('--tilt-x', '0deg');
    el.style.setProperty('--tilt-y', '0deg');
    el.style.setProperty('--light-o', '0');
  };
  return { onPointerMove, onPointerLeave };
}

/** A block that tilts toward the cursor and catches its light. */
export function Tilt({
  children,
  className,
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { children: ReactNode; ref?: Ref<HTMLDivElement> }) {
  const handlers = useTiltHandlers();
  return (
    <div ref={ref} className={['tilt', className].filter(Boolean).join(' ')} {...handlers} {...rest}>
      {children}
    </div>
  );
}

/**
 * A pointer-follow spotlight over an area (the /builds intro, category
 * banners). Desktop only; nothing under reduced motion.
 */
export function Spotlight({ children, className, ...rest }: HTMLAttributes<HTMLDivElement> & { children: ReactNode }) {
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !allowed()) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--spot-x', `${e.clientX - r.left}px`);
    el.style.setProperty('--spot-y', `${e.clientY - r.top}px`);
    el.style.setProperty('--spot-o', '1');
  };
  return (
    <div
      className={['spotlight', className].filter(Boolean).join(' ')}
      onPointerMove={onPointerMove}
      onPointerLeave={(e) => e.currentTarget.style.setProperty('--spot-o', '0')}
      {...rest}
    >
      {children}
    </div>
  );
}

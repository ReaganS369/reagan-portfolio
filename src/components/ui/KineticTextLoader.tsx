/** @format */

'use client';

import React, { useLayoutEffect, useRef } from 'react';
import './kinetic-text-loader.css';

export interface KineticTextLoaderProps extends React.HTMLAttributes<HTMLDivElement> {
  text?: string;
  /** Fires at the end of every cycle, with the dot resting on the ı. `cycle`
   *  is the number of full cycles played since the loader first showed. */
  onCycleEnd?: (cycle: number) => void;
}

/** One loader cycle: the 1.8s loop (keep in step with the CSS). */
const CYCLE_MS = 1800;
/** Arc height of the dot's swing, in em of the type size (the v2 loader: ~1.48em). */
const ARC_EM = 1.48;
const SCALE = 4; // supersampling for the glyph scans below

interface Ink {
  top: number; // rows above the baseline, negative = above (canvas space / SCALE)
  bottom: number;
  left: number; // columns from the glyph origin
  right: number;
  /** Ink span a few rows under the top: the stem, for an "L". */
  stemLeft: number;
  stemRight: number;
}

/** Ink box of the first connected run of rows (the tittle, for an "i"). */
function scanGlyph(
  ctx: CanvasRenderingContext2D,
  char: string,
  size: number,
  font: string,
  firstRunOnly: boolean,
): Ink | null {
  const pad = Math.ceil(size * SCALE * 0.5);
  const w = Math.ceil(size * SCALE * 1.5) + pad * 2;
  const h = Math.ceil(size * SCALE * 1.8) + pad;
  const base = Math.ceil(size * SCALE * 1.2);
  const cvs = ctx.canvas;
  cvs.width = w;
  cvs.height = h;
  ctx.font = font;
  ctx.fillStyle = '#000';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(char, pad, base);
  const data = ctx.getImageData(0, 0, w, h).data;
  let top = -1;
  let bottom = -1;
  let left = w;
  let right = -1;
  const rows: Array<[number, number]> = [];
  for (let y = 0; y < h; y++) {
    let minX = -1;
    let maxX = -1;
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 127) {
        if (minX < 0) minX = x;
        maxX = x;
      }
    }
    rows[y] = [minX, maxX];
    if (minX >= 0) {
      if (top < 0) top = y;
      bottom = y;
      if (minX < left) left = minX;
      if (maxX > right) right = maxX;
    } else if (firstRunOnly && top >= 0) {
      break; // end of the first run of ink rows (the tittle)
    }
  }
  if (top < 0) return null;
  const stemRow = rows[Math.min(top + 3, bottom)];
  return {
    stemLeft: (stemRow[0] - pad) / SCALE,
    stemRight: (stemRow[1] + 1 - pad) / SCALE,
    top: (top - base) / SCALE,
    bottom: (bottom + 1 - base) / SCALE,
    left: (left - pad) / SCALE,
    right: (right + 1 - pad) / SCALE,
  };
}

/**
 * The swing is rotate(theta) about the midpoint of the ı -> L chord, theta
 * 180deg -> 0. Its vertical extent (highest point to the lower end) is
 * extent(0). Adding flat * sin(pi * u) down the path (u = 0..1) changes it;
 * return the flat that makes the extent equal target.
 */
function flatFor(dx: number, dy: number, target: number): number {
  const hx = dx / 2;
  const hy = dy / 2;
  const extent = (flat: number) => {
    let min = Infinity;
    for (let k = 0; k <= 200; k++) {
      const u = k / 200;
      const theta = Math.PI * (1 - u);
      const y = dy / 2 + hx * Math.sin(theta) + hy * Math.cos(theta) + flat * Math.sin(Math.PI * u);
      if (y < min) min = y;
    }
    return Math.max(0, dy) - min;
  };
  // extent() falls as flat (downward) grows: bisect.
  let lo = -400;
  let hi = 400;
  for (let k = 0; k < 40; k++) {
    const mid = (lo + hi) / 2;
    if (extent(mid) > target) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

export default function KineticTextLoader({
  className = '',
  text = 'Loading',
  onCycleEnd,
  ...props
}: KineticTextLoaderProps) {
  const letters = text.split('');
  const rootRef = useRef<HTMLDivElement>(null);
  const cycleEndRef = useRef(onCycleEnd);
  useLayoutEffect(() => {
    cycleEndRef.current = onCycleEnd;
  });

  // The moving dot is a plain round element the size of the font's tittle
  // (measured from the glyph). Its rest position (over the ı) and its landing
  // spot (on top of the L) are measured from the rendered letters, so they are
  // right at every font size. The CSS already holds the same numbers for the
  // three font-size steps, so this only fine-tunes after hydration.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const dot = root.querySelector<HTMLElement>('.ktl-dot');
    const textEl = root.querySelector<HTMLElement>('.ktl-text');
    const iEl = root.querySelector<HTMLElement>('.ktl-i');
    const lEl = root.querySelector<HTMLElement>('.ktl-l');
    const iProbe = iEl?.querySelector<HTMLElement>('.ktl-probe');
    const lProbe = lEl?.querySelector<HTMLElement>('.ktl-probe');
    if (!dot || !textEl || !iEl || !lEl || !iProbe || !lProbe) return;

    const ctx = document.createElement('canvas').getContext('2d', {
      willReadFrequently: true,
    });
    if (!ctx) return;

    const measure = () => {
      const cs = getComputedStyle(textEl);
      const size = parseFloat(cs.fontSize);
      const fontFor = (px: number) =>
        `${cs.fontStyle} ${cs.fontWeight} ${px}px ${cs.fontFamily}`;
      const font = fontFor(size * SCALE);

      const tittle = scanGlyph(ctx, 'i', size, font, true);
      const dotless = scanGlyph(ctx, 'ı', size, font, false);
      const ell = scanGlyph(ctx, 'L', size, font, false);
      if (!tittle || !dotless || !ell) return;

      // Baselines (the probes are zero-size inline-blocks sitting on it).
      const iBase = iEl.offsetTop + iProbe.offsetTop;
      const lBase = lEl.offsetTop + lProbe.offsetTop;

      // Rest: a tittle-sized round dot, centred over the ı, at the tittle's height.
      const dotW = tittle.right - tittle.left;
      const dotH = tittle.bottom - tittle.top;
      // Fractional left edges (offsetLeft is rounded to whole pixels); the
      // letters only scale vertically, so their left edge never moves.
      const rootLeft = root.getBoundingClientRect().left;
      const iLeft = iEl.getBoundingClientRect().left - rootLeft;
      const lLeft = lEl.getBoundingClientRect().left - rootLeft;
      const iCx = iLeft + (dotless.left + dotless.right) / 2;
      const left = iCx - dotW / 2;
      const top = iBase + tittle.top;
      dot.style.left = `${left}px`;
      dot.style.top = `${top}px`;
      dot.style.width = `${dotW}px`;
      dot.style.height = `${dotH}px`;

      // Landing: tittle bottom sits on the L's top at the deepest squash
      // (scaleY 0.16 about the L's transform origin, 100% 70% of its box).
      // The dot lands on the L's left stem (the tall stroke), centred on its width.
      const lCx = lLeft + (ell.stemLeft + ell.stemRight) / 2;
      const originY = lEl.offsetTop + lEl.offsetHeight * 0.7;
      const lTopRest = lBase + ell.top;
      const lTopSquashed = originY + (lTopRest - originY) * 0.16;
      const tittleBottomRest = top + dotH;
      dot.style.setProperty('--ktl-dx', `${lCx - (left + dotW / 2)}px`);
      dot.style.setProperty('--ktl-dy', `${lTopSquashed - tittleBottomRest}px`);
      // Arc height: ARC_EM of the type size, whatever the ı-to-L geometry. Find
      // the hump (added once per leg, sine-shaped) that makes the path's
      // vertical extent exactly that.
      const dxv = lCx - (left + dotW / 2);
      const dyv = lTopSquashed - tittleBottomRest;
      dot.style.setProperty('--ktl-flat', `${flatFor(dxv, dyv, ARC_EM * size)}px`);
      // The dot rides the ı's top while it dips: give the CSS the height of the
      // ı's own top (the stem, not the tittle: the dot is rigid, so it must move
      // exactly like the stem top does) in the ı box, and the box height. The
      // squash origin comes from --ktl-oy.
      const stemTopY = iBase + dotless.top;
      dot.style.setProperty('--ktl-ti', `${stemTopY - iEl.offsetTop}px`);
      dot.style.setProperty('--ktl-ih', `${iEl.offsetHeight}px`);
      dot.dataset.ready = 'true';
    };

    measure();
    // The cycle ends (the dot back on the ı) every time the swing animation loops.
    const onIteration = (e: AnimationEvent) => {
      if (e.animationName !== 'ktl-dotMove') return;
      const cycle = Math.round(e.elapsedTime / (CYCLE_MS / 1000));
      // Nothing is frozen or paused: the animation keeps looping straight
      // through the overlay's fade-out.
      cycleEndRef.current?.(cycle);
    };
    dot.addEventListener('animationiteration', onIteration);
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) measure();
    });
    const ro = new ResizeObserver(measure);
    ro.observe(textEl);
    window.addEventListener('resize', measure);
    return () => {
      cancelled = true;
      dot.removeEventListener('animationiteration', onIteration);
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [text]);

  return (
    <div ref={rootRef} className={`ktl-loading ${className}`} {...props}>
      {/* Moving dot: a plain round shape the size of the font's tittle */}
      <div className="ktl-dot" aria-hidden="true" />

      <p className="ktl-text" aria-label={text}>
        {letters.map((char, index) => {
          // Animate first L
          if (index === 0 && char.toUpperCase() === 'L') {
            return (
              <span key={index} className="ktl-letter ktl-l">
                {char}
                <span className="ktl-probe" />
              </span>
            );
          }

          // Animate i
          if (index === 4 && char.toLowerCase() === 'i') {
            return (
              <span key={index} className="ktl-letter ktl-i">
                {char === 'i' ? 'ı' : char}
                <span className="ktl-probe" />
              </span>
            );
          }

          return (
            <span key={index} className="ktl-letter">
              {char}
            </span>
          );
        })}
      </p>
    </div>
  );
}

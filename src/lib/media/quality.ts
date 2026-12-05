/** @format */

'use client';

import { useSyncExternalStore } from 'react';

/**
 * Connection-aware media quality, shared by every image and loop on the site.
 *
 * - lite     — Save-Data on, or effectiveType slow-2g / 2g: posters and
 *              composites only, `lite` encodes, no layer stacks, no 2×.
 * - standard — 3g: 1× images, normal loops.
 * - high     — everything else: 2× upgrade after idle on dense screens.
 *
 * The server and the first client render report `standard` (see
 * getServerSnapshot), so hydration never mismatches; the real tier arrives in
 * the next commit and only ever *upgrades or downgrades sources*, never the
 * reserved boxes, so it can't shift layout.
 */
export type MediaTier = 'lite' | 'standard' | 'high';

export interface MediaQuality {
  tier: MediaTier;
  /** Device pixel ratio, rounded to 0.25. */
  dpr: number;
  /** true when 2× art should be fetched (high tier and dpr ≥ 1.5). */
  hiDpi: boolean;
  /** false on the server and during hydration: optional media (blink layers,
      loops, footage) waits for the real tier before it requests anything. */
  known: boolean;
}

interface NetworkInformationLike {
  saveData?: boolean;
  effectiveType?: string;
  addEventListener?: (t: 'change', l: () => void) => void;
  removeEventListener?: (t: 'change', l: () => void) => void;
}

function connection(): NetworkInformationLike | undefined {
  if (typeof navigator === 'undefined') return undefined;
  return (navigator as Navigator & { connection?: NetworkInformationLike }).connection;
}

/** Test hook: ?quality=lite|standard|high pins the tier (QA screenshots). */
function forcedTier(): MediaTier | null {
  if (typeof location === 'undefined') return null;
  const q = new URLSearchParams(location.search).get('quality');
  return q === 'lite' || q === 'standard' || q === 'high' ? q : null;
}

export function detectTier(): MediaTier {
  const forced = forcedTier();
  if (forced) return forced;
  const c = connection();
  if (!c) return 'high';
  if (c.saveData) return 'lite';
  const t = c.effectiveType ?? '';
  if (t === 'slow-2g' || t === '2g') return 'lite';
  if (t === '3g') return 'standard';
  return 'high';
}

const SERVER: MediaQuality = { tier: 'standard', dpr: 1, hiDpi: false, known: false };
let cached: MediaQuality = SERVER;
let cachedKey = '';

function snapshot(): MediaQuality {
  const tier = detectTier();
  const dpr = Math.round((window.devicePixelRatio || 1) * 4) / 4;
  const key = `${tier}|${dpr}`;
  if (key !== cachedKey) {
    cachedKey = key;
    cached = { tier, dpr, hiDpi: tier === 'high' && dpr >= 1.5, known: true };
  }
  return cached;
}

function subscribe(onChange: () => void) {
  const c = connection();
  c?.addEventListener?.('change', onChange);
  // DPR changes when a window moves between screens or the page is zoomed.
  const mq = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
  mq.addEventListener?.('change', onChange);
  return () => {
    c?.removeEventListener?.('change', onChange);
    mq.removeEventListener?.('change', onChange);
  };
}

export function useMediaQuality(): MediaQuality {
  return useSyncExternalStore(subscribe, snapshot, () => SERVER);
}

/** Pick the loop source for a tier: high → full encode, standard → the
    small `lite` encode, lite → none (the poster stays). */
export function loopSourceFor(tier: MediaTier, asset: { src: string; lite?: string }): string | null {
  if (tier === 'lite') return null;
  if (tier === 'standard') return asset.lite ?? asset.src;
  return asset.src;
}

/** Run `fn` when the browser is idle (or after `timeout` ms). */
export function whenIdle(fn: () => void, timeout = 1500): () => void {
  if (typeof window === 'undefined') return () => {};
  const w = window as Window & {
    requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
    cancelIdleCallback?: (id: number) => void;
  };
  if (w.requestIdleCallback) {
    const id = w.requestIdleCallback(fn, { timeout });
    return () => w.cancelIdleCallback?.(id);
  }
  const id = window.setTimeout(fn, 200);
  return () => window.clearTimeout(id);
}

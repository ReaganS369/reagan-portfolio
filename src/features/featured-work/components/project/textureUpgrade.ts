/** @format */

import type * as THREE from 'three';

/**
 * Texture tiers for a model viewer (Dec 2026, first used by the heart).
 *
 * At load, one of three files is picked (chooseTier):
 *   2048  fast:   downlink ≥ FAST_MBPS (4g), no data saver;
 *   1024  medium: anything between;
 *   512   slow:   data saver, effectiveType 2g / slow-2g, or downlink < SLOW_MBPS.
 * Without the Network Information API (Safari, Firefox) the speed is measured
 * from the page's own downloads so far (Resource Timing); still unknown → 1024.
 * Device cap: deviceMemory ≤ 4, hardwareConcurrency ≤ 4 or a WebGL max
 * texture size under 4096 never go above 1024.
 *
 * Later (scheduleUpgrade): once the page has loaded and the visitor has stayed
 * DWELL_MS with the tab visible, a better connection (the 'change' event, or
 * the measured speed) swaps sharper maps into the textures already on the
 * model, in place: same texture objects, no camera reset, the animation keeps
 * playing, no flash. Never down.
 */

export type Tier = 512 | 1024 | 2048;
export interface TierMaps {
  baseColor: string;
  metallicRoughness: string;
  normal: string;
}
export interface ModelTiers {
  512: { model: string };
  1024: { model: string; maps: TierMaps };
  2048: { model: string; maps: TierMaps };
}

const FAST_MBPS = 5;
// Chrome's "Fast 3G" reports ~1.4 Mbps: medium, not slow.
const SLOW_MBPS = 1.2;
const DWELL_MS = 6000;
// The model proxy's mask (src/app/api/models/[slug]/route.ts).
const XOR_KEY = [0x52, 0x45, 0x41, 0x47, 0x41, 0x4e, 0x33, 0x44];

type Connection = EventTarget & { saveData?: boolean; effectiveType?: string; downlink?: number };
const connection = () => (navigator as Navigator & { connection?: Connection }).connection;

/** Scenes already upgraded, and to what: a remount (the large viewer) carries on from there. */
const SHOWN = new WeakMap<THREE.Object3D, Tier>();

let maxTexture: number | null = null;
function maxTextureSize(): number {
  if (maxTexture !== null) return maxTexture;
  try {
    const gl = document.createElement('canvas').getContext('webgl2') ?? document.createElement('canvas').getContext('webgl');
    maxTexture = gl ? (gl.getParameter(gl.MAX_TEXTURE_SIZE) as number) : 0;
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    maxTexture = 0;
  }
  return maxTexture;
}

/** The best tier this device should hold, whatever the network. */
export function deviceCap(): Tier {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const weak =
    (nav.deviceMemory !== undefined && nav.deviceMemory <= 4) ||
    (nav.hardwareConcurrency !== undefined && nav.hardwareConcurrency <= 4) ||
    maxTextureSize() < 4096;
  return weak ? 1024 : 2048;
}

const byMbps = (mbps: number): Tier => (mbps >= FAST_MBPS ? 2048 : mbps < SLOW_MBPS ? 512 : 1024);

/** Throughput of finished downloads (same origin, ≥ 40 KB), median, in Mbps. */
function measuredMbps(onlyPath?: string): number | null {
  const rates = (performance.getEntriesByType('resource') as PerformanceResourceTiming[])
    .filter((e) => (onlyPath ? new URL(e.name).pathname === onlyPath : true))
    .map((e) => ({ bytes: e.encodedBodySize || e.transferSize, ms: e.responseEnd - e.responseStart }))
    .filter((e) => e.bytes >= 40_000 && e.ms > 0)
    .map((e) => (e.bytes * 8) / (e.ms / 1000) / 1e6)
    .sort((a, b) => a - b);
  return rates.length ? rates[Math.floor(rates.length / 2)] : null;
}

/** What the network alone says, or null when it can't tell. */
function networkTier(modelPath?: string): Tier | null {
  const c = connection();
  if (c) {
    if (c.saveData) return 512;
    if (c.effectiveType === '2g' || c.effectiveType === 'slow-2g') return 512;
    if (typeof c.downlink === 'number' && c.downlink > 0) {
      const t = byMbps(c.downlink);
      // a fast downlink only counts on a 4g-class connection
      return t === 2048 && c.effectiveType && c.effectiveType !== '4g' ? 1024 : t;
    }
  }
  const mbps = measuredMbps(modelPath);
  return mbps === null ? null : byMbps(mbps);
}

/** The tier to load first. */
export function chooseTier(): Tier {
  const net = networkTier() ?? 1024;
  return Math.min(net, deviceCap()) as Tier;
}

async function fetchBitmap(url: string, signal: AbortSignal): Promise<ImageBitmap> {
  const res = await fetch(url, { signal, priority: 'low' } as RequestInit);
  if (!res.ok) throw new Error(`texture ${res.status}`);
  const buf = new Uint8Array(await res.arrayBuffer());
  for (let i = 0; i < buf.length; i++) buf[i] ^= XOR_KEY[i % XOR_KEY.length];
  // decoded off the main thread; same options as three's ImageBitmapLoader
  return createImageBitmap(new Blob([buf], { type: 'image/webp' }), {
    premultiplyAlpha: 'none',
    colorSpaceConversion: 'none',
  });
}

/** Puts the new images into the model's own textures (in place). */
function swap(
  materials: (THREE.Material | THREE.Material[])[],
  maps: { baseColor: ImageBitmap; metallicRoughness: ImageBitmap; normal: ImageBitmap },
) {
  const done = new Set<THREE.Texture>();
  const old: unknown[] = [];
  const put = (tex: THREE.Texture | null | undefined, img: ImageBitmap) => {
    if (!tex || done.has(tex)) return;
    done.add(tex);
    old.push(tex.image);
    tex.image = img;
    tex.needsUpdate = true;
  };
  for (const entry of materials) {
    for (const m of Array.isArray(entry) ? entry : [entry]) {
      const s = m as THREE.MeshStandardMaterial;
      put(s.map, maps.baseColor);
      put(s.roughnessMap, maps.metallicRoughness);
      put(s.metalnessMap, maps.metallicRoughness);
      put(s.normalMap, maps.normal);
    }
  }
  // the old images are no longer drawn after the next frame
  requestAnimationFrame(() =>
    requestAnimationFrame(() => old.forEach((img) => (img as { close?: () => void })?.close?.())),
  );
}

/**
 * Watches for a better connection and upgrades the model toward the device's
 * cap. `loaded` is the tier the model was loaded with; `materials` lists its
 * own materials (not a clay / wire stand-in); `onSwapped` lets the viewer draw
 * a frame. Returns a cancel function.
 */
export function scheduleUpgrade(
  root: THREE.Object3D,
  materials: () => (THREE.Material | THREE.Material[])[],
  tiers: ModelTiers,
  loaded: Tier,
  onSwapped: () => void,
): () => void {
  const cap = deviceCap();
  let current: Tier = SHOWN.get(root) ?? loaded;
  if (current >= cap || typeof createImageBitmap !== 'function') return () => {};
  const ctrl = new AbortController();
  const modelPath = new URL(tiers[loaded].model, location.href).pathname;
  let visibleMs = 0;
  let last = performance.now();
  let loadedPage = document.readyState === 'complete';
  let busy = false;
  let tick = 0;

  const upgradeTo = (target: 1024 | 2048) => {
    busy = true;
    const m = tiers[target].maps;
    Promise.all([fetchBitmap(m.baseColor, ctrl.signal), fetchBitmap(m.metallicRoughness, ctrl.signal), fetchBitmap(m.normal, ctrl.signal)]).then(
      ([baseColor, metallicRoughness, normal]) => {
        if (ctrl.signal.aborted) {
          [baseColor, metallicRoughness, normal].forEach((b) => b.close());
          return;
        }
        swap(materials(), { baseColor, metallicRoughness, normal });
        current = target;
        SHOWN.set(root, target);
        busy = false;
        onSwapped();
        if (current >= cap) stop();
      },
      // a failed upgrade keeps what is shown (and may try again on a later visit)
      () => {
        busy = false;
        stop();
      },
    );
  };

  const check = () => {
    if (busy || !loadedPage || visibleMs < DWELL_MS || current >= cap) return;
    const net = networkTier(modelPath);
    if (net === null) return;
    const target = Math.min(net, cap) as Tier;
    if (target > current) upgradeTo(target as 1024 | 2048);
  };

  const onTick = () => {
    const now = performance.now();
    if (document.visibilityState === 'visible') visibleMs += now - last;
    last = now;
    check();
  };
  const onLoad = () => {
    loadedPage = true;
    check();
  };
  const conn = connection();
  const stop = () => {
    window.clearInterval(tick);
    window.removeEventListener('load', onLoad);
    conn?.removeEventListener('change', check);
  };

  // armed after the model's first painted frame
  const raf = requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      last = performance.now();
      tick = window.setInterval(onTick, 500);
    }),
  );
  if (!loadedPage) window.addEventListener('load', onLoad, { once: true });
  // slow now, faster later: upgrade then
  conn?.addEventListener('change', check);

  return () => {
    cancelAnimationFrame(raf);
    stop();
    ctrl.abort();
  };
}

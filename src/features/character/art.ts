/** @format */

'use client';

import {
  CHAR_H,
  CHAR_W,
  layerUrl,
  layersFor,
  presetFiles,
  presetFor,
  type Look,
  type Resolution,
} from '@/src/config/character';

/**
 * Turning a look into pixels.
 *
 * - A look that matches a visible preset uses the kit's flattened file
 *   (one request, with a 27 × 90 placeholder).
 * - Any other look is stacked from the kit layers in z order (index.json) and
 *   flattened once into a canvas → blob URL. The hero then shows a single
 *   image, so the seam, the scroll transforms and the blink work exactly as
 *   for a preset, and decoded memory stays at one bitmap instead of eight.
 */
export interface LookArt {
  src: string;
  lqip: string | null;
}

const flatCache = new Map<string, Promise<string>>();

function lookKey(look: Look, res: Resolution) {
  return `${res}|${look.top}|${look.bottom}|${look.shoes}|${look.hair}|${look.mustache}|${look.beard}|${look.eyewear}`;
}

/** Synchronous art for a preset (no work needed). */
export function presetArt(presetId: string, res: Resolution): LookArt | null {
  return presetFiles(presetId, res);
}

/** The art for any look: immediate for presets, async for custom stacks. */
export function artFor(look: Look, res: Resolution, stacked = false): LookArt | Promise<LookArt> {
  // `stacked`: always build from the layers, never the preset file. The two
  // halves of the split use it so their heads are drawn from the same pixels
  // (a preset file and a layer stack differ slightly, which shows at the seam).
  const preset = stacked ? null : presetFor(look);
  if (preset) {
    const f = presetFiles(preset, res);
    if (f) return f;
  }
  return flatten(look, res).then((src) => ({ src, lqip: null }));
}

export function decodeImage(src: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.decoding = 'async';
  img.src = src;
  return img.decode().then(() => img);
}

function flatten(look: Look, res: Resolution): Promise<string> {
  const key = lookKey(look, res);
  const hit = flatCache.get(key);
  if (hit) return hit;
  const job = (async () => {
    const urls = layersFor(look)
      .map((id) => layerUrl(id, res))
      .filter((u): u is string => !!u);
    const imgs = await Promise.all(urls.map(decodeImage));
    const scale = res === '2x' ? 2 : 1;
    const canvas = document.createElement('canvas');
    canvas.width = CHAR_W * scale;
    canvas.height = CHAR_H * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('no 2d context');
    for (const img of imgs) ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', 0.92));
    if (!blob) throw new Error('flatten failed');
    return URL.createObjectURL(blob);
  })();
  flatCache.set(key, job);
  job.catch(() => flatCache.delete(key));
  return job;
}

/** Warm the layer files for a look (the picker calls this on open). */
export function preloadLayers(look: Look, res: Resolution) {
  for (const id of layersFor(look)) {
    const u = layerUrl(id, res);
    if (u) void decodeImage(u).catch(() => {});
  }
}

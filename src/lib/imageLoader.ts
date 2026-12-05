/** @format */

/**
 * next/image loader for v2 asset slots that ship responsive copies
 * (manifest-v2 `variants`: sm 640 / md 1280). Those slots are served straight
 * from the delivered files, so each gets a real srcset without a trip through
 * the optimiser. Any other src returns no loader and next/image uses its
 * built-in optimiser as usual. (A global `loaderFile` would switch the
 * optimiser endpoint off for every other image, so this is per image.)
 */
import type { ImageLoader } from 'next/image';
import { V2_VARIANTS } from '@/src/config/v2Assets';

export function variantLoaderFor(src: string): ImageLoader | undefined {
  if (!src.startsWith('/v2-assets/')) return undefined;
  const v = V2_VARIANTS[src.split('?')[0]];
  if (!v || (!v.sm && !v.md)) return undefined;
  return ({ src: full, width }) => {
    if (width <= 640 && v.sm) return v.sm;
    if (width <= 1280) return v.md ?? v.sm ?? full;
    return full;
  };
}

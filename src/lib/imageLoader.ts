/** @format */

/**
 * next/image loader for v2 asset slots that ship responsive copies
 * (manifest-v2 `variants`: sm 640 / md 1280). Those slots are served straight
 * from the delivered files, so each gets a real srcset without a trip through
 * the optimiser. Any other src returns no loader and next/image uses its
 * built-in optimiser as usual.
 *
 * Widths between the copies go through the optimiser, sourced from the md
 * copy (Lighthouse showed 1280px files landing in 750px slots otherwise). (A global `loaderFile` would switch the
 * optimiser endpoint off for every other image, so this is per image.)
 */
import type { ImageLoader } from 'next/image';
import { V2_VARIANTS } from '@/src/config/v2Assets';

export function variantLoaderFor(src: string): ImageLoader | undefined {
  if (!src.startsWith('/v2-assets/')) return undefined;
  const v = V2_VARIANTS[src.split('?')[0]];
  if (!v || (!v.sm && !v.md)) return undefined;
  const optimise = (src: string, width: number, quality?: number) =>
    `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=${quality || 75}`;
  return ({ src: full, width, quality }) => {
    // The delivered copies where they fit the requested width closely…
    if (width <= 640 && v.sm) return v.sm;
    if (width > 1080 && width <= 1280 && v.md) return v.md;
    // …and in between, the optimiser resizes from the 1280px copy (exact width,
    // AVIF/WebP) rather than sending 1280px to a 750px slot.
    return optimise(width <= 1280 && v.md ? v.md : full, width, quality);
  };
}

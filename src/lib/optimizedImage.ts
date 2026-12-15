/** @format */

/**
 * The image optimiser's URL for a remote image, for places that need a plain
 * <img> (refs, motion components). `w` must be one of next.config's device
 * sizes (default 640, 750, 828, 1080, 1200, 1920, 2048, 3840).
 */
export function optimizedSrc(src: string, w: 640 | 750 | 828 | 1080 | 1200 = 640, q = 75): string {
  if (!src || src.startsWith('/_next/') || src.startsWith('data:')) return src;
  return `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=${q}`;
}

/** Widths the optimiser serves for a plain <img> srcset (device sizes). */
const SRCSET_WIDTHS = [640, 828, 1080, 1200, 1920] as const;

/**
 * A srcset of optimiser copies (AVIF/WebP, resized) for a plain <img>, so a
 * phone never downloads the full PNG/JPG. Undefined for SVGs, data URLs and
 * paths already served by the optimiser: use the src as is for those.
 * Pair it with an honest `sizes` (docs/PERFORMANCE_RULES.md).
 */
export function optimizedSrcSet(src: string | null | undefined, q = 75): string | undefined {
  if (!src || src.startsWith('/_next/') || src.startsWith('data:') || /\.svg(\?|$)/i.test(src)) return undefined;
  return SRCSET_WIDTHS.map((w) => `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=${q} ${w}w`).join(', ');
}

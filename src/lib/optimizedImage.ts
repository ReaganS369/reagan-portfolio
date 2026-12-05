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

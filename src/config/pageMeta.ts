/** @format */

import type { Metadata } from 'next';
import { getV2AssetOriginal } from './v2Assets';
import { SEO_CONFIG } from './seo';

/** Fallback share card, generated (app/og/route.tsx). */
export const GENERATED_OG = '/og';

export function ogImage(slotId: string, fallback?: string) {
  const slot = getV2AssetOriginal(slotId);
  if (slot) return { url: slot.src, width: slot.w, height: slot.h, alt: slot.alt };
  return { url: fallback ?? GENERATED_OG, width: 1200, height: 630, alt: SEO_CONFIG.title };
}

/**
 * Metadata for one route: its own canonical (never the root's), title,
 * description and share card (`og-*` slot → generated card).
 */
export function pageMetadata({
  title,
  description,
  path,
  ogSlot = 'og-default',
  ogFallback,
  absoluteTitle,
}: {
  title: string;
  description: string;
  path: string;
  ogSlot?: string;
  ogFallback?: string;
  /** Use the title as-is instead of "title | Reagan Sagolsem". */
  absoluteTitle?: boolean;
}): Metadata {
  const image = ogImage(ogSlot, ogFallback);
  const shareTitle = absoluteTitle ? title : `${title} | ${SEO_CONFIG.author.name}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: shareTitle,
      description,
      url: path,
      siteName: `${SEO_CONFIG.author.name} Portfolio`,
      locale: 'en_US',
      type: 'website',
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title: shareTitle,
      description,
      images: [image.url],
    },
  };
}

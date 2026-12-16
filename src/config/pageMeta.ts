/** @format */

import type { Metadata } from 'next';
import { getV2AssetOriginal } from './v2Assets';
import { SEO_CONFIG } from './seo';

/** Limits from docs/SEO_RULES.md §1 (what Google shows before cutting off). */
export const TITLE_MAX = 60;
export const DESCRIPTION_MAX = 160;
const TITLE_SUFFIX = ` | ${SEO_CONFIG.author.name}`;

/**
 * The first candidate whose full tab title ("<candidate> | Reagan Sagolsem")
 * fits in TITLE_MAX. Give the richest wording first and shorter ones after;
 * the last candidate is used even if it's still too long.
 */
export function fitTitle(...candidates: (string | undefined | false)[]): string {
  const list = candidates.filter((c): c is string => !!c);
  return list.find((c) => c.length + TITLE_SUFFIX.length <= TITLE_MAX) ?? list[list.length - 1];
}

/**
 * A meta description of at most DESCRIPTION_MAX characters: whole sentences
 * while they fit, otherwise cut at a word with an ellipsis. Never mid-word.
 */
export function metaDescription(text: string, max = DESCRIPTION_MAX): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const sentences = clean.match(/[^.!?]+[.!?]+(\s|$)/g) ?? [];
  let out = '';
  for (const s of sentences) {
    if ((out + s).trim().length > max) break;
    out += s;
  }
  if (out.trim().length >= 70) return out.trim();
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,;:—–-]+$/, '')}…`;
}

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
  description = metaDescription(description);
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
      site: SEO_CONFIG.social.twitter,
      creator: SEO_CONFIG.social.twitter,
      title: shareTitle,
      description,
      images: [image.url],
    },
  };
}

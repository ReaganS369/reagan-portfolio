import type { MetadataRoute } from 'next';
import { SEO_CONFIG } from '@/src/config/seo';
import { ALL_PROJECTS } from '@/src/features/featured-work/data/projectsData';
import { WORK_CATEGORIES } from '@/src/features/featured-work/data/workCategories';
import { buildHref, categoryHref } from '@/src/features/featured-work/lib/buildRoutes';
import { ogImage } from '@/src/config/pageMeta';
import { absUrl } from '@/src/config/structuredData';

/** Bump a route's date when its content meaningfully changes. Stable dates
    (not `new Date()`) so crawlers don't see every deploy as a change. */
const V3_RELEASE = '2026-12-16';

/** One share image per URL for the image sitemap (absolute; the generated /og card is skipped). */
function images(slot: string, fallback?: string): string[] | undefined {
  const url = ogImage(slot, fallback).url;
  return url === '/og' ? undefined : [absUrl(url)];
}

/**
 * Every public, indexable URL (docs/SEO_RULES.md §4): home, the four top
 * pages, the four categories and every build. Redirects, dev-only pages and
 * API routes are never listed.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = SEO_CONFIG.baseUrl;
  const pages: MetadataRoute.Sitemap = [
    { url: base, lastModified: V3_RELEASE, changeFrequency: 'monthly', priority: 1, images: images('og-default') },
    { url: `${base}/builds`, lastModified: V3_RELEASE, changeFrequency: 'monthly', priority: 0.9, images: images('og-builds') },
    { url: `${base}/origin`, lastModified: V3_RELEASE, changeFrequency: 'yearly', priority: 0.8, images: images('og-origin') },
    { url: `${base}/stats`, lastModified: V3_RELEASE, changeFrequency: 'yearly', priority: 0.7, images: images('og-stats') },
    { url: `${base}/comms`, lastModified: V3_RELEASE, changeFrequency: 'yearly', priority: 0.7, images: images('og-comms') },
  ];
  const categories: MetadataRoute.Sitemap = WORK_CATEGORIES.map((c) => ({
    url: `${base}${categoryHref(c.slug)}`,
    lastModified: V3_RELEASE,
    changeFrequency: 'monthly',
    priority: 0.7,
    images: images(c.heroSlot),
  }));
  const projects: MetadataRoute.Sitemap = ALL_PROJECTS.map((p) => ({
    url: `${base}${buildHref(p)}`,
    lastModified: p.updated ?? V3_RELEASE,
    changeFrequency: 'monthly',
    priority: p.isSelectedWork ? 0.8 : 0.6,
    images: images(
      p.brand && !p.realMediaOnly ? p.brand.boardSlot : p.realMediaOnly ? 'none' : `proj-${p.slug}-cover`,
      p.thumbnail && p.thumbnail !== p.logo ? p.thumbnail : undefined,
    ),
  }));
  return [...pages, ...categories, ...projects];
}

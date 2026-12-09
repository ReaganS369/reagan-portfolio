import type { MetadataRoute } from 'next';
import { SEO_CONFIG } from '@/src/config/seo';
import { ALL_PROJECTS } from '@/src/features/featured-work/data/projectsData';
import { WORK_CATEGORIES } from '@/src/features/featured-work/data/workCategories';
import { buildHref, categoryHref } from '@/src/features/featured-work/lib/buildRoutes';

/** Bump a route's date when its content meaningfully changes. Stable dates
    (not `new Date()`) so crawlers don't see every deploy as a change. */
const V2_RELEASE = '2026-12-05';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = SEO_CONFIG.baseUrl;
  const pages: MetadataRoute.Sitemap = [
    { url: base, lastModified: V2_RELEASE, changeFrequency: 'monthly', priority: 1 },
    { url: `${base}/builds`, lastModified: V2_RELEASE, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${base}/origin`, lastModified: V2_RELEASE, changeFrequency: 'yearly', priority: 0.8 },
    { url: `${base}/stats`, lastModified: V2_RELEASE, changeFrequency: 'yearly', priority: 0.7 },
    { url: `${base}/comms`, lastModified: V2_RELEASE, changeFrequency: 'yearly', priority: 0.7 },
  ];
  const categories: MetadataRoute.Sitemap = WORK_CATEGORIES.map((c) => ({
    url: `${base}${categoryHref(c.slug)}`,
    lastModified: V2_RELEASE,
    changeFrequency: 'monthly',
    priority: 0.7,
  }));
  const projects: MetadataRoute.Sitemap = ALL_PROJECTS.map((p) => ({
    url: `${base}${buildHref(p)}`,
    lastModified: V2_RELEASE,
    changeFrequency: 'monthly',
    priority: p.isSelectedWork ? 0.8 : 0.6,
  }));
  return [...pages, ...categories, ...projects];
}

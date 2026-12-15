import type { MetadataRoute } from 'next';
import { SEO_CONFIG } from '@/src/config/seo';

/**
 * Crawl rules (docs/SEO_RULES.md §4). Everything public is allowed; API
 * routes, the generated share card and dev-only pages are not. A page that
 * must never be indexed ALSO sets `robots: { index: false }` in its metadata
 * (a disallow alone can still let a linked URL show up in results).
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/avatar-gallery'],
    },
    sitemap: `${SEO_CONFIG.baseUrl}/sitemap.xml`,
  };
}

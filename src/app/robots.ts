import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin/', '/test', '/test-split'],
    },
    sitemap: 'https://reagan.nngtw.com/sitemap.xml',
  };
}

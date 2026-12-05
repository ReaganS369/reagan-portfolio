import type { MetadataRoute } from 'next';
import { getV2AssetOriginal } from '@/src/config/v2Assets';
import { SEO_CONFIG } from '@/src/config/seo';

export default function manifest(): MetadataRoute.Manifest {
  const icon = getV2AssetOriginal('icon-512');
  const maskable = getV2AssetOriginal('icon-maskable-512');
  return {
    name: `${SEO_CONFIG.author.name} — Portfolio`,
    short_name: 'Reagan',
    description: SEO_CONFIG.description,
    start_url: '/',
    display: 'standalone',
    background_color: '#1d1010',
    theme_color: '#1d1010',
    icons: [
      ...(icon ? [{ src: icon.src, sizes: '512x512', type: 'image/png', purpose: 'any' as const }] : []),
      ...(maskable ? [{ src: maskable.src, sizes: '512x512', type: 'image/png', purpose: 'maskable' as const }] : []),
      { src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml' },
    ],
  };
}

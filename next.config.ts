import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  compress: true,
  reactStrictMode: true,
  // Development only: lets a cloudflared quick tunnel (phone testing) load the
  // dev server's scripts and live reload. Ignored by production builds.
  allowedDevOrigins: ['*.trycloudflare.com'],
  images: {
    formats: ['image/avif', 'image/webp'],
    // v2 asset slots are served as /v2-assets/<file>?v=<version> so a revised
    // asset (same filename, bumped version) busts the optimiser cache. Next 16
    // only optimises local images with a query string that is listed here
    // (max 25 patterns: plain paths + versions 1–24).
    localPatterns: [
      { pathname: '/**', search: '' },
      ...Array.from({ length: 24 }, (_, i) => ({ pathname: '/v2-assets/**', search: `?v=${i + 1}` })),
    ],
    minimumCacheTTL: 31536000,
    // Project screenshots/logos live in Supabase Storage (not in the repo),
    // so next/image must be allowed to optimise them from there.
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.supabase.co',
        pathname: '/storage/v1/object/public/nngtw-assets/**',
      },
    ],
    // Development only: on NAT64 / IPv6-only networks Supabase resolves to
    // 64:ff9b::… addresses, which Next 16 treats as private and refuses to
    // optimise ("url parameter is not allowed"). Production keeps the
    // default protection.
    // NEXT_IMAGE_ALLOW_LOCAL_IP=1 does the same for a local production build
    // (npm run build && npm start) on such a network; never set it in deploys.
    dangerouslyAllowLocalIP:
      process.env.NODE_ENV === 'development' || process.env.NEXT_IMAGE_ALLOW_LOCAL_IP === '1',
  },
  async headers() {
    return [
      {
        source: '/(.*).(woff|woff2|ttf|otf)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },
};

export default nextConfig;

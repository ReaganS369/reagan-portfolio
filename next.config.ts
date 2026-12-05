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
    dangerouslyAllowLocalIP: process.env.NODE_ENV === 'development',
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

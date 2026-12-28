import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === 'development';

/**
 * Content-Security-Policy. Next's bootstrap and the JSON-LD blocks are inline
 * scripts, hence 'unsafe-inline' for scripts (no nonce pipeline here); eval is
 * only allowed in development (React Refresh). blob: covers the GLB loader's
 * embedded textures and hls.js (MSE + worker).
 */
const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.supabase.co https://i.ytimg.com",
  "media-src 'self' blob: https://*.supabase.co",
  "font-src 'self' data:",
  `connect-src 'self' blob: https://*.supabase.co wss://*.supabase.co${isDev ? ' ws:' : ''}`,
  // 'self': the playable game demos run in a frame (GameDemo.tsx). The live
  // site was already covered by *.nngtw.com; this adds local and preview hosts.
  "frame-src 'self' https://www.youtube-nocookie.com https://*.nngtw.com",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join('; ');

const SECURITY_HEADERS = [
  { key: 'Content-Security-Policy', value: CSP },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=(), fullscreen=(self "https://www.youtube-nocookie.com")',
  },
];

/**
 * Houdong Kangjei's web demo (public/play/houdong-kangjei) only: a Unity build
 * compiles WebAssembly and runs its loader from blobs. No other page gets this.
 */
const HOUDONG_CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob:",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "media-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self' data: blob:",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
  "frame-ancestors 'self'",
].join('; ');

const HOUDONG = '/play/houdong-kangjei';
const IMMUTABLE = { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' };
const BROTLI = { key: 'Content-Encoding', value: 'br' };

const HOUDONG_HEADERS = [
  // After the site-wide rule: the last match wins per header key.
  {
    source: `${HOUDONG}/:path*`,
    headers: [
      { key: 'Content-Security-Policy', value: HOUDONG_CSP },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), fullscreen=(self), web-share=(self)' },
      { key: 'X-Robots-Tag', value: 'noindex' },
    ],
  },
  // Build files carry a fingerprint in their name; *.unityweb is Brotli.
  { source: `${HOUDONG}/Build/:file*`, headers: [IMMUTABLE] },
  { source: `${HOUDONG}/Build/:file.data.unityweb`, headers: [BROTLI, { key: 'Content-Type', value: 'application/octet-stream' }] },
  { source: `${HOUDONG}/Build/:file.wasm.unityweb`, headers: [BROTLI, { key: 'Content-Type', value: 'application/wasm' }] },
  { source: `${HOUDONG}/Build/:file.framework.js.unityweb`, headers: [BROTLI, { key: 'Content-Type', value: 'text/javascript' }] },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  compress: true,
  reactStrictMode: true,
  experimental: {
    // CSS ships inside the HTML as <style> instead of ~16 render-blocking
    // <link> requests (Lighthouse: ~1.5s of mobile FCP/LCP). Most visitors
    // are first-time (recruiters), who gain the most. See
    // docs/PERFORMANCE_RULES.md before turning it off.
    inlineCss: true,
  },
  // Development only: lets a cloudflared quick tunnel or LAN phone testing load
  // the dev server's scripts and live reload. Ignored by production builds.
  allowedDevOrigins: ['*.trycloudflare.com', '10.246.28.9', '10.232.106.9', '10.35.17.9', '192.168.10.173'],
  // The heart model proxy reads its GLB from a private folder next to the
  // route (src/lib/storage explains the local media mirror); make sure the
  // file ships in that route's server bundle.
  outputFileTracingIncludes: {
    '/api/models/*': ['./src/app/api/models/_files/**/*'],
  },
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
      // YouTube poster frames for the lite embed (when no cover slot exists)
      { protocol: 'https', hostname: 'i.ytimg.com', pathname: '/vi/**' },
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
      { source: '/:path*', headers: SECURITY_HEADERS },
      ...HOUDONG_HEADERS,
      // Local media mirror (public/media, see src/lib/storage). A file there
      // is never replaced under the same name (a new version gets a new name,
      // like intro-hls-v2), so browsers and CDNs may keep it for a year.
      // (Hashed /_next/static files already get this from Next itself.)
      {
        source: '/media/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      // v2 asset slots are requested as /v2-assets/<file>?v=<version>, but
      // some files are still being refined under the same name, so they get a
      // day plus a week of background refresh, not "immutable". Production
      // only: in development every reload must see a freshly regenerated file.
      ...(isDev
        ? []
        : [
            {
              source: '/v2-assets/:path*',
              headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }],
            },
          ]),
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

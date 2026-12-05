import { ImageResponse } from 'next/og';
import { SEO_CONFIG } from '@/src/config/seo';
import { ROLE_LINE } from '@/src/config/site';

/**
 * Generated share card — the fallback when an `og-*` asset slot hasn't been
 * delivered (see src/config/pageMeta.ts). Brand colours, role line, domain.
 */
export const dynamic = 'force-static';

export function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          background: '#1d1010',
          backgroundImage: 'radial-gradient(ellipse at 80% 10%, rgba(245,138,31,0.28), transparent 60%)',
          color: '#f2efe7',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          justifyContent: 'flex-end',
          padding: 80,
        }}
      >
        <div style={{ fontSize: 28, color: '#f58a1f', letterSpacing: 6, marginBottom: 20 }}>PORTFOLIO</div>
        <div style={{ fontSize: 96, fontWeight: 900, textTransform: 'uppercase', lineHeight: 1 }}>
          {SEO_CONFIG.author.name}
        </div>
        <div style={{ fontSize: 40, color: 'rgba(242,239,231,0.78)', marginTop: 24 }}>{ROLE_LINE}</div>
        <div style={{ fontSize: 28, color: 'rgba(242,239,231,0.55)', marginTop: 40 }}>
          {SEO_CONFIG.baseUrl.replace('https://', '')}
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}

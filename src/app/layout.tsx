/** @format */

import type { Metadata } from 'next';
import {
  posterama2001,
  chillax,
  cabinetGrotesk,
  posteramaTextBold,
  posteramaTextRegular,
  posterama2001Regular,
  posterama2001UltraBlack,
} from '@/src/fonts';
import { GlobalLoadingProvider } from '@/src/components/ui/loading/GlobalLoadingProvider';
import { SiteNav } from '@/src/components/site/SiteNav';
import { SiteChrome } from '@/src/components/site/SiteChrome';
import { CustomScrollTrack } from '@/src/components/ui/CustomScrollTrack';
import { RibbonsCursor } from '@/src/components/effects/RibbonsCursor';
import { FilmGrain } from '@/src/components/effects/FilmGrain';
import { ButtonRipple } from '@/src/components/ui/ButtonRipple';
import './globals.css';

import { MotionProvider } from '@/src/components/site/MotionProvider';
import { SEO_CONFIG, PERSON_SCHEMA, ORGANIZATION_SCHEMA, WEBSITE_SCHEMA } from '@/src/config/seo';
import { ogImage } from '@/src/config/pageMeta';
import { getV2Asset, getV2AssetOriginal } from '@/src/config/v2Assets';
import { INTRO_START_SCRIPT } from '@/src/components/ui/loading/introStream';

const icon512 = getV2AssetOriginal('icon-512');
const appleIcon = getV2AssetOriginal('apple-touch-icon');
const shareCard = ogImage('og-default');
const paper = getV2Asset('tex-paper');



export const metadata: Metadata = {
  metadataBase: new URL(SEO_CONFIG.baseUrl),
  title: {
    default: SEO_CONFIG.title,
    template: `%s | ${SEO_CONFIG.author.name}`,
  },
  description: SEO_CONFIG.description,
  keywords: SEO_CONFIG.keywords,
  authors: [SEO_CONFIG.author],
  creator: SEO_CONFIG.author.name,
  publisher: 'NNGTW Studio',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  // Each route sets its own canonical (src/config/pageMeta.ts); none here,
  // or every page would canonicalise to the homepage.
  openGraph: {
    title: SEO_CONFIG.title,
    description: SEO_CONFIG.description,
    url: '/',
    siteName: `${SEO_CONFIG.author.name} Portfolio`,
    locale: 'en_US',
    type: 'website',
    images: [shareCard],
  },
  twitter: {
    card: 'summary_large_image',
    title: SEO_CONFIG.title,
    description: SEO_CONFIG.description,
    site: SEO_CONFIG.social.twitter,
    creator: SEO_CONFIG.social.twitter,
    images: [shareCard.url],
  },
  icons: {
    icon: [
      ...(icon512 ? [{ url: icon512.src, type: 'image/png', sizes: '512x512' }] : []),
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    apple: appleIcon ? [{ url: appleIcon.src, sizes: '180x180' }] : [{ url: '/favicon.svg' }],
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    PERSON_SCHEMA,
    ORGANIZATION_SCHEMA,
    WEBSITE_SCHEMA,
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={[
        posterama2001.variable,
        chillax.variable,
        cabinetGrotesk.variable,
        posteramaTextBold.variable,
        posteramaTextRegular.variable,
        posterama2001Regular.variable,
        posterama2001UltraBlack.variable,
      ].join(' ')}
    >
      <head>
        {/* Homepage intro: picks the stream's start level and fetches its
            first chunk at low priority while the loader runs (a no-op on
            other routes and when the intro is skipped). See introStream.ts. */}
        <script dangerouslySetInnerHTML={{ __html: INTRO_START_SCRIPT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        />
      </head>
      <body
        suppressHydrationWarning
        // The paper tile behind the paper-cut character scenes (tokens.css)
        style={paper ? ({ '--tex-paper': `url(${paper.src})` } as React.CSSProperties) : undefined}
      >
        <MotionProvider>
        <GlobalLoadingProvider>
          {/* SiteChrome drops these on bare routes (none today, see SiteChrome.tsx). */}
          <SiteChrome>
            <SiteNav />
            <CustomScrollTrack />
          </SiteChrome>
          {children}
          <SiteChrome>
            <RibbonsCursor />
            <FilmGrain />
            <ButtonRipple />
          </SiteChrome>
        </GlobalLoadingProvider>
        </MotionProvider>
      </body>
    </html>
  );
}

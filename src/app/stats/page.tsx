/** @format */

import type { Metadata } from 'next';
import { ogImage, pageMetadata } from '@/src/config/pageMeta';
import { JsonLd } from '@/src/components/seo/JsonLd';
import { breadcrumbList, webPage } from '@/src/config/structuredData';
import { PERSON_SCHEMA } from '@/src/config/seo';
import { Suspense } from 'react';
import { BodyExplorer } from '@/src/features/body-explorer/components/BodyExplorer';
import { HomeFooter } from '@/src/components/home/HomeFooter';

const TITLE = "Stats — what I'm made of";
const DESCRIPTION =
  "Explore the body: an interactive 3D paper-cut map of Reagan Sagolsem's skills in 3D, games and code, from the brain to the hands.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: '/stats',
  ogSlot: 'og-stats',
});

const crumbs = [{ name: 'Stats', path: '/stats' }];
const jsonLd = [
  webPage({
    path: '/stats',
    name: TITLE,
    description: DESCRIPTION,
    image: ogImage('og-stats').url,
    crumbs,
    extra: { about: { '@id': PERSON_SCHEMA['@id'] } },
  }),
  breadcrumbList(crumbs),
];

export default function StatsPage() {
  return (
    <>
      {/* The body explorer (and the classic brain explorer behind its switch)
          read the address with useSearchParams, which needs a Suspense
          boundary for the page to prerender. */}
      <JsonLd nodes={jsonLd} />
      <main id="main">
        <Suspense fallback={<section className="bx" aria-busy="true" />}>
          <BodyExplorer />
        </Suspense>
      </main>
      <HomeFooter />
    </>
  );
}

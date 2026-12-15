/** @format */

import type { Metadata } from 'next';
import { pageMetadata } from '@/src/config/pageMeta';
import { Suspense } from 'react';
import { BodyExplorer } from '@/src/features/body-explorer/components/BodyExplorer';
import { HomeFooter } from '@/src/components/home/HomeFooter';

export const metadata: Metadata = pageMetadata({
  title: "Stats — what I'm made of",
  description: "Explore the body: an interactive 3D paper-cut map of Reagan Sagolsem's skills, from the brain to the hands.",
  path: '/stats',
  ogSlot: 'og-stats',
});

export default function StatsPage() {
  return (
    <>
      {/* The body explorer (and the classic brain explorer behind its switch)
          read the address with useSearchParams, which needs a Suspense
          boundary for the page to prerender. */}
      <main id="main">
        <Suspense fallback={<section className="bx" aria-busy="true" />}>
          <BodyExplorer />
        </Suspense>
      </main>
      <HomeFooter />
    </>
  );
}

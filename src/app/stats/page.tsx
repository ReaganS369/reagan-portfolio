/** @format */

import type { Metadata } from 'next';
import { pageMetadata } from '@/src/config/pageMeta';
import { Suspense } from 'react';
import { SkillsLab } from '@/src/features/skills-lab/components/SkillsLab';
import { HomeFooter } from '@/src/components/home/HomeFooter';

export const metadata: Metadata = pageMetadata({
  title: "Stats — what I'm made of",
  description: "Explore the mind: an interactive map of Reagan Sagolsem's skills across art, engineering and design.",
  path: '/stats',
  ogSlot: 'og-stats',
});

export default function StatsPage() {
  return (
    <>
      {/* SkillsLab reads ?node= with useSearchParams, which needs a Suspense
          boundary for the page to prerender. */}
      <main id="main">
        <Suspense fallback={<section className="sl" aria-busy="true" />}>
          <SkillsLab />
        </Suspense>
      </main>
      <HomeFooter />
    </>
  );
}

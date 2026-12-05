/** @format */

'use client';

import { Suspense } from 'react';
import { SkillsLab } from '@/src/features/skills-lab/components/SkillsLab';
import { HomeFooter } from '@/src/components/home/HomeFooter';

export default function StatsPage() {
  return (
    <>
      {/* SkillsLab reads ?node= with useSearchParams, which needs a Suspense
          boundary for the page to prerender. */}
      <Suspense fallback={<section className="sl" aria-busy="true" />}>
        <SkillsLab />
      </Suspense>
      <HomeFooter />
    </>
  );
}

/** @format */

'use client';

import { PageIntro } from '@/src/components/site/PageIntro';
import {
  BuildsJumpNav,
  BuildsShowcase,
} from '@/src/features/featured-work/components/public/BuildsShowcase';
import { HomeFooter } from '@/src/components/home/HomeFooter';

export default function BuildsPage() {
  return (
    <>
      {/* `bp-page` scopes this page's tokens and its PageIntro alignment */}
      <div className="bp-page">
        <div className="bp-top">
          <PageIntro
            eyebrow="What I Build"
            title="Selected Work"
            description="Products, games and production pipelines I've designed and built — three in focus, then the full catalog."
          />
          <BuildsJumpNav />
        </div>
        <BuildsShowcase />
      </div>
      <HomeFooter />
    </>
  );
}

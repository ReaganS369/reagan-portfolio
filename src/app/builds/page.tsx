/** @format */

import type { Metadata } from 'next';
import { pageMetadata } from '@/src/config/pageMeta';
import { PageIntro } from '@/src/components/site/PageIntro';
import {
  BuildsJumpNav,
  BuildsShowcase,
} from '@/src/features/featured-work/components/public/BuildsShowcase';
import { HomeFooter } from '@/src/components/home/HomeFooter';
import { Spotlight } from '@/src/components/effects/Tilt';

export const metadata: Metadata = pageMetadata({
  title: 'Builds — games, apps, 3D and identity work',
  description: 'Games, products and 3D pipelines Reagan Sagolsem designed and built — three in focus, then the full catalog.',
  path: '/builds',
  ogSlot: 'og-builds',
});

export default function BuildsPage() {
  return (
    <>
      {/* `bp-page` scopes this page's tokens and its PageIntro alignment */}
      <main id="main" className="bp-page">
        <Spotlight className="bp-top">
          <PageIntro
            eyebrow="What I Build"
            title="Selected Work"
            description="Games, products and 3D pipelines I designed and built — three in focus, then the full catalog."
          />
          <BuildsJumpNav />
        </Spotlight>
        <BuildsShowcase />
      </main>
      <HomeFooter />
    </>
  );
}

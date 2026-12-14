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
  description: 'Games, products, 3D and pipelines Reagan Sagolsem designed and built. Browse by role: 3D, games, web and apps, design, QA and pipelines.',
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
            description="Games, products, 3D and pipelines I designed and built. Four in focus, then every build by role."
          />
          <BuildsJumpNav />
        </Spotlight>
        <BuildsShowcase />
      </main>
      <HomeFooter />
    </>
  );
}

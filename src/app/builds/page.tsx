/** @format */

import type { Metadata } from 'next';
import { ogImage, pageMetadata } from '@/src/config/pageMeta';
import { JsonLd } from '@/src/components/seo/JsonLd';
import { absUrl, breadcrumbList, itemList, webPage } from '@/src/config/structuredData';
import { WORK_CATEGORIES } from '@/src/features/featured-work/data/workCategories';
import { ALL_PROJECTS } from '@/src/features/featured-work/data/projectsData';
import { buildHref, categoryHref } from '@/src/features/featured-work/lib/buildRoutes';
import { PageIntro } from '@/src/components/site/PageIntro';
import {
  BuildsJumpNav,
  BuildsShowcase,
} from '@/src/features/featured-work/components/public/BuildsShowcase';
import { HomeFooter } from '@/src/components/home/HomeFooter';
import { Spotlight } from '@/src/components/effects/Tilt';

const TITLE = 'Builds — games, apps, 3D and identity work';
const DESCRIPTION =
  'Games, products, 3D and pipelines Reagan Sagolsem designed and built. Browse by role: 3D, games, web and apps, design, QA and pipelines.';

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: '/builds',
  ogSlot: 'og-builds',
});

const crumbs = [{ name: 'Builds', path: '/builds' }];
const jsonLd = [
  webPage({
    type: 'CollectionPage',
    path: '/builds',
    name: TITLE,
    description: DESCRIPTION,
    image: ogImage('og-builds').url,
    crumbs,
    extra: {
      hasPart: WORK_CATEGORIES.map((c) => ({ '@type': 'CollectionPage', name: c.label, url: absUrl(categoryHref(c.slug)) })),
    },
  }),
  itemList('/builds', ALL_PROJECTS.map((p) => ({ name: p.title, path: buildHref(p) }))),
  breadcrumbList(crumbs),
];

export default function BuildsPage() {
  return (
    <>
      {/* `bp-page` scopes this page's tokens and its PageIntro alignment */}
      <JsonLd nodes={jsonLd} />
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

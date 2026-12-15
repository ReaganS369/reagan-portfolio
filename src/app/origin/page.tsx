/** @format */

import type { Metadata } from 'next';
import { ogImage, pageMetadata } from '@/src/config/pageMeta';
import { JsonLd } from '@/src/components/seo/JsonLd';
import { breadcrumbList, webPage } from '@/src/config/structuredData';
import { PERSON_SCHEMA } from '@/src/config/seo';
import { AboutHero } from '@/src/features/about/components/public/AboutHero';
import { AboutStory } from '@/src/features/about/components/public/AboutStory';
import { AboutBento } from '@/src/features/about/components/public/AboutBento';
import { AboutQuote } from '@/src/features/about/components/public/AboutQuote';
import { OriginTimeline } from '@/src/features/about/components/public/OriginTimeline';
import { CompanyExperienceTimeline } from '@/src/features/about/components/public/CompanyExperienceTimeline';
import { AboutBeyond } from '@/src/features/about/components/public/AboutBeyond';
import { AboutFocus } from '@/src/features/about/components/public/AboutFocus';
import { AboutClosing } from '@/src/features/about/components/public/AboutClosing';
import { HomeFooter } from '@/src/components/home/HomeFooter';

const TITLE = 'Origin — where it all began';
const DESCRIPTION =
  "Reagan Sagolsem's story: a 3D generalist and game developer from Manipur, India — the journey, the studios and what he's building now.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: '/origin',
  ogSlot: 'og-origin',
});

// The about page is Reagan's profile page: its main entity is the Person.
const crumbs = [{ name: 'Origin', path: '/origin' }];
const jsonLd = [
  webPage({
    type: 'ProfilePage',
    path: '/origin',
    name: TITLE,
    description: DESCRIPTION,
    image: ogImage('og-origin').url,
    crumbs,
    extra: { mainEntity: { '@id': PERSON_SCHEMA['@id'] }, about: { '@id': PERSON_SCHEMA['@id'] } },
  }),
  breadcrumbList(crumbs),
];

export default function OriginPage() {
  return (
    <>
      {/* `op-page` scopes this page's tokens, content width and section rhythm */}
      <JsonLd nodes={jsonLd} />
      <main id="main" className="op-page">
        <AboutHero />
        <AboutStory />
        <AboutBento />
        <OriginTimeline />
        <CompanyExperienceTimeline />
        <AboutQuote />
        <AboutBeyond />
        <AboutFocus />
        <AboutClosing />
      </main>
      <HomeFooter />
    </>
  );
}

/** @format */

import type { Metadata } from 'next';
import { HomePage } from '@/src/components/home/HomePage';
import { IntroHlsPreload } from '@/src/components/ui/loading/IntroHlsPreload';
import { pageMetadata } from '@/src/config/pageMeta';
import { SEO_CONFIG, PERSON_SCHEMA } from '@/src/config/seo';
import { JsonLd } from '@/src/components/seo/JsonLd';
import { webPage } from '@/src/config/structuredData';

export const metadata: Metadata = pageMetadata({
  title: SEO_CONFIG.title,
  description: SEO_CONFIG.description,
  path: '/',
  ogSlot: 'og-default',
  absoluteTitle: true,
});

// The homepage is about Reagan: its WebPage's main entity is the Person.
const jsonLd = [
  webPage({
    path: '/',
    name: SEO_CONFIG.title,
    description: SEO_CONFIG.description,
    extra: { mainEntity: { '@id': PERSON_SCHEMA['@id'] }, about: { '@id': PERSON_SCHEMA['@id'] } },
  }),
];

export default function Page() {
  return (
    <>
      <JsonLd nodes={jsonLd} />
      <IntroHlsPreload />
      <HomePage />
    </>
  );
}

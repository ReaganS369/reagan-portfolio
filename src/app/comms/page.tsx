/** @format */

import type { Metadata } from 'next';
import { ogImage, pageMetadata } from '@/src/config/pageMeta';
import { JsonLd } from '@/src/components/seo/JsonLd';
import { breadcrumbList, webPage } from '@/src/config/structuredData';
import { PERSON_SCHEMA } from '@/src/config/seo';
import { ContactPage } from '@/src/features/contact/components/public/ContactPage';
import { HomeFooter } from '@/src/components/home/HomeFooter';

const TITLE = 'Comms — hire me or say hello';
const DESCRIPTION =
  'Contact Reagan Sagolsem, 3D generalist and game developer, about games, real-time 3D, XR or product work. Replies within two days.';

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: '/comms',
  ogSlot: 'og-comms',
});

const crumbs = [{ name: 'Comms', path: '/comms' }];
const jsonLd = [
  webPage({
    type: 'ContactPage',
    path: '/comms',
    name: TITLE,
    description: DESCRIPTION,
    image: ogImage('og-comms').url,
    crumbs,
    extra: { about: { '@id': PERSON_SCHEMA['@id'] } },
  }),
  breadcrumbList(crumbs),
];

export default function CommsPage() {
  return (
    <>
      <JsonLd nodes={jsonLd} />
      <main id="main">
        <ContactPage />
      </main>
      <HomeFooter />
    </>
  );
}

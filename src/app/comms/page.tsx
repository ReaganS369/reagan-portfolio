/** @format */

import type { Metadata } from 'next';
import { pageMetadata } from '@/src/config/pageMeta';
import { ContactPage } from '@/src/features/contact/components/public/ContactPage';
import { HomeFooter } from '@/src/components/home/HomeFooter';

export const metadata: Metadata = pageMetadata({
  title: "Comms — let's build something worth remembering",
  description: 'Get in touch with Reagan Sagolsem about games, real-time 3D, XR or product work. Replies within two days.',
  path: '/comms',
  ogSlot: 'og-comms',
});

export default function CommsPage() {
  return (
    <>
      <main id="main">
        <ContactPage />
      </main>
      <HomeFooter />
    </>
  );
}

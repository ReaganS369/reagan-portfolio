/** @format */

import type { Metadata } from 'next';
import { HomePage } from '@/src/components/home/HomePage';
import { IntroHlsPreload } from '@/src/components/ui/loading/IntroHlsPreload';
import { pageMetadata } from '@/src/config/pageMeta';
import { SEO_CONFIG } from '@/src/config/seo';

export const metadata: Metadata = pageMetadata({
  title: SEO_CONFIG.title,
  description: SEO_CONFIG.description,
  path: '/',
  ogSlot: 'og-default',
  absoluteTitle: true,
});

export default function Page() {
  return (
    <>
      <IntroHlsPreload />
      <HomePage />
    </>
  );
}

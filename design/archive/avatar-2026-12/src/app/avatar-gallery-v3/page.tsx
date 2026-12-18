/** @format */

/**
 * /avatar-gallery — dev-only viewer for the 8 v3 outfits (Formal / Casual,
 * eyes open or closed). Production renders a 404 (notFound), and the page is
 * not in the sitemap or the nav. The old gallery, mixer and overlay test are
 * archived in design/archive/avatar-2026-12/src.
 */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { OutfitViewer } from '@/design/archive/avatar-2026-12/src/features/avatar-gallery/OutfitViewer';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Avatar gallery (dev)',
  robots: { index: false, follow: false },
};

export default function AvatarGalleryPage() {
  if (process.env.NODE_ENV === 'production') notFound();

  return (
    <main id="main">
      <OutfitViewer />
    </main>
  );
}

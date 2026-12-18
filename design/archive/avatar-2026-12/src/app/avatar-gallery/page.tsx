/** @format */

/**
 * /avatar-gallery — dev-only review of every avatar variant (gallery) and a
 * read-only mixer for the current kit layers. Production renders a 404: the
 * page calls notFound(), the image route refuses, and the page is not in the
 * sitemap or the nav.
 */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import kit from '@/public/v2-assets/character/kit/index.json';
import { SIGNATURE_SPLIT } from '@/src/config/character';
import {
  BASE_FIT,
  buildGallery,
  buildMixer,
  FINAL_SELECTION,
  MIXER_GROUPS,
} from '@/design/archive/avatar-2026-12/src/features/avatar-gallery/manifest';
import { AvatarGallery } from '@/design/archive/avatar-2026-12/src/features/avatar-gallery/AvatarGallery';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Avatar gallery (dev)',
  robots: { index: false, follow: false },
};

export default function AvatarGalleryPage() {
  if (process.env.NODE_ENV === 'production') notFound();

  const { groups, refs } = buildGallery();
  const presetIds = (kit as { presets: { id: string }[] }).presets.map((p) => p.id);
  const mixer = buildMixer(presetIds);
  const labels = Object.fromEntries(
    (kit as { layers: { id: string; label: string }[] }).layers.map((l) => [l.id, l.label]),
  );
  const { casual, formal } = SIGNATURE_SPLIT;

  return (
    <main id="main">
      <AvatarGallery
        groups={groups}
        refs={refs}
        finalSelection={FINAL_SELECTION.map((f) => ({ ...f }))}
        baseFit={Object.fromEntries(Object.entries(BASE_FIT).map(([id, fit]) => [id, { ...fit }]))}
        mixerGroups={MIXER_GROUPS.map((g) => ({ ...g }))}
        mixerLayers={mixer.layers}
        blink={mixer.blink}
        labels={labels}
        defaults={{
          base: 'base-v7-hero',
          shoes: casual.shoes,
          bottom: casual.bottom,
          top: casual.top,
          topB: formal.top,
          hair: casual.hair,
          mustache: casual.mustache,
          beard: casual.beard,
          eyewear: casual.eyewear,
        }}
      />
    </main>
  );
}

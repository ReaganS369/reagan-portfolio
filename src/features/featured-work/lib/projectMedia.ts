/** @format */

import { getEnhancedShots, getMockups, getV2Asset } from '@/src/config/v2Assets';
import type { ProjectItem } from '../data/projectsData';

export interface MediaItem {
  src: string;
  alt: string;
  w: number;
  h: number;
  label?: string;
  anchor?: string;
}

const RATIO: Record<NonNullable<ProjectItem['aspectRatio']>, [number, number]> = {
  '16/9': [1600, 900],
  '9/16': [900, 1600],
  '16/10': [1600, 1000],
  '1/1': [1200, 1200],
};

/** Mock slots use a short project key. */
const MOCK_KEY: Record<string, string> = {
  sanaease: 'sanaease',
  aeimate: 'aeimate',
  'arithmetic-destination': 'arithmetic',
};

function fileLabel(src: string) {
  const name = decodeURIComponent(src.split('/').pop() ?? '').replace(/\.[a-z0-9]+(\?.*)?$/i, '');
  return name.replace(/[_-]+/g, ' ').trim();
}

/**
 * The project's screenshots in source order. Each one is swapped for its
 * enhanced `enh-<slug>-NN` slot when that has been delivered (same frame,
 * cleaned up). Anchors are stable per position: "gallery-1", "gallery-2", …
 */
export function getGallery(project: ProjectItem): MediaItem[] {
  const shots = project.previewImages ?? [];
  const enh = getEnhancedShots(project.slug);
  const [w, h] = RATIO[project.aspectRatio ?? '16/9'];
  return shots.map((src, i) => {
    const label = fileLabel(src);
    const e = enh[i];
    return {
      src: e?.src ?? src,
      alt: e?.alt || project.previewAlts?.[i] || `${label} — ${project.title}`,
      w: e?.w ?? w,
      h: e?.h ?? h,
      label,
      anchor: `gallery-${i + 1}`,
    };
  });
}

/** Device-frame compositions (mock-<key>-NN). */
export function getDeviceMockups(project: ProjectItem): MediaItem[] {
  const key = MOCK_KEY[project.slug];
  if (!key) return [];
  return getMockups(key).map((m, i) => ({ ...m, anchor: `mockup-${i + 1}` }));
}

/** A generated `proj-<slug>-<kind>` slot, unless the build is realMediaOnly
    (see ProjectItem.realMediaOnly — AI images never a build's main visual). */
export function projectSlot(project: ProjectItem, kind: 'cover' | 'cover-clean' | 'card') {
  return project.realMediaOnly ? null : getV2Asset(`proj-${project.slug}-${kind}`);
}

/** Hero image: text-free cover → cover slot → thumbnail → none (the caller
    draws a typographic cover). The detail page's H1 is the title, so the
    `-cover-clean` slot (no baked title) leads; titled covers stay for cards
    and OG images. */
export function getCover(project: ProjectItem): MediaItem | null {
  const slot = project.brand && !project.realMediaOnly
    ? getV2Asset(project.brand.boardSlot)
    : (projectSlot(project, 'cover-clean') ?? projectSlot(project, 'cover'));
  if (slot) return { src: slot.src, alt: slot.alt || `${project.title} cover`, w: slot.w, h: slot.h };
  if (project.thumbnail && project.thumbnail !== project.logo)
    return { src: project.thumbnail, alt: thumbnailAlt(project) ?? `${project.title} cover`, w: 1600, h: 900 };
  return null;
}

/** The thumbnail's own alt, when it is one of the preview images that has one. */
function thumbnailAlt(project: ProjectItem): string | undefined {
  const i = project.previewImages?.indexOf(project.thumbnail ?? '') ?? -1;
  return i >= 0 ? project.previewAlts?.[i] : undefined;
}

/** Listing card image: card slot → cover slot → thumbnail → none. */
export function getCardImage(project: ProjectItem): MediaItem | null {
  const slot =
    projectSlot(project, 'card') ??
    (project.brand && !project.realMediaOnly ? getV2Asset(project.brand.boardSlot) : null);
  if (slot) return { src: slot.src, alt: slot.alt || project.title, w: slot.w, h: slot.h };
  if (project.thumbnail) return { src: project.thumbnail, alt: project.title, w: 1200, h: 900 };
  return null;
}

/** The project's live web address (its "Website" / "Live …" / "Visit …"
    link), if it has one. Drives the app hero's live embed. */
export function getLiveLink(project: ProjectItem): string | undefined {
  return project.links.find((l) => !l.download && /live|website|visit/i.test(l.label) && /^https?:/.test(l.href))?.href;
}

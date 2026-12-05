/** @format */

import { HEART_MODEL_THUMB_URL, projectAssetUrl } from '@/src/lib/storage';

import { ALL_PROJECTS, type Discipline, type ProjectItem } from './projectsData';

/**
 * The four disciplines shown on the home page bento ("Four crafts, one
 * pipeline."). Each card links to /builds/category/<slug>, which lists the
 * projects whose `discipline` matches.
 */

export type WorkCategorySlug =
  | 'game-development'
  | 'technical-3d-art'
  | 'xr-app-development'
  | 'graphic-design';

/** One frame in a card's rotating image strip / a gallery tile. */
export type WorkMedia = {
  src: string;
  /** Shown as a caption, e.g. the project name. */
  label: string;
  /** Project the image belongs to — gallery tiles link to it. */
  slug?: string;
  /** Logos/icons sit centred with padding instead of filling the frame. */
  fit?: 'cover' | 'contain';
};

export type WorkCategory = {
  slug: WorkCategorySlug;
  discipline: Discipline;
  /** v2 asset slots: category banner, its optional loop, and the bento cover. */
  heroSlot: string;
  loopSlot: string;
  bentoSlot: string;
  bentoLoopSlot?: string;
  label: string;
  title: string;
  description: string;
  /** Default thumbnail(s) shown on the home page card (static, no rotation). */
  cardMedia: WorkMedia[];
  /** Screenshots revealed and rotated only after hovering the card for > 2s. */
  hoverScreenshots?: WorkMedia[];
  /** Extra gallery shown on the category page (e.g. icons, game assets). */
  gallery?: { heading: string; items: WorkMedia[] }[];
};

export const WORK_CATEGORIES: WorkCategory[] = [
  {
    slug: 'game-development',
    discipline: 'game',
    heroSlot: 'cat-games-hero',
    loopSlot: 'loop-cat-games',
    bentoSlot: 'bento-game-cover',
    label: 'Game Development',
    title: 'Worlds you can play',
    description:
      'Gameplay systems, multiplayer and AI in Unreal Engine 5 and Unity — from first prototype to playable build.',
    cardMedia: [
      { src: projectAssetUrl('KS/ks_thumbnail.png'), label: 'KingSummon', slug: 'kingsummon' },
      { src: projectAssetUrl('AD/ad_thumbnail.png'), label: 'Arithmetic Destination', slug: 'arithmetic-destination' },
    ],
    hoverScreenshots: [
      { src: projectAssetUrl('KS/King Attack.png'), label: 'KingSummon', slug: 'kingsummon' },
      { src: projectAssetUrl('AD/HUD.png'), label: 'Arithmetic Destination', slug: 'arithmetic-destination' },
      { src: projectAssetUrl('KS/Explore.png'), label: 'KingSummon', slug: 'kingsummon' },
      { src: projectAssetUrl('AD/Menu.png'), label: 'Arithmetic Destination', slug: 'arithmetic-destination' },
      { src: projectAssetUrl('KS/Reach Castle.png'), label: 'KingSummon', slug: 'kingsummon' },
      { src: projectAssetUrl('AD/Win.png'), label: 'Arithmetic Destination', slug: 'arithmetic-destination' },
      { src: projectAssetUrl('KS/In Zone.png'), label: 'KingSummon', slug: 'kingsummon' },
      { src: projectAssetUrl('KS/HUD Offline Multiplayer.png'), label: 'KingSummon', slug: 'kingsummon' },
      { src: projectAssetUrl('KS/King Defend.png'), label: 'KingSummon', slug: 'kingsummon' },
      { src: projectAssetUrl('KS/Menu.png'), label: 'KingSummon', slug: 'kingsummon' },
      { src: projectAssetUrl('KS/Win.png'), label: 'KingSummon', slug: 'kingsummon' },
      { src: projectAssetUrl('AD/Death.png'), label: 'Arithmetic Destination', slug: 'arithmetic-destination' },
      { src: projectAssetUrl('AD/Death 2.png'), label: 'Arithmetic Destination', slug: 'arithmetic-destination' },
    ],
  },
  {
    slug: 'technical-3d-art',
    discipline: '3d',
    heroSlot: 'cat-3d-hero',
    loopSlot: 'loop-cat-3d',
    bentoSlot: 'bento-3d-cover',
    bentoLoopSlot: 'bento-3d-loop',
    label: '3D Design',
    title: 'Assets that hold up in real time',
    description:
      'Production 3D, procedural systems, shaders and rigs in Blender and SolidWorks — 200+ models delivered for studios.',
    cardMedia: [
      { src: HEART_MODEL_THUMB_URL, label: 'Human Heart', slug: 'human-heart' },
      { src: projectAssetUrl('sr_thumbnail.jpg'), label: '3D Showreel', slug: '3d-showreel' },
    ],
  },
  {
    slug: 'xr-app-development',
    discipline: 'app',
    heroSlot: 'cat-apps-hero',
    loopSlot: 'loop-cat-apps',
    bentoSlot: 'bento-xr-cover',
    label: 'XR & App Development',
    title: 'Products people actually open',
    description:
      'Web, mobile and AI products — SanaEase, AeiMate, Richingness — built with React Native, Next.js and TypeScript.',
    cardMedia: [
      { src: projectAssetUrl('SE/se_thumbnail.png'), label: 'SanaEase', slug: 'sanaease' },
      { src: projectAssetUrl('AM/aeimate_logo.png'), label: 'AeiMate', slug: 'aeimate', fit: 'contain' },
    ],
    hoverScreenshots: [
      { src: projectAssetUrl('SE/Find Shops with Location.jpeg'), label: 'SanaEase', slug: 'sanaease' },
      { src: projectAssetUrl('AM/Plan Table.png'), label: 'AeiMate', slug: 'aeimate' },
      { src: projectAssetUrl('SE/Find Shops.jpeg'), label: 'SanaEase', slug: 'sanaease' },
      { src: projectAssetUrl('AM/AI Chat.png'), label: 'AeiMate', slug: 'aeimate' },
      { src: projectAssetUrl('SE/Find shop with Scanner 1.jpeg'), label: 'SanaEase', slug: 'sanaease' },
      { src: projectAssetUrl('AM/Behind How Chat Works.png'), label: 'AeiMate', slug: 'aeimate' },
      { src: projectAssetUrl('SE/Complete the order to gain trust.jpeg'), label: 'SanaEase', slug: 'sanaease' },
      { src: projectAssetUrl('AM/Behind 49 Specialist with Each specific models.png'), label: 'AeiMate', slug: 'aeimate' },
    ],
  },
  {
    slug: 'graphic-design',
    discipline: 'graphic',
    heroSlot: 'cat-graphic-hero',
    loopSlot: 'loop-cat-graphic',
    bentoSlot: 'bento-graphic-cover',
    label: 'Graphic Design',
    title: 'Identity, interface, motion',
    description:
      'Logos, UI systems and motion graphics, designed with the same rigour as the code behind them.',
    cardMedia: [
      { src: projectAssetUrl('KS/ks_logo.png'), label: 'KingSummon — Icon', slug: 'kingsummon', fit: 'contain' },
      { src: projectAssetUrl('AM/aeimate_logo.png'), label: 'AeiMate — Icon', slug: 'aeimate', fit: 'contain' },
    ],
    hoverScreenshots: [
      { src: projectAssetUrl('AD/Menu.png'), label: 'Arithmetic Destination — Game UI', slug: 'arithmetic-destination' },
      { src: projectAssetUrl('KS/Menu.png'), label: 'KingSummon — Menu', slug: 'kingsummon' },
      { src: projectAssetUrl('AD/HUD.png'), label: 'Arithmetic Destination — HUD', slug: 'arithmetic-destination' },
      { src: projectAssetUrl('KS/HUD Offline Multiplayer.png'), label: 'KingSummon — HUD', slug: 'kingsummon' },
    ],
    gallery: [
      {
        heading: 'Icons & Identity',
        items: [
          { src: projectAssetUrl('KS/ks_logo.png'), label: 'KingSummon', slug: 'kingsummon', fit: 'contain' },
          { src: projectAssetUrl('AD/ad_logo.png'), label: 'Arithmetic Destination', slug: 'arithmetic-destination', fit: 'contain' },
          { src: projectAssetUrl('AM/aeimate_logo.png'), label: 'AeiMate', slug: 'aeimate', fit: 'contain' },
          { src: projectAssetUrl('SE/se_logo.png'), label: 'SanaEase', slug: 'sanaease', fit: 'contain' },
        ],
      },
      {
        heading: 'Game Assets & UI',
        items: [
          { src: projectAssetUrl('AD/Menu.png'), label: 'Arithmetic Destination — Menu', slug: 'arithmetic-destination' },
          { src: projectAssetUrl('AD/HUD.png'), label: 'Arithmetic Destination — HUD', slug: 'arithmetic-destination' },
          { src: projectAssetUrl('KS/Menu.png'), label: 'KingSummon — Menu', slug: 'kingsummon' },
          { src: projectAssetUrl('KS/HUD Offline Multiplayer.png'), label: 'KingSummon — HUD', slug: 'kingsummon' },
        ],
      },
    ],
  },
];

export function getWorkCategory(slug: string): WorkCategory | undefined {
  return WORK_CATEGORIES.find((c) => c.slug === slug);
}

export function getProjectsForCategory(category: WorkCategory): ProjectItem[] {
  return ALL_PROJECTS.filter((p) => p.discipline === category.discipline);
}

export function getCategoryForDiscipline(discipline: Discipline): WorkCategory {
  return WORK_CATEGORIES.find((c) => c.discipline === discipline)!;
}

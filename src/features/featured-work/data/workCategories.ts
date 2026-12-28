/** @format */

import { HEART_MODEL_THUMB_URL, projectAssetUrl } from '@/src/lib/storage';

import { ALL_PROJECTS, type Discipline, type ProjectItem } from './projectsData';
import { byRank } from '../lib/roles';

/**
 * The four disciplines shown on the home page bento ("Four crafts, one
 * pipeline."). Each card links to /builds/<slug>, which lists the
 * projects whose `discipline` matches.
 */

export type WorkCategorySlug =
  | 'game-development'
  | '3d-design'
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
      // KingSummon: the studio key art Reagan chose as its cover (2026-12-22).
      // The old ks_thumbnail / ad_thumbnail covers stay unused.
      { src: '/builds/kingsummon/key-art-16x9.webp', label: 'KingSummon', slug: 'kingsummon' },
      { src: '/builds/houdong-kangjei/key-art-16x9.webp', label: 'Houdong Kangjei', slug: 'houdong-kangjei' },
      { src: projectAssetUrl('AD/HUD.png'), label: 'Arithmetic Destination', slug: 'arithmetic-destination' },
    ],
    hoverScreenshots: [
      { src: '/builds/houdong-kangjei/match-midfield.webp', label: 'Houdong Kangjei', slug: 'houdong-kangjei' },
      { src: projectAssetUrl('KS/Explore.png'), label: 'KingSummon', slug: 'kingsummon' },
      { src: '/builds/houdong-kangjei/match-shooting-area.webp', label: 'Houdong Kangjei', slug: 'houdong-kangjei' },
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
    slug: '3d-design',
    discipline: '3d',
    heroSlot: 'cat-3d-hero',
    loopSlot: 'loop-cat-3d',
    bentoSlot: 'bento-3d-cover',
    bentoLoopSlot: 'bento-3d-loop',
    label: '3D Design',
    title: 'Assets that hold up in real time',
    description:
      'Production 3D, city-scale model pipelines and automated renders in Blender — including 200+ models for an EdTech studio.',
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
      'Web and AI products and QA tooling — SanaEase, Richingness, AeiMate — built with Next.js, React and TypeScript.',
    cardMedia: [
      { src: projectAssetUrl('SE/se_thumbnail.png'), label: 'SanaEase', slug: 'sanaease' },
      // Real app screen, not the rendered gold logo.
      { src: projectAssetUrl('AM/Plan Table.png'), label: 'AeiMate', slug: 'aeimate' },
    ],
    hoverScreenshots: [
      { src: projectAssetUrl('SE/Find Shops with Location.jpeg'), label: 'SanaEase', slug: 'sanaease' },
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
      'Logos, palettes and game and product UI, designed with the same rigour as the code behind them.',
    cardMedia: [
      // Real product marks and game UI (the KingSummon crest and gold AeiMate render were AI-made).
      { src: projectAssetUrl('KS/Menu.png'), label: 'KingSummon — Game UI', slug: 'kingsummon-identity' },
      { src: '/builds/aeimate/brand/app-icon.webp', label: 'AeiMate — Icon', slug: 'aeimate-identity', fit: 'contain' },
    ],
    hoverScreenshots: [
      { src: projectAssetUrl('AD/Menu.png'), label: 'Arithmetic Destination — Game UI', slug: 'arithmetic-destination' },
      { src: projectAssetUrl('AD/HUD.png'), label: 'Arithmetic Destination — HUD', slug: 'arithmetic-destination' },
      { src: projectAssetUrl('KS/HUD Offline Multiplayer.png'), label: 'KingSummon — HUD', slug: 'kingsummon' },
    ],
    gallery: [
      {
        heading: 'Icons & Identity',
        items: [
          { src: '/builds/sanaease/brand/app-icon.webp', label: 'SanaEase', slug: 'sanaease', fit: 'contain' },
          { src: '/builds/richingness/brand/app-icon.webp', label: 'Richingness', slug: 'richingness', fit: 'contain' },
          { src: '/builds/aeimate/brand/app-icon.webp', label: 'AeiMate', slug: 'aeimate', fit: 'contain' },
          { src: '/builds/arithmetic-destination/brand/character-icon-2023.webp', label: 'Arithmetic Destination', slug: 'arithmetic-destination', fit: 'contain' },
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

/** One discipline's builds, strongest first (rank lives in lib/roles.ts). */
export function getProjectsForCategory(category: WorkCategory): ProjectItem[] {
  return ALL_PROJECTS.filter((p) => p.discipline === category.discipline).sort(byRank);
}

export function getCategoryForDiscipline(discipline: Discipline): WorkCategory {
  return WORK_CATEGORIES.find((c) => c.discipline === discipline)!;
}

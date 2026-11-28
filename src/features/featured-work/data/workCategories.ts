/** @format */

import { projectAssetUrl } from '@/src/lib/storage';

import { ALL_PROJECTS, type ProjectItem } from './projectsData';

/**
 * The four disciplines shown on the home page "Where Ideas Become Reality"
 * bento. Each card links to /builds/category/<slug>, which lists the projects
 * that belong to it (see `match`).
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
  label: string;
  title: string;
  description: string;
  /** Rotating images on the home page card. */
  cardMedia: WorkMedia[];
  /** Extra gallery shown on the category page (e.g. icons, game assets). */
  gallery?: { heading: string; items: WorkMedia[] }[];
  match: (project: ProjectItem) => boolean;
};

const hasTag = (project: ProjectItem, ...tags: string[]) =>
  project.tags.some((t) => tags.includes(t.toUpperCase()));

export const WORK_CATEGORIES: WorkCategory[] = [
  {
    slug: 'game-development',
    label: 'Game Development',
    title: 'Every World Begins Here',
    description:
      'Building immersive games from concept to launch—combining gameplay systems, AI, multiplayer, environments, technical art, and cinematic storytelling.',
    cardMedia: [
      { src: projectAssetUrl('KS/King Attack.png'), label: 'KingSummon', slug: 'kingsummon' },
      { src: projectAssetUrl('AD/ad_thumbnail.png'), label: 'Arithmetic Destination', slug: 'arithmetic-destination' },
      { src: projectAssetUrl('KS/Reach Castle.png'), label: 'KingSummon', slug: 'kingsummon' },
    ],
    match: (p) => p.filterCategory === 'games',
  },
  {
    slug: 'technical-3d-art',
    label: 'Technical 3D Art',
    title: 'Engineering Imagination',
    description:
      'Producing production-ready 3D assets, procedural systems, shaders, rigging, cinematic animation, and optimized pipelines for games and interactive experiences.',
    cardMedia: [],
    match: (p) => p.filterCategory === '3d',
  },
  {
    slug: 'xr-app-development',
    label: 'XR & App Development',
    title: 'Beyond Traditional Interfaces',
    description:
      'Designing intelligent web, mobile, AI, and immersive applications with a focus on performance, usability, and beautiful user experiences.',
    cardMedia: [
      { src: projectAssetUrl('SE/se_thumbnail.png'), label: 'SanaEase', slug: 'sanaease' },
      { src: projectAssetUrl('AM/AI Chat.png'), label: 'AeiMate', slug: 'aeimate' },
      { src: projectAssetUrl('AM/Behind How Chat Works.png'), label: 'AeiMate', slug: 'aeimate' },
    ],
    match: (p) => p.filterCategory === 'products' || p.filterCategory === 'ai',
  },
  {
    slug: 'graphic-design',
    label: 'Graphic Design',
    title: 'Design With Purpose',
    description:
      'Creating memorable visual identities, user interfaces, marketing graphics, icons, illustrations, and digital experiences with clarity and precision.',
    cardMedia: [
      { src: projectAssetUrl('KS/ks_logo.png'), label: 'KingSummon — Icon', slug: 'kingsummon', fit: 'contain' },
      { src: projectAssetUrl('AD/Menu.png'), label: 'Arithmetic Destination — Game UI', slug: 'arithmetic-destination' },
      { src: projectAssetUrl('AM/aeimate_logo.png'), label: 'AeiMate — Icon', slug: 'aeimate', fit: 'contain' },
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
    match: (p) => hasTag(p, 'UX/UI', 'BRANDING'),
  },
];

export function getWorkCategory(slug: string): WorkCategory | undefined {
  return WORK_CATEGORIES.find((c) => c.slug === slug);
}

export function getProjectsForCategory(category: WorkCategory): ProjectItem[] {
  return ALL_PROJECTS.filter(category.match);
}

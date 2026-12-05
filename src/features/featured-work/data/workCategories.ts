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
  /** Default thumbnail(s) shown on the home page card (static, no rotation). */
  cardMedia: WorkMedia[];
  /** Screenshots revealed and rotated only after hovering the card for > 2s. */
  hoverScreenshots?: WorkMedia[];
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
    match: (p) => p.filterCategory === 'games',
  },
  {
    slug: 'technical-3d-art',
    label: '3D Design',
    title: 'Crafted in Three Dimensions',
    description:
      'Producing production-ready 3D assets, procedural systems, environments, shaders, rigging, animation, and Blender Python pipelines in Blender 3D and SolidWorks.',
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
    match: (p) => hasTag(p, 'UX/UI', 'BRANDING'),
  },
];

export function getWorkCategory(slug: string): WorkCategory | undefined {
  return WORK_CATEGORIES.find((c) => c.slug === slug);
}

export function getProjectsForCategory(category: WorkCategory): ProjectItem[] {
  return ALL_PROJECTS.filter(category.match);
}

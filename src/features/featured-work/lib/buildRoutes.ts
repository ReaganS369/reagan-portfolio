/** @format */

import { getProjectBySlug, type Discipline } from '../data/projectsData';
import { WORK_CATEGORIES, getCategoryForDiscipline, type WorkCategory } from '../data/workCategories';

/**
 * The one place build URLs are spelled.
 *   /builds/<category>          — a category (discipline) page
 *   /builds/<category>/<build>  — a build's detail page
 * Old /builds/<build> and /builds/category/<category> URLs 308 to these.
 */

export function categoryHref(categorySlug: string): string {
  return `/builds/${categorySlug}`;
}

export function buildHref(project: { slug: string; discipline: Discipline }): string {
  return `/builds/${getCategoryForDiscipline(project.discipline).slug}/${project.slug}`;
}

/** For callers that only hold a slug (gallery tiles, company cards). */
export function buildHrefFromSlug(slug: string): string {
  const project = getProjectBySlug(slug);
  return project ? buildHref(project) : '/builds';
}

/** Short / legacy names that resolve to a category: /builds/3d → /builds/3d-design. */
const CATEGORY_ALIASES: Readonly<Record<string, string>> = Object.freeze({
  game: 'game-development',
  games: 'game-development',
  '3d': '3d-design',
  'technical-3d-art': '3d-design',
  app: 'xr-app-development',
  apps: 'xr-app-development',
  xr: 'xr-app-development',
  graphic: 'graphic-design',
  graphics: 'graphic-design',
});

export function resolveCategoryAlias(segment: string): WorkCategory | undefined {
  const slug = CATEGORY_ALIASES[segment];
  return slug ? WORK_CATEGORIES.find((c) => c.slug === slug) : undefined;
}

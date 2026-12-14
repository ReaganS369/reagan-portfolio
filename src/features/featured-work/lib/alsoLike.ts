/** @format */

import {
  ALL_PROJECTS,
  COMPANY_PROJECT_CARDS,
  getProjectBySlug,
  type ProjectItem,
} from '../data/projectsData';

/**
 * "You might also like" picks for the bottom of a project page (Reagan,
 * Dec 2026). Always 5 cards, never the current project or the page's "Next"
 * project, no repeats:
 *   1–3  same type as the current project, at random
 *   4    a random game
 *   5    a random project of any type
 * Short on same-type or games, the gap is filled at random so it's always 5.
 */

export const ALSO_LIKE_COUNT = 5;

/** Every project, personal and professional, once each. The company cards
    point at project pages (several cards share one page), so resolve them
    and drop repeats by slug. */
function allProjects(): ProjectItem[] {
  const seen = new Set<string>();
  const out: ProjectItem[] = [];
  const add = (p: ProjectItem | undefined) => {
    if (!p || seen.has(p.slug)) return;
    seen.add(p.slug);
    out.push(p);
  };
  ALL_PROJECTS.forEach(add);
  COMPANY_PROJECT_CARDS.forEach((c) => add(getProjectBySlug(c.slug)));
  return out;
}

const sharedTags = (a: ProjectItem, b: ProjectItem) => {
  const tags = new Set(a.tags.map((t) => t.toUpperCase()));
  return b.tags.filter((t) => tags.has(t.toUpperCase())).length;
};

/** How close a project is in type: 3 same craft and same filter, 2 same
    craft, 1 same filter or 2+ shared tags, 0 unrelated. */
function typeTier(current: ProjectItem, p: ProjectItem): number {
  const discipline = p.discipline === current.discipline;
  const filter = p.filterCategory === current.filterCategory;
  if (discipline && filter) return 3;
  if (discipline) return 2;
  if (filter || sharedTags(current, p) >= 2) return 1;
  return 0;
}

function shuffle<T>(list: T[], rand: () => number): T[] {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function pickAlsoLike(
  current: ProjectItem,
  next: ProjectItem | undefined,
  rand: () => number = Math.random,
): ProjectItem[] {
  const pool = allProjects().filter((p) => p.slug !== current.slug && p.slug !== next?.slug);
  const taken = new Set<string>();
  const take = (p: ProjectItem | undefined) => {
    if (!p) return undefined;
    taken.add(p.slug);
    return p;
  };
  const left = () => pool.filter((p) => !taken.has(p.slug));
  const anyOne = () => take(shuffle(left(), rand)[0]);

  // 1–3: same type, closest tier first, random within a tier.
  const sameType: ProjectItem[] = [];
  for (const tier of [3, 2, 1]) {
    for (const p of shuffle(left().filter((p) => typeTier(current, p) === tier), rand)) {
      if (sameType.length >= 3) break;
      sameType.push(take(p)!);
    }
  }
  while (sameType.length < 3) {
    const p = anyOne();
    if (!p) break;
    sameType.push(p);
  }

  // 4: a game, else anything.
  const game = take(shuffle(left().filter((p) => p.discipline === 'game'), rand)[0]) ?? anyOne();
  // 5: anything.
  const any = anyOne();

  return [...sameType, game, any].filter((p): p is ProjectItem => Boolean(p)).slice(0, ALSO_LIKE_COUNT);
}

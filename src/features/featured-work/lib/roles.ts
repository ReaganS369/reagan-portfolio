/** @format */

import { ALL_PROJECTS, type ProjectItem, type WorkRole } from '../data/projectsData';

/**
 * Browse-by-role for recruiters (/builds?role=games). One place decides which
 * roles each build answers, how strong it is (`rank`: lower = shown first) and
 * whether it is a full case study or a smaller "more work" entry.
 * A build missing here still shows, last, under its discipline's role.
 */

export type RoleFilter = 'all' | WorkRole;

export const ROLES: { id: RoleFilter; label: string; short: string; blurb: string }[] = [
  { id: 'all', label: 'All work', short: 'All', blurb: 'Every build, strongest first.' },
  { id: '3d', label: '3D & Rendering', short: '3D', blurb: 'Models, city-scale 3D, lighting and automated renders.' },
  { id: 'games', label: 'Games', short: 'Games', blurb: 'Unity and Unreal games, from thesis project to studio work.' },
  { id: 'web', label: 'Web & Apps', short: 'Web & Apps', blurb: 'Products built end to end: design, front end, back end.' },
  { id: 'design', label: 'Design', short: 'Design', blurb: 'Identity, game UI and product interfaces.' },
  { id: 'qa', label: 'QA & Pipelines', short: 'QA & Pipelines', blurb: 'QA tooling and the automation that makes work at scale possible.' },
];

type RoleInfo = { roles: WorkRole[]; rank: number; tier?: 'feature' | 'more' };

const ROLE_MAP: Readonly<Record<string, RoleInfo>> = {
  kingsummon: { roles: ['games', 'design'], rank: 1 },
  'houdong-kangjei': { roles: ['games', 'design'], rank: 1.5 },
  sanaease: { roles: ['web', 'design'], rank: 2 },
  'human-heart': { roles: ['3d'], rank: 3 },
  'manhattan-3d': { roles: ['3d', 'qa'], rank: 4 },
  'heat-fleet-render': { roles: ['3d', 'qa'], rank: 5 },
  richingness: { roles: ['web', 'design'], rank: 6 },
  'arithmetic-destination': { roles: ['games'], rank: 7 },
  'qa-toolkit': { roles: ['qa', 'web'], rank: 8 },
  aeimate: { roles: ['web'], rank: 9 },
  'arkham-unreal-systems': { roles: ['games'], rank: 10 },
  'hunter-proptech-facades': { roles: ['qa', '3d'], rank: 11 },
  'flyku-ai-automation': { roles: ['qa', 'design'], rank: 12 },
  'nyc-tower-renders': { roles: ['3d'], rank: 13 },
  'lamzing-3d-xr': { roles: ['3d', 'games'], rank: 14 },
  'sanaease-identity': { roles: ['design'], rank: 15 },
  'aeimate-identity': { roles: ['design'], rank: 16 },
  'kingsummon-identity': { roles: ['design', 'games'], rank: 17 },
  '3d-showreel': { roles: ['3d'], rank: 18 },
  'kangla-sha': { roles: ['3d'], rank: 19 },
  // Smaller pieces: shown as compact rows under "More work".
  'multiplayer-trial': { roles: ['games'], rank: 30, tier: 'more' },
  nngtest: { roles: ['web'], rank: 31, tier: 'more' },
  'witheye-vision-break': { roles: ['web'], rank: 32, tier: 'more' },
};

const FALLBACK_ROLE: Record<ProjectItem['discipline'], WorkRole> = {
  game: 'games',
  '3d': '3d',
  app: 'web',
  graphic: 'design',
};

export function roleInfo(project: ProjectItem): RoleInfo {
  return ROLE_MAP[project.slug] ?? { roles: [FALLBACK_ROLE[project.discipline]], rank: 99 };
}

export function projectRoles(project: ProjectItem): WorkRole[] {
  return roleInfo(project).roles;
}

export function isMoreWork(project: ProjectItem) {
  return roleInfo(project).tier === 'more';
}

export function byRank(a: ProjectItem, b: ProjectItem) {
  return roleInfo(a).rank - roleInfo(b).rank;
}

export function matchesRole(project: ProjectItem, role: RoleFilter) {
  return role === 'all' || projectRoles(project).includes(role);
}

/** Every build for one role, strongest first. */
export function projectsForRole(role: RoleFilter): ProjectItem[] {
  return ALL_PROJECTS.filter((p) => matchesRole(p, role)).sort(byRank);
}

/** Old ?d= discipline filters, mapped onto roles. */
export const LEGACY_FILTER_TO_ROLE: Readonly<Record<string, RoleFilter>> = {
  game: 'games',
  '3d': '3d',
  models: '3d',
  app: 'web',
  graphic: 'design',
};

/** Quick facts for a card: role, year and up to three tools. */
export function quickFacts(project: ProjectItem) {
  const tools = project.game?.tools?.map((t) => t.name) ?? project.model?.software ?? project.technologies ?? [];
  return {
    role: project.meta?.role,
    year: project.meta?.year,
    tools: tools.slice(0, 3),
    client: project.client?.name ?? (project.isCompanyWork ? project.meta?.platform : undefined),
  };
}

/** @format */

import { ALL_PROJECTS, type ProjectItem } from '@/src/features/featured-work/data/projectsData';

/**
 * Skill → project links for /stats ("Used in"), taken only from the project
 * data itself: a project is listed when one of its own `technologies` entries
 * names the skill or tool. Matching is deliberately strict — the same words,
 * case and punctuation aside, with an optional trailing version or "3D"
 * ("Blender 3D" counts as Blender, "Unreal Engine 5" as Unreal Engine) — so
 * no connection is inferred that the project data doesn't state.
 */
const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9+#.]+/g, ' ')
    .trim();

/** "blender 3d" / "unreal engine 5" / "blender 5.0" → the bare name */
const bare = (s: string) => norm(s).replace(/\s+(3d|\d+(\.\d+)*)$/, '');

export function techMatches(tech: string, name: string): boolean {
  const t = norm(tech);
  const n = norm(name);
  if (!n || n.length < 2) return false;
  return t === n || bare(tech) === n || bare(tech) === bare(name);
}

export function projectsUsing(names: string[], max = 4): ProjectItem[] {
  const wanted = names.filter(Boolean);
  if (wanted.length === 0) return [];
  const out: ProjectItem[] = [];
  for (const p of ALL_PROJECTS) {
    if (!p.technologies?.some((t) => wanted.some((n) => techMatches(t, n)))) continue;
    out.push(p);
    if (out.length >= max) break;
  }
  return out;
}

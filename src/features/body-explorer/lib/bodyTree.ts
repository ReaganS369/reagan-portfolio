/** @format */

import type { MindIndex } from '@/src/features/brain-skills/lib/mindIndex';
import type { SkillTreeNode } from '@/src/features/skills/lib/tree';
import { BODY_PARTS, type OrganDef, type OrganId, type PartDef, type PartId } from '../data/bodyMap';

/**
 * The skill tree laid onto the body: part -> (organ) -> skill -> sub-skill.
 * Pure data, no three.js, so the page shell and the list view can use it
 * without loading the 3D scene.
 */

export interface BodyOrgan {
  def: OrganDef;
  nodes: SkillTreeNode[];
}

export interface BodyPart {
  def: PartDef;
  root: SkillTreeNode;
  organs: BodyOrgan[];
  /** A part with a single organ (the head and its brain) opens straight into it. */
  autoOrgan: OrganId | null;
}

export interface BodyModel {
  parts: BodyPart[];
  byPart: Map<PartId, BodyPart>;
  /** Top-level groups no part holds (new ones added in the admin later). */
  unmapped: SkillTreeNode[];
}

export function buildBodyModel(index: MindIndex): BodyModel {
  const parts: BodyPart[] = [];
  const used = new Set<string>();
  for (const def of BODY_PARTS) {
    const root = index.roots.find((r) => r.name.trim().toLowerCase() === def.root.toLowerCase());
    if (!root) continue;
    used.add(root.id);
    const organs: BodyOrgan[] = [];
    if (def.organs) {
      const claimed = new Set<string>();
      for (const o of def.organs) {
        if (!o.names) continue;
        const want = o.names.map((n) => n.toLowerCase());
        const nodes = root.children.filter((c) => want.includes(c.name.trim().toLowerCase()));
        nodes.forEach((n) => claimed.add(n.id));
        organs.push({ def: o, nodes });
      }
      const rest = def.organs.find((o) => o.rest);
      if (rest) {
        const left = root.children.filter((c) => !claimed.has(c.id));
        const slot = organs.find((o) => o.def.id === rest.id);
        if (slot) slot.nodes.push(...left);
        else organs.push({ def: rest, nodes: left });
      }
      // keep the order the definition gives, and drop organs left empty
      organs.sort((a, b) => def.organs!.indexOf(a.def) - def.organs!.indexOf(b.def));
    }
    const shown = organs.filter((o) => o.nodes.length > 0);
    parts.push({ def, root, organs: shown, autoOrgan: shown.length === 1 ? shown[0].def.id : null });
  }
  return {
    parts,
    byPart: new Map(parts.map((p) => [p.def.id, p])),
    unmapped: index.roots.filter((r) => !used.has(r.id)),
  };
}

/* ---------------- where the explorer is ---------------- */

export interface BodyAt {
  part: PartId | null;
  organ: OrganId | null;
  /** Any node below the part's group. */
  skill: string | null;
}

export const AT_BODY: BodyAt = { part: null, organ: null, skill: null };

export function sameAt(a: BodyAt, b: BodyAt) {
  return a.part === b.part && a.organ === b.organ && a.skill === b.skill;
}

/** The organ of `part` that holds `node` (a direct child of the part's group). */
function organOf(part: BodyPart, nodeId: string): OrganId | null {
  return part.organs.find((o) => o.nodes.some((n) => n.id === nodeId))?.def.id ?? null;
}

/** The part a node sits in, and the child of the part's group it hangs under. */
export function locateNode(model: BodyModel, index: MindIndex, nodeId: string) {
  let top: SkillTreeNode | undefined = index.byId.get(nodeId);
  let child: SkillTreeNode | null = null;
  while (top) {
    const parent = index.parentById.get(top.id) ?? null;
    if (!parent) break;
    child = top;
    top = parent;
  }
  if (!top) return null;
  const part = model.parts.find((p) => p.root.id === top!.id);
  if (!part || !child) return null;
  return { part, child };
}

/**
 * Any address the page is given, made consistent: a skill decides its own
 * part and organ, a part with one organ opens into it, unknown ids fall back.
 */
export function normalizeAt(model: BodyModel, index: MindIndex, at: BodyAt): BodyAt {
  if (at.skill) {
    const found = locateNode(model, index, at.skill);
    if (found) return { part: found.part.def.id, organ: organOf(found.part, found.child.id), skill: at.skill };
  }
  const part = at.part ? model.byPart.get(at.part) : undefined;
  if (!part) return AT_BODY;
  if (part.autoOrgan) return { part: part.def.id, organ: part.autoOrgan, skill: null };
  const organ = at.organ && part.organs.some((o) => o.def.id === at.organ) ? at.organ : null;
  return { part: part.def.id, organ, skill: null };
}

/** One step out (the zoom-out button, Esc). */
export function parentAt(model: BodyModel, index: MindIndex, at: BodyAt): BodyAt {
  const part = at.part ? model.byPart.get(at.part) : undefined;
  if (!part) return AT_BODY;
  if (at.skill) {
    const parent = index.parentById.get(at.skill) ?? null;
    if (parent && parent.id !== part.root.id) return { ...at, skill: parent.id };
    return { part: at.part, organ: at.organ, skill: null };
  }
  if (at.organ && !part.autoOrgan) return { part: at.part, organ: null, skill: null };
  return AT_BODY;
}

export interface Crumb {
  label: string;
  at: BodyAt;
}

export function crumbsFor(model: BodyModel, index: MindIndex, at: BodyAt): Crumb[] {
  const out: Crumb[] = [{ label: 'Body', at: AT_BODY }];
  const part = at.part ? model.byPart.get(at.part) : undefined;
  if (!part) return out;
  if (!part.autoOrgan) out.push({ label: part.def.label, at: { part: part.def.id, organ: null, skill: null } });
  const organ = part.organs.find((o) => o.def.id === at.organ);
  if (organ) {
    const label = part.autoOrgan ? `${part.def.label} · ${organ.def.label}` : organ.def.label;
    out.push({ label, at: { part: part.def.id, organ: organ.def.id, skill: null } });
  }
  if (at.skill) {
    const chain: SkillTreeNode[] = [];
    for (let n = index.byId.get(at.skill); n && n.id !== part.root.id; n = index.parentById.get(n.id) ?? undefined) {
      chain.unshift(n);
    }
    for (const n of chain) out.push({ label: n.name, at: { part: at.part, organ: at.organ, skill: n.id } });
  }
  return out;
}

/** The skills listed at a part or organ level. */
export function nodesAt(part: BodyPart, organ: OrganId | null): SkillTreeNode[] {
  if (organ) return part.organs.find((o) => o.def.id === organ)?.nodes ?? [];
  return part.organs.length ? [] : part.root.children;
}

/** `at` written into the address bar's query (other parameters are kept by the caller). */
export function atToQuery(at: BodyAt, query: URLSearchParams) {
  for (const k of ['part', 'organ', 'skill']) query.delete(k);
  if (at.skill) query.set('skill', at.skill);
  else {
    if (at.part) query.set('part', at.part);
    if (at.organ) query.set('organ', at.organ);
  }
}

export function atFromQuery(query: URLSearchParams): BodyAt {
  return {
    part: (query.get('part') as PartId | null) ?? null,
    organ: (query.get('organ') as OrganId | null) ?? null,
    skill: query.get('skill'),
  };
}

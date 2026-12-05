/** @format */

import type { SkillNodeRow } from '@/src/features/skills/api/skillNodes';
import type { SkillToolRow } from '@/src/features/skills/api/skillTools';
import { buildSkillTree, type SkillTreeNode } from '@/src/features/skills/lib/tree';

/**
 * Everything the brain explorer needs to look up about the skill tree, built
 * once from the two read-only tables. Nothing here is stored anywhere: shares,
 * counts and averages are all derived.
 */

export interface MindTool {
  id: string;
  nodeId: string;
  name: string;
  icon: string | null;
  rating: number | null;
}

export interface MindStats {
  /** Skills inside this node (all levels), not counting itself. */
  skills: number;
  /** Tools on this node and everything inside it. */
  tools: number;
  /** The node's own rating, or the average of what is inside it when it has none. */
  rating: number | null;
  /** True when `rating` is that average rather than the node's own number. */
  ratingDerived: boolean;
}

export interface MindSearchEntry {
  kind: 'skill' | 'tool';
  /** The node to open: the skill itself, or the skill a tool belongs to. */
  nodeId: string;
  toolId: string | null;
  name: string;
  /** Names of the ancestors, outermost first (for a tool, ending in its skill). */
  path: string[];
  /** Lower-cased name, matched against the query. */
  key: string;
}

export interface MindIndex {
  roots: SkillTreeNode[];
  byId: Map<string, SkillTreeNode>;
  parentById: Map<string, SkillTreeNode | null>;
  toolsByNode: Map<string, MindTool[]>;
  statsById: Map<string, MindStats>;
  totals: { skills: number; tools: number };
  search: MindSearchEntry[];
}

export function buildMindIndex(nodeRows: SkillNodeRow[], toolRows: SkillToolRow[]): MindIndex {
  // A hidden node hides everything under it, so prune the tree rather than the rows.
  const prune = (list: SkillTreeNode[]): SkillTreeNode[] =>
    list.filter((n) => n.is_active).map((n) => ({ ...n, children: prune(n.children) }));
  const roots = prune(buildSkillTree(nodeRows));

  const byId = new Map<string, SkillTreeNode>();
  const parentById = new Map<string, SkillTreeNode | null>();
  const walk = (list: SkillTreeNode[], parent: SkillTreeNode | null) => {
    for (const node of list) {
      byId.set(node.id, node);
      parentById.set(node.id, parent);
      walk(node.children, node);
    }
  };
  walk(roots, null);

  const toolsByNode = new Map<string, MindTool[]>();
  for (const t of [...toolRows].sort((a, b) => a.sort_order - b.sort_order)) {
    if (!byId.has(t.skill_node_id)) continue;
    const list = toolsByNode.get(t.skill_node_id) ?? [];
    list.push({ id: t.id, nodeId: t.skill_node_id, name: t.name, icon: t.icon, rating: t.rating });
    toolsByNode.set(t.skill_node_id, list);
  }

  const statsById = new Map<string, MindStats>();
  const measure = (node: SkillTreeNode): MindStats => {
    let skills = 0;
    let tools = toolsByNode.get(node.id)?.length ?? 0;
    const inner: number[] = [];
    for (const child of node.children) {
      const s = measure(child);
      skills += 1 + s.skills;
      tools += s.tools;
      if (s.rating !== null) inner.push(s.rating);
    }
    const own = node.rating !== null && node.rating !== undefined;
    const stats: MindStats = {
      skills,
      tools,
      rating: own ? node.rating : inner.length ? inner.reduce((a, b) => a + b, 0) / inner.length : null,
      ratingDerived: !own && inner.length > 0,
    };
    statsById.set(node.id, stats);
    return stats;
  };
  const top = roots.map(measure);

  const search: MindSearchEntry[] = [];
  const namesTo = (node: SkillTreeNode): string[] => {
    const names: string[] = [];
    for (let p = parentById.get(node.id) ?? null; p; p = parentById.get(p.id) ?? null) names.unshift(p.name);
    return names;
  };
  for (const node of byId.values()) {
    const path = namesTo(node);
    search.push({ kind: 'skill', nodeId: node.id, toolId: null, name: node.name, path, key: node.name.toLowerCase() });
    for (const tool of toolsByNode.get(node.id) ?? []) {
      search.push({
        kind: 'tool',
        nodeId: node.id,
        toolId: tool.id,
        name: tool.name,
        path: [...path, node.name],
        key: tool.name.toLowerCase(),
      });
    }
  }

  return {
    roots,
    byId,
    parentById,
    toolsByNode,
    statsById,
    totals: {
      skills: byId.size,
      tools: top.reduce((s, t) => s + t.tools, 0),
    },
    search,
  };
}

/** The node and its ancestors, outermost first. */
export function pathTo(index: MindIndex, id: string | null): SkillTreeNode[] {
  const path: SkillTreeNode[] = [];
  for (let node = id ? (index.byId.get(id) ?? null) : null; node; node = index.parentById.get(node.id) ?? null) {
    path.unshift(node);
  }
  return path;
}

/**
 * The node whose children fill the brain when `id` is the node in view:
 * the node itself when it has children, otherwise its parent. null is the top.
 */
export function levelParentId(index: MindIndex, id: string | null): string | null {
  const node = id ? index.byId.get(id) : null;
  if (!node) return null;
  return node.children.length > 0 ? node.id : (index.parentById.get(node.id)?.id ?? null);
}

export function childrenOf(index: MindIndex, parentId: string | null): SkillTreeNode[] {
  return parentId ? (index.byId.get(parentId)?.children ?? []) : index.roots;
}

/** Best matches for a typed query: whole name, then start of name, then start of a word, then anywhere. */
export function searchMind(index: MindIndex, query: string, limit = 8): MindSearchEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const scored: { entry: MindSearchEntry; score: number }[] = [];
  for (const entry of index.search) {
    const at = entry.key.indexOf(q);
    if (at < 0) continue;
    const score =
      (entry.key === q ? 0 : at === 0 ? 1 : /[\s/&(-]/.test(entry.key[at - 1]) ? 2 : 3) +
      (entry.kind === 'tool' ? 0.4 : 0) +
      entry.path.length * 0.05;
    scored.push({ entry, score });
  }
  scored.sort((a, b) => a.score - b.score || a.entry.name.localeCompare(b.entry.name));
  return scored.slice(0, limit).map((s) => s.entry);
}

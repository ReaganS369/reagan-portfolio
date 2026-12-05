/** @format */

import type { SkillTreeNode } from '@/src/features/skills/lib/tree';
import { ALLOCATION_ORDER, REGION_BY_ID, REGION_SLOTS } from '../data/brainRegions';

/** Matches the admin: an un-rated node still gets a fair sliver. */
const MIN_WEIGHT = 0.5;

/**
 * True when at least one node on this level has a rating. With none, every
 * share is the same placeholder split (6 unrated areas read "17%" each), so
 * the UI hides the percentages rather than show a number that means nothing.
 */
export function levelHasRatings(nodes: SkillTreeNode[]): boolean {
  return nodes.some((n) => !!n.rating && n.rating > 0);
}

export function nodeWeight(node: SkillTreeNode): number {
  return node.rating && node.rating > 0 ? node.rating : MIN_WEIGHT;
}

export interface RegionAllocation {
  /** region id -> the node that owns it. Every slot is owned when there is ≥1 node. */
  ownerByRegion: Map<string, SkillTreeNode>;
  /** node id -> the region ids it owns, in allocation order. Empty for overflow nodes. */
  regionsByNode: Map<string, string[]>;
  /**
   * node id -> its share of this level, 0-1, straight from the sibling ratings.
   * Sums to 1 over the whole level. The brain shows the same split rounded to
   * whole regions, so a number here can be a few points off its painted area.
   */
  shareByNode: Map<string, number>;
  /** node id -> paper tone step. Nodes whose regions touch never share one. */
  toneByNode: Map<string, number>;
  /** Nodes that got no region because the level has more children than the art has parts. */
  overflow: SkillTreeNode[];
}

/**
 * Projects one level of the skill tree onto the brain's regions.
 *
 * Slots are handed out by largest remainder on `rating`, with a floor of one
 * slot per node, and assigned as contiguous runs in `ALLOCATION_ORDER`, so a
 * bigger rating literally occupies more of the brain and each node is one
 * connected piece.
 *
 * The art has a fixed number of regions, so a level with more children than
 * regions puts the lowest-rated ones in `overflow`: they stay listed and
 * clickable beside the brain, they just don't claim a region.
 */
export function allocateRegions(nodes: SkillTreeNode[]): RegionAllocation {
  const empty: RegionAllocation = {
    ownerByRegion: new Map(),
    regionsByNode: new Map(),
    shareByNode: new Map(),
    toneByNode: new Map(),
    overflow: [],
  };
  if (nodes.length === 0) return empty;

  // Which children earn a region: the heaviest ones, but keep author sort order
  // for anything that touches layout or reading order.
  const ranked = [...nodes].sort((a, b) => nodeWeight(b) - nodeWeight(a));
  const mapped = new Set(ranked.slice(0, REGION_SLOTS).map((n) => n.id));
  const visible = nodes.filter((n) => mapped.has(n.id));
  const overflow = nodes.filter((n) => !mapped.has(n.id));

  const total = visible.reduce((sum, n) => sum + nodeWeight(n), 0);
  const exact = visible.map((n) => (nodeWeight(n) / total) * REGION_SLOTS);

  // Floor of 1, then distribute what's left by largest fractional remainder.
  const counts = visible.map(() => 1);
  let remaining = REGION_SLOTS - visible.length;

  const above = exact.map((e) => Math.max(0, e - 1));
  const aboveTotal = above.reduce((s, v) => s + v, 0);

  if (remaining > 0 && aboveTotal > 0) {
    const shares = above.map((v) => (v / aboveTotal) * remaining);
    shares.forEach((s, i) => {
      const whole = Math.floor(s);
      counts[i] += whole;
      remaining -= whole;
    });
    const byRemainder = shares
      .map((s, i) => ({ i, frac: s - Math.floor(s) }))
      .sort((a, b) => b.frac - a.frac);
    for (const { i } of byRemainder) {
      if (remaining <= 0) break;
      counts[i] += 1;
      remaining -= 1;
    }
  }
  // Anything still unassigned (all weights equal at the floor) goes round-robin.
  for (let i = 0; remaining > 0; i = (i + 1) % counts.length) {
    counts[i] += 1;
    remaining -= 1;
  }

  const ownerByRegion = new Map<string, SkillTreeNode>();
  const regionsByNode = new Map<string, string[]>();
  const shareByNode = new Map<string, number>();
  const toneByNode = new Map<string, number>();

  const levelTotal = nodes.reduce((sum, n) => sum + nodeWeight(n), 0);
  for (const node of nodes) shareByNode.set(node.id, nodeWeight(node) / levelTotal);

  let cursor = 0;
  visible.forEach((node, i) => {
    const ids = ALLOCATION_ORDER.slice(cursor, cursor + counts[i]);
    cursor += counts[i];
    ids.forEach((id) => ownerByRegion.set(id, node));
    regionsByNode.set(node.id, ids);

    // lowest tone no touching neighbour has taken yet
    const taken = new Set<number>();
    for (const id of ids) {
      for (const next of REGION_BY_ID.get(id)?.neighbours ?? []) {
        const owner = ownerByRegion.get(next);
        if (owner && owner.id !== node.id) taken.add(toneByNode.get(owner.id) ?? -1);
      }
    }
    let tone = 0;
    while (taken.has(tone)) tone += 1;
    toneByNode.set(node.id, tone);
  });

  for (const node of overflow) regionsByNode.set(node.id, []);

  return { ownerByRegion, regionsByNode, shareByNode, toneByNode, overflow };
}

/** Centre of everything a node owns on the brain, in viewBox units (null when it owns nothing). */
export function nodeAnchor(alloc: RegionAllocation, nodeId: string): { x: number; y: number } | null {
  const anchors = (alloc.regionsByNode.get(nodeId) ?? [])
    .map((id) => REGION_BY_ID.get(id)?.anchor)
    .filter((a): a is { x: number; y: number } => !!a);
  if (anchors.length === 0) return null;
  return {
    x: anchors.reduce((s, a) => s + a.x, 0) / anchors.length,
    y: anchors.reduce((s, a) => s + a.y, 0) / anchors.length,
  };
}

/* Colour is deliberately NOT part of the allocation beyond a tone step: the
   brain is one warm paper hue, and only the focused node turns magenta. Giving
   each skill its own hue made the touching regions compete for attention and
   buried the one thing hover is meant to say. Tints live in brain-explorer.css. */

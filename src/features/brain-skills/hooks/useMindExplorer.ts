/** @format */

'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import type { SkillTreeNode } from '@/src/features/skills/lib/tree';
import { BRAIN_SIZE } from '../data/brainRegions';
import { allocateRegions, nodeAnchor, type RegionAllocation } from '../lib/allocateRegions';
import { childrenOf, levelParentId, pathTo, type MindIndex } from '../lib/mindIndex';
import type { MindStatus } from './useSkillMind';

export type ZoomDirection = 'in' | 'out' | 'none';

/** How the brain gets from the previous level to this one. */
export interface MindMove {
  dir: ZoomDirection;
  /** The point the camera pushes into or pulls back from, in brain viewBox units. */
  anchor: { x: number; y: number };
  /** Seconds. */
  duration: number;
}

interface MindView extends MindMove {
  /** The node in view: null is the whole mind. */
  id: string | null;
  /** How many times the view has gone a level deeper (the character's "aha"). */
  dives: number;
  /** How many times the level has changed at all (the brain-window pulse). */
  moves: number;
}

export interface MindExplorer {
  status: MindStatus;
  index: MindIndex | null;
  /** The node in view, or null at the top. */
  active: SkillTreeNode | null;
  /** The node whose children fill the brain, or null at the top. */
  levelParent: SkillTreeNode | null;
  /** The nodes projected onto the brain right now. */
  level: SkillTreeNode[];
  alloc: RegionAllocation;
  /** A leaf picked on the current level (it has nowhere deeper to go). */
  selected: SkillTreeNode | null;
  /** From the top down to the node in view. */
  trail: SkillTreeNode[];
  hoveredId: string | null;
  /** A node tapped once on a touch screen: highlighted, not entered yet. */
  previewId: string | null;
  /** The node the brain, the list and the character all point at. */
  focusId: string | null;
  move: MindMove;
  dives: number;
  moves: number;
  setHovered: (id: string | null) => void;
  /** Highlight a node without entering it (the first tap on a touch screen). */
  setPreview: (id: string | null) => void;
  /** Click on a region or a row: step inside, or pick / unpick a leaf. */
  open: (node: SkillTreeNode) => void;
  /** One step back up. */
  back: () => void;
  /** Jump to any node (null = the top), zooming through the levels in between. */
  goTo: (id: string | null) => void;
  /** Where the focused node is on screen right now (viewport px), for the character to look at. */
  focusPoint: () => { x: number; y: number } | null;
}

/**
 * The explorer plus the two ref callbacks it needs. They are handed out apart
 * from `mind` so that `mind` itself can be passed around freely during render.
 */
export interface MindExplorerBinding {
  mind: MindExplorer;
  /** Put on the element the brain art is drawn in (BrainMap's `artRef`). */
  bindArt: (el: HTMLDivElement | null) => void;
  /** Put on the explorer's outer element: Esc only acts while it is on screen. */
  bindRoot: (el: HTMLElement | null) => void;
}

const CENTRE = { x: BRAIN_SIZE.width / 2, y: BRAIN_SIZE.height / 2 };
/** One move between two levels (a short crossfade), and the shorter hop used when passing through a level. */
const ZOOM_S = 0.26;
const HOP_S = 0.18;
const START: MindView = { id: null, dir: 'none', anchor: CENTRE, duration: 0, dives: 0, moves: 0 };
const NO_NODES: SkillTreeNode[] = [];

const known = (index: MindIndex, id: string | null) => (id && index.byId.has(id) ? id : null);

/** `id`, its parent, its parent's parent ... and finally null for the top. */
function chain(index: MindIndex, id: string | null): (string | null)[] {
  const out: (string | null)[] = [];
  for (let n = id ? (index.byId.get(id) ?? null) : null; n; n = index.parentById.get(n.id) ?? null) out.push(n.id);
  out.push(null);
  return out;
}

/** The next view on the way from one node to another: at most one level in or out. */
function planStep(index: MindIndex, fromId: string | null, toId: string | null): MindMove & { id: string | null; dive: boolean } {
  const fromLevel = levelParentId(index, fromId);
  const toLevel = levelParentId(index, toId);
  if (fromLevel === toLevel) return { id: toId, dir: 'none', anchor: CENTRE, duration: 0, dive: false };

  const down = chain(index, toLevel);
  const at = down.indexOf(fromLevel);
  if (at > 0) {
    // the current level contains the target: push into the child that leads to it
    const next = down[at - 1] as string;
    const anchor = nodeAnchor(allocateRegions(childrenOf(index, fromLevel)), next) ?? CENTRE;
    return { id: at === 1 ? toId : next, dir: 'in', anchor, duration: at > 1 ? HOP_S : ZOOM_S, dive: true };
  }
  // otherwise pull back one level
  const up = fromLevel ? (index.parentById.get(fromLevel)?.id ?? null) : null;
  const anchor = (fromLevel && nodeAnchor(allocateRegions(childrenOf(index, up)), fromLevel)) || CENTRE;
  const arrived = up === toLevel;
  return { id: arrived ? toId : up, dir: 'out', anchor, duration: arrived ? ZOOM_S : HOP_S, dive: false };
}

/**
 * The explorer's state: which node is in view, how the brain got there, and
 * what is hovered. `target` is where the visitor asked to be (page state on
 * the homepage, the URL on /stats); the view walks there one level at a time
 * so a jump from search zooms through the parents.
 */
export function useMindExplorer({
  status,
  index,
  target,
  onTarget,
}: {
  status: MindStatus;
  index: MindIndex | null;
  target: string | null;
  onTarget: (id: string | null) => void;
}): MindExplorerBinding {
  const reduced = useReducedMotion() ?? false;
  const [view, setView] = useState<MindView>(START);
  const [hovered, setHovered] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  // elements are kept as state, not refs, so this hook's result holds nothing ref-like
  const [art, bindArt] = useState<HTMLDivElement | null>(null);
  const [root, bindRoot] = useState<HTMLElement | null>(null);
  const busyUntil = useRef(0);

  // When the data arrives, open straight on the target: a deep link should not
  // play a zoom from the top.
  const [bound, setBound] = useState<MindIndex | null>(null);
  if (bound !== index) {
    setBound(index);
    setView({ ...START, id: index ? known(index, target) : null });
  }

  // After that, walk toward the target one level at a time.
  useEffect(() => {
    if (!index) return;
    const wanted = known(index, target);
    if (wanted === view.id) return;
    const wait = Math.max(0, busyUntil.current - performance.now());
    const timer = window.setTimeout(() => {
      const step = planStep(index, view.id, wanted);
      const instant = reduced || step.dir === 'none';
      busyUntil.current = performance.now() + (instant ? 0 : step.duration * 1000);
      setView((v) => ({
        id: instant ? wanted : step.id,
        dir: instant ? 'none' : step.dir,
        anchor: step.anchor,
        duration: instant ? 0 : step.duration,
        dives: v.dives + (step.dive ? 1 : 0),
        moves: v.moves + (step.dir === 'none' ? 0 : 1),
      }));
    }, wait);
    return () => window.clearTimeout(timer);
  }, [index, target, view.id, reduced]);

  const active = index && view.id ? (index.byId.get(view.id) ?? null) : null;
  const levelId = index ? levelParentId(index, view.id) : null;
  const levelParent = index && levelId ? (index.byId.get(levelId) ?? null) : null;
  const level = index ? childrenOf(index, levelId) : NO_NODES;
  const alloc = useMemo(() => allocateRegions(level), [level]);
  const selected = active && active.children.length === 0 ? active : null;
  const trail = useMemo(() => (index ? pathTo(index, view.id) : NO_NODES), [index, view.id]);
  const hoveredId = hovered && level.some((n) => n.id === hovered) ? hovered : null;
  // a preview only counts on the level it was made on, and not once that node is entered
  const previewId = preview && preview !== view.id && level.some((n) => n.id === preview) ? preview : null;
  const focusId = hoveredId ?? previewId ?? selected?.id ?? null;

  const open = useCallback(
    (node: SkillTreeNode) => {
      const unpick = view.id === node.id && node.children.length === 0;
      setPreview(null);
      onTarget(unpick ? (index?.parentById.get(node.id)?.id ?? null) : node.id);
    },
    [index, onTarget, view.id],
  );

  const back = useCallback(() => {
    if (!index || !view.id) return;
    onTarget(index.parentById.get(view.id)?.id ?? null);
  }, [index, onTarget, view.id]);

  // Esc steps back, but only while the explorer is what the visitor is looking at.
  useEffect(() => {
    if (!view.id) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      if (document.body.style.overflow === 'hidden') return; // a dialog is open and owns Esc
      const rect = root?.getBoundingClientRect();
      if (!rect || rect.bottom < window.innerHeight * 0.35 || rect.top > window.innerHeight * 0.65) return;
      back();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [back, root, view.id]);

  const focusPoint = useCallback(() => {
    const anchor = focusId ? nodeAnchor(alloc, focusId) : null;
    const rect = art?.getBoundingClientRect();
    if (!anchor || !rect) return null;
    return {
      x: rect.left + (anchor.x / BRAIN_SIZE.width) * rect.width,
      y: rect.top + (anchor.y / BRAIN_SIZE.height) * rect.height,
    };
  }, [alloc, art, focusId]);

  const mind: MindExplorer = {
    status,
    index,
    active,
    levelParent,
    level,
    alloc,
    selected,
    trail,
    hoveredId,
    previewId,
    focusId,
    move: view,
    dives: view.dives,
    moves: view.moves,
    setHovered,
    setPreview,
    open,
    back,
    goTo: onTarget,
    focusPoint,
  };
  return { mind, bindArt, bindRoot };
}

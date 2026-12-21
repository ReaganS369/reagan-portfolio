/** @format */

'use client';

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { AnimatePresence, motion, useIsPresent, useReducedMotion, useSpring } from 'motion/react';
import type { SkillTreeNode } from '@/src/features/skills/lib/tree';
import {
  BRAIN_CUT_OFFSET,
  BRAIN_LIP_OFFSET,
  BRAIN_MIRROR,
  BRAIN_OUTLINE_D,
  BRAIN_REGIONS,
  BRAIN_SIZE,
  BRAIN_SPARK_PATHS,
  BRAIN_SULCI_D,
  BRAIN_VIEWBOX,
  REGION_BY_ID,
  type BrainRegion,
} from '../../data/brainRegions';
import { nodeAnchor } from '../../lib/allocateRegions';
import type { MindExplorer, MindMove } from '../../hooks/useMindExplorer';
import { EASE } from '@/src/lib/motion';


/** How far a focused node lifts off the page, in viewBox units. */
const LIFT = { x: -4.5, y: -6.5 };
/** Max lean toward the cursor, degrees. */
const TILT_DEG = 5;
/**
 * Moving between levels is a short crossfade with a hint of depth: stepping in,
 * the new level settles from SMALL while the old one eases out to LARGE, and
 * the other way round stepping back. Both levels sit in the same box, so
 * nothing around the brain moves.
 */
const SMALL = 0.94;
const LARGE = 1.06;

const CUT = `translate(${BRAIN_CUT_OFFSET.x} ${BRAIN_CUT_OFFSET.y})`;
const LIP = `translate(${BRAIN_LIP_OFFSET.x} ${BRAIN_LIP_OFFSET.y})`;
const ALL_REGIONS_D = BRAIN_REGIONS.map((r) => r.d).join('');

/** Space kept between a label and the midline or the art's side, px. */
const LABEL_GAP = 4;

/**
 * Keeps every label inside its own hemisphere: centred on its region where it
 * fits, slid sideways just enough where it does not, so the two inner columns
 * never run into each other on a narrow phone. Labels that still overlap in
 * one hemisphere are then eased apart vertically.
 */
function fitLabels(box: HTMLDivElement) {
  const width = box.offsetWidth;
  const mid = width / 2;
  const placed = [...box.querySelectorAll<HTMLElement>('.mind-label')].map((el) => {
    const x = Number(el.dataset.x) * width;
    const w = el.offsetWidth;
    const right = x >= mid;
    const [lo, hi] = right ? [mid + LABEL_GAP, width - LABEL_GAP] : [LABEL_GAP, mid - LABEL_GAP];
    const left = Math.min(Math.max(x - w / 2, lo), Math.max(lo, hi - w));
    return { el, right, dx: left - x, x0: left, x1: left + w, cy: el.offsetTop, h: el.offsetHeight, dy: 0 };
  });
  for (let pass = 0; pass < 3; pass += 1) {
    const order = [...placed].sort((a, b) => a.cy + a.dy - (b.cy + b.dy));
    order.forEach((a, i) => {
      for (const b of order.slice(i + 1)) {
        if (a.right !== b.right || a.x1 <= b.x0 || b.x1 <= a.x0) continue;
        const need = (a.h + b.h) / 2 + LABEL_GAP - (b.cy + b.dy - (a.cy + a.dy));
        if (need <= 0) continue;
        a.dy -= need / 2;
        b.dy += need / 2;
      }
    });
  }
  for (const p of placed) p.el.style.translate = `${Math.round(p.dx)}px calc(-50% + ${Math.round(p.dy)}px)`;
}

const levelVariants = {
  enter: (m: MindMove) => (m.dir === 'none' ? { opacity: 0, scale: 1 } : { opacity: 0, scale: m.dir === 'in' ? SMALL : LARGE }),
  rest: (m: MindMove) => ({
    opacity: 1,
    scale: 1,
    transition: m.dir === 'none' ? { duration: 0 } : { duration: m.duration, ease: EASE },
  }),
  exit: (m: MindMove) =>
    m.dir === 'none'
      ? { opacity: 0, transition: { duration: 0 } }
      : { opacity: 0, scale: m.dir === 'in' ? LARGE : SMALL, transition: { duration: m.duration, ease: EASE } },
};

/** The folds, crowns and lit edge that belong to one region and travel with it. */
function RegionDecor({ region }: { region: BrainRegion }) {
  const flip = region.mirrored ? BRAIN_MIRROR : undefined;
  // the light comes from the same side on both hemispheres: shift after mirroring
  const shifted = region.mirrored ? `${LIP} ${BRAIN_MIRROR}` : LIP;
  return (
    <>
      <path className="mind-rim" d={region.rim} />
      <path className="mind-crown-shadow" d={region.crowns} transform={shifted} />
      <path className="mind-crown" d={region.crowns} transform={flip} />
      <path className="mind-lip" d={region.folds} transform={shifted} />
      <path className="mind-fold" d={region.folds} transform={flip} />
    </>
  );
}

interface LevelProps {
  mind: MindExplorer;
  /** False while this level is still zooming into place. */
  landed: boolean;
  label: string;
  describe: (node: SkillTreeNode) => string;
}

/** One level of the tree drawn across the whole brain. Two of these overlap during a zoom. */
function BrainLevel({ mind, landed, label, describe }: LevelProps) {
  const isPresent = useIsPresent();
  const reduced = useReducedMotion() ?? false;
  const { alloc, focusId, selected, status } = mind;
  // A level takes the pointer only once its zoom has landed: mid-move the
  // regions are not where they will be, so hovering them would mislead.
  const live = isPresent && landed;
  const ready = status === 'ready';
  const owners = ready ? mind.level.filter((n) => (alloc.regionsByNode.get(n.id)?.length ?? 0) > 0) : [];
  const regionsOf = (id: string) =>
    (alloc.regionsByNode.get(id) ?? []).map((r) => REGION_BY_ID.get(r)).filter((r): r is BrainRegion => !!r);
  const lifted = live && focusId ? regionsOf(focusId) : [];

  const labelBox = useRef<HTMLDivElement | null>(null);
  const labelKey = owners.map((n) => n.id).join('|');
  useLayoutEffect(() => {
    const box = labelBox.current;
    if (!box) return;
    fitLabels(box);
    const watch = new ResizeObserver(() => fitLabels(box));
    watch.observe(box);
    return () => watch.disconnect();
  }, [labelKey]);

  // Touch has no hover: the first tap on a region that holds more highlights
  // it (and the page shows its details), a second tap steps inside.
  const pointer = useRef('mouse');
  const onTap = (node: SkillTreeNode) => {
    const touch = pointer.current !== 'mouse';
    pointer.current = 'mouse';
    if (touch && node.children.length > 0 && mind.previewId !== node.id) mind.setPreview(node.id);
    else mind.open(node);
  };
  const onHover = (e: PointerEvent, id: string | null) => {
    if (e.pointerType === 'mouse') mind.setHovered(id);
  };
  // a tap focuses the region too; only keyboard focus should act like hover
  const onFocusNode = (e: FocusEvent<SVGGElement>, id: string) => {
    if (e.currentTarget.matches(':focus-visible')) mind.setHovered(id);
  };

  const onKey = (e: KeyboardEvent<SVGGElement>, node: SkillTreeNode) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      mind.open(node);
    }
  };

  return (
    <motion.div
      className="mind-map__level"
      custom={mind.move}
      variants={levelVariants}
      initial="enter"
      animate="rest"
      exit="exit"
      style={{ pointerEvents: live ? undefined : 'none' }}
      aria-hidden={isPresent ? undefined : true}
    >
      <svg
        className="mind-svg"
        viewBox={BRAIN_VIEWBOX}
        role="group"
        aria-label={label}
        onClick={(e) => {
          // a tap off the regions lets go of a touch preview
          if (!(e.target as Element).closest('.mind-node')) mind.setPreview(null);
        }}
      >
        <path className="mind-drop" d={BRAIN_OUTLINE_D} transform="translate(7 10)" />
        <path className="mind-back" d={BRAIN_OUTLINE_D} />
        <path className="mind-cut" d={ALL_REGIONS_D} transform={CUT} />

        {ready ? (
          owners.map((node) => {
            const tone = alloc.toneByNode.get(node.id) ?? 0;
            const state = `${node.id === focusId ? ' is-focus' : ''}${node.id === selected?.id ? ' is-selected' : ''}`;
            const regions = regionsOf(node.id);
            return (
              <g
                key={node.id}
                className={`mind-node mind-node--tone${tone % 4}${state}`}
                role="button"
                tabIndex={isPresent ? 0 : -1}
                aria-label={describe(node)}
                aria-pressed={node.children.length === 0 ? node.id === selected?.id : undefined}
                onPointerDown={(e) => {
                  pointer.current = e.pointerType;
                }}
                onPointerEnter={(e) => onHover(e, node.id)}
                onPointerLeave={(e) => onHover(e, null)}
                onFocus={(e) => onFocusNode(e, node.id)}
                onBlur={() => mind.setHovered(null)}
                onClick={() => onTap(node)}
                onKeyDown={(e) => onKey(e, node)}
              >
                {regions.map((r) => (
                  <path key={r.id} className="mind-region" d={r.d} />
                ))}
                <g className="mind-decor" aria-hidden="true">
                  {regions.map((r) => (
                    <RegionDecor key={r.id} region={r} />
                  ))}
                </g>
              </g>
            );
          })
        ) : (
          <path className="mind-region mind-region--idle" d={ALL_REGIONS_D} />
        )}

        {/* the big sulci run along the region boundaries and never move */}
        <g className="mind-sulci" aria-hidden="true">
          <path className="mind-lip" d={BRAIN_SULCI_D} transform={LIP} />
          <path className="mind-lip" d={BRAIN_SULCI_D} transform={`${LIP} ${BRAIN_MIRROR}`} />
          <path className="mind-fold" d={BRAIN_SULCI_D} />
          <path className="mind-fold" d={BRAIN_SULCI_D} transform={BRAIN_MIRROR} />
        </g>

        {/* faint lights travelling the big sulci, so the brain reads as alive at rest */}
        {ready && !reduced && (
          <g className="mind-sparks" aria-hidden="true">
            {BRAIN_SPARK_PATHS.map((d, i) => (
              <path
                key={i}
                className="mind-spark"
                d={d}
                pathLength={100}
                style={{ animationDuration: `${6.5 + (i % 5) * 1.4}s`, animationDelay: `${-i * 1.9}s` }}
              />
            ))}
          </g>
        )}

        {/* the focused node, lifted off the page as one piece of cut paper */}
        <AnimatePresence>
          {focusId && lifted.length > 0 && (
            <motion.g
              key={focusId}
              className="mind-lift"
              aria-hidden="true"
              initial={{ x: 0, y: 0, opacity: 0 }}
              animate={{ x: LIFT.x, y: LIFT.y, opacity: 1 }}
              exit={{ x: 0, y: 0, opacity: 0 }}
              transition={{ duration: reduced ? 0 : 0.26, ease: EASE }}
            >
              <g className="mind-lift__edge" transform="translate(2.4 3.4)">
                {lifted.map((r) => (
                  <path key={r.id} d={r.d} />
                ))}
              </g>
              {lifted.map((r) => (
                <path key={r.id} className="mind-region" d={r.d} />
              ))}
              {lifted.map((r) => (
                <RegionDecor key={r.id} region={r} />
              ))}
            </motion.g>
          )}
        </AnimatePresence>
      </svg>

      {/* The diagram's labels: every region named where it sits. The one in
          focus gives way to the bigger tag BrainMap draws over it. */}
      {owners.length > 0 && (
        <div className="mind-labels" ref={labelBox} aria-hidden="true">
          {owners.map((node) => {
            const at = nodeAnchor(alloc, node.id);
            if (!at) return null;
            return (
              <span
                key={node.id}
                className={`mind-label${live && node.id === focusId ? ' is-hidden' : ''}`}
                data-x={at.x / BRAIN_SIZE.width}
                style={{ left: `${(at.x / BRAIN_SIZE.width) * 100}%`, top: `${(at.y / BRAIN_SIZE.height) * 100}%` }}
              >
                {node.name}
              </span>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}

export interface BrainMapProps {
  mind: MindExplorer;
  /** `bindArt` from useMindExplorer: it measures where regions are on screen. */
  artRef: (el: HTMLDivElement | null) => void;
  /** Accessible name of the whole map. */
  label: string;
  /** Second line of the floating tag (the first is the node's name). */
  tagMeta: (node: SkillTreeNode) => string | null;
  /** Accessible name of one node's button. */
  describe: (node: SkillTreeNode) => string;
  /** Shown over the brain while it has nothing to show (loading, empty, failed). */
  message?: ReactNode;
}

/**
 * The paper-cut brain as an explorer: one level of the skill tree projected
 * onto its regions, a lift and a tag for the node in focus, and a camera move
 * between levels. The homepage section and /stats both use this one.
 */
export function BrainMap({ mind, artRef, label, tagMeta, describe, message }: BrainMapProps) {
  const reduced = useReducedMotion() ?? false;
  const { alloc, focusId, move, status } = mind;

  // A light, springy lean toward the cursor, so the map feels handled.
  const tiltX = useSpring(0, { stiffness: 120, damping: 18 });
  const tiltY = useSpring(0, { stiffness: 120, damping: 18 });
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    tiltY.set(((e.clientX - r.left) / r.width - 0.5) * 2 * TILT_DEG);
    tiltX.set(-((e.clientY - r.top) / r.height - 0.5) * 2 * TILT_DEG);
  };
  const onLeave = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  const levelKey = `${status}:${mind.levelParent?.id ?? 'top'}`;

  // A new level counts as landed once its camera move is over. If the move was
  // started from the keyboard, the focus follows into the new level.
  const box = useRef<HTMLDivElement | null>(null);
  const viaKeys = useRef(false);
  const [landedKey, setLandedKey] = useState(levelKey);
  useEffect(() => {
    if (landedKey === levelKey) return;
    const timer = window.setTimeout(
      () => {
        setLandedKey(levelKey);
        if (!viaKeys.current) return;
        viaKeys.current = false;
        box.current
          ?.querySelector<SVGGElement>('.mind-map__level:not([aria-hidden]) .mind-node')
          ?.focus({ preventScroll: true });
      },
      move.dir === 'none' ? 0 : move.duration * 1000,
    );
    return () => window.clearTimeout(timer);
  }, [landedKey, levelKey, move.dir, move.duration]);
  const landed = landedKey === levelKey || move.dir === 'none';
  const onKeysUsed = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') viaKeys.current = true;
  };

  const focusNode = focusId ? mind.level.find((n) => n.id === focusId) : undefined;
  const tagAt = focusNode && landed && status === 'ready' ? nodeAnchor(alloc, focusNode.id) : null;
  const meta = focusNode ? tagMeta(focusNode) : null;
  const origin = {
    '--zx': `${(move.anchor.x / BRAIN_SIZE.width) * 100}%`,
    '--zy': `${(move.anchor.y / BRAIN_SIZE.height) * 100}%`,
  } as CSSProperties;

  return (
    <div
      ref={box}
      className={`mind-map mind-map--${status}`}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      onKeyDownCapture={onKeysUsed}
      onPointerDownCapture={() => {
        viaKeys.current = false;
      }}
    >
      <motion.div className="mind-map__tilt" style={{ rotateX: tiltX, rotateY: tiltY, transformPerspective: 1000 }}>
        <div className="mind-map__art" ref={artRef}>
          {/* wider than the art and soft at the rim, so a zoom never ends on a hard edge */}
          <div className="mind-map__lens">
            <div className="mind-map__levels" style={origin}>
              <AnimatePresence initial={false} custom={move}>
                <BrainLevel key={levelKey} mind={mind} landed={landed} label={label} describe={describe} />
              </AnimatePresence>
            </div>
          </div>

          <AnimatePresence>
            {focusNode && tagAt && (
              <motion.div
                key={focusNode.id}
                className="mind-tag"
                style={{
                  left: `${(tagAt.x / BRAIN_SIZE.width) * 100}%`,
                  top: `${(tagAt.y / BRAIN_SIZE.height) * 100}%`,
                }}
                initial={{ opacity: 0, y: 8, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.97 }}
                transition={{ duration: reduced ? 0 : 0.2, ease: EASE }}
                aria-hidden="true"
              >
                <span className="mind-tag__name">{focusNode.name}</span>
                {meta && <span className="mind-tag__meta">{meta}</span>}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {message ? (
        <div className="mind-map__status" role="status">
          {message}
        </div>
      ) : null}
    </div>
  );
}

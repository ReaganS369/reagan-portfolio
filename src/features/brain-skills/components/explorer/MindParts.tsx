/** @format */

'use client';

import { levelHasRatings } from '@/src/features/brain-skills/lib/allocateRegions';
import type { CSSProperties } from 'react';
import type { SkillTreeNode } from '@/src/features/skills/lib/tree';
import type { MindExplorer } from '../../hooks/useMindExplorer';
import type { MindIndex, MindTool } from '../../lib/mindIndex';

/* Small pieces both the homepage section and /stats are built from. */

export const percent = (share: number) => `${Math.round(share * 100)}%`;
export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** "12 skills, 5 tools" for what is inside a node; null when it holds nothing. */
export function holdings(index: MindIndex | null, node: SkillTreeNode): string | null {
  const stats = index?.statsById.get(node.id);
  if (!stats) return null;
  const parts = [stats.skills > 0 ? plural(stats.skills, 'skill') : null, stats.tools > 0 ? plural(stats.tools, 'tool') : null];
  return parts.filter(Boolean).join(' · ') || null;
}

/** The accessible name of a node's button on the brain or in a list. */
export function describeNode(mind: MindExplorer, node: SkillTreeNode): string {
  const share = mind.alloc.shareByNode.get(node.id) ?? 0;
  const inside = holdings(mind.index, node);
  const where = mind.levelParent ? mind.levelParent.name : 'the mind';
  const tail = inside ? `, ${inside.replace(' · ', ' and ')} inside` : '';
  if (!levelHasRatings(mind.level)) return `${node.name}${tail}`;
  return `${node.name}: ${percent(share)} of ${where}${tail}`;
}

/**
 * Five dots, the last one part-filled for a decimal rating. A rating the node
 * does not have itself (the average of what is inside it) is drawn hollow-edged.
 */
export function RatingDots({
  rating,
  derived = false,
  showValue = false,
  size,
}: {
  rating: number | null;
  derived?: boolean;
  showValue?: boolean;
  size?: 'small';
}) {
  const label =
    rating === null ? 'Not rated yet' : `${derived ? 'Average rating' : 'Rated'} ${rating.toFixed(1)} out of 5`;
  return (
    <span
      className={`mind-dots${derived ? ' mind-dots--derived' : ''}${rating === null ? ' mind-dots--none' : ''}${size ? ` mind-dots--${size}` : ''}`}
      role="img"
      aria-label={label}
      title={label}
    >
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = rating === null ? 0 : Math.max(0, Math.min(1, rating - i));
        return <span key={i} className="mind-dots__dot" style={{ '--fill': `${Math.round(fill * 100)}%` } as CSSProperties} />;
      })}
      {showValue && (
        <span className="mind-dots__value" aria-hidden="true">
          {rating === null ? 'not rated' : `${rating.toFixed(1)}${derived ? ' avg' : ''}`}
        </span>
      )}
    </span>
  );
}

const looksLikeImage = (icon: string) => /^(https?:\/\/|\/|data:image\/)/.test(icon);

/** The first letters of a tool's first two words, for tools that have no icon yet. */
function monogram(name: string): string {
  const words = name.split(/[\s/]+/).filter(Boolean);
  return (words.length > 1 ? words[0][0] + words[1][0] : name.slice(0, 2)).toUpperCase();
}

/** A tool as a paper chip: its icon (or its initials), its name, optionally its rating. */
export function ToolChip({ tool, showRating = false, highlight = false }: { tool: MindTool; showRating?: boolean; highlight?: boolean }) {
  const icon = tool.icon?.trim() || null;
  return (
    <li className={`mind-chip${highlight ? ' is-highlight' : ''}`}>
      <span className="mind-chip__icon" aria-hidden="true">
        {icon && looksLikeImage(icon) ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={icon} alt="" width={18} height={18} />
        ) : icon && [...icon].length <= 3 ? (
          icon
        ) : (
          <span className="mind-chip__initials">{monogram(tool.name)}</span>
        )}
      </span>
      <span className="mind-chip__name">{tool.name}</span>
      {showRating && tool.rating !== null && <RatingDots rating={tool.rating} size="small" />}
    </li>
  );
}

/** Breadcrumb from the top down to the node in view, with a Back button in front. */
export function MindTrail({ mind, className }: { mind: MindExplorer; className?: string }) {
  const { trail } = mind;
  const upName = trail.length > 1 ? trail[trail.length - 2].name : 'Mind';
  return (
    <nav className={`mind-trail${className ? ` ${className}` : ''}`} aria-label="Where you are in the skill map">
      <button
        type="button"
        className="mind-trail__back"
        onClick={mind.back}
        disabled={trail.length === 0}
        aria-label={trail.length === 0 ? 'Back' : `Back to ${upName}`}
        title="Back (Esc)"
      >
        <span aria-hidden="true">←</span> Back
      </button>
      <ol className="mind-trail__crumbs">
        <li>
          <button
            type="button"
            className="mind-trail__crumb"
            onClick={() => mind.goTo(null)}
            disabled={trail.length === 0}
            aria-current={trail.length === 0 ? 'page' : undefined}
          >
            Mind
          </button>
        </li>
        {trail.map((node, i) => {
          const last = i === trail.length - 1;
          return (
            <li key={node.id}>
              <span className="mind-trail__sep" aria-hidden="true">
                /
              </span>
              <button
                type="button"
                className="mind-trail__crumb"
                onClick={() => mind.goTo(node.id)}
                disabled={last}
                aria-current={last ? 'page' : undefined}
              >
                {node.name}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

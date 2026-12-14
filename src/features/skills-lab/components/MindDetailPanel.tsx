/** @format */

'use client';

import type { CSSProperties } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { projectsUsing } from '../lib/usedIn';
import { buildHrefFromSlug } from '@/src/features/featured-work/lib/buildRoutes';
import type { SkillTreeNode } from '@/src/features/skills/lib/tree';
import {
  RatingDots,
  ToolChip,
  percent,
  plural,
} from '@/src/features/brain-skills/components/explorer/MindParts';
import { useKeyboardCarry } from '@/src/features/brain-skills/hooks/useKeyboardCarry';
import type { MindExplorer } from '@/src/features/brain-skills/hooks/useMindExplorer';
import { levelHasRatings, nodeWeight } from '@/src/features/brain-skills/lib/allocateRegions';
import { childrenOf, pathTo, type MindIndex } from '@/src/features/brain-skills/lib/mindIndex';

/** A node's share among its own siblings, from their ratings. */
function shareAmongSiblings(index: MindIndex, node: SkillTreeNode): number {
  const siblings = childrenOf(index, index.parentById.get(node.id)?.id ?? null);
  const total = siblings.reduce((sum, n) => sum + nodeWeight(n), 0);
  return total > 0 ? nodeWeight(node) / total : 0;
}

/** "Modeling, Sculpting, Texturing and 5 more" */
function nameSome(nodes: SkillTreeNode[], max = 3): string {
  const names = nodes.slice(0, max).map((n) => n.name);
  const rest = nodes.length - names.length;
  if (rest > 0) return `${names.join(', ')} and ${rest} more`;
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : (names[0] ?? '');
}

/**
 * The right-hand side of /stats. It always has something to say:
 * the whole mind at the top level, the node you are inside or have picked,
 * or a preview of whatever is under the cursor. Below it, the current level
 * as a table you can click through, then the tools of the node in view.
 */
export function MindDetailPanel({ mind, highlightToolId }: { mind: MindExplorer; highlightToolId: string | null }) {
  const { index, status, active, alloc, level, levelParent, hoveredId, selected } = mind;
  const [carryRef, carryKeys, carryPointer] = useKeyboardCarry(levelParent?.id ?? 'top', 'button.sl-row');

  if (!index || status !== 'ready') {
    return (
      <aside className="sl-detail" aria-busy={status === 'loading'}>
        <div className="sl-focus sl-focus--waiting">
          <span className="sl-focus__badge">{status === 'loading' ? 'Loading' : status === 'error' ? 'Not loaded' : 'Empty'}</span>
          <h2 className="sl-focus__title">The whole mind</h2>
          <p className="sl-focus__body">
            {status === 'loading'
              ? 'Fetching the skill map…'
              : status === 'error'
                ? 'The skill map did not load. Use “Try again” on the brain.'
                : 'No skills have been published yet.'}
          </p>
        </div>
        {status === 'loading' && (
          <ul className="sl-rows" aria-hidden="true">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <li key={i} className="sl-row sl-row--ghost" />
            ))}
          </ul>
        )}
      </aside>
    );
  }

  const preview = hoveredId && hoveredId !== active?.id ? (index.byId.get(hoveredId) ?? null) : null;
  const subject = preview ?? active;
  const stats = subject ? index.statsById.get(subject.id) : undefined;
  const tools = subject ? (index.toolsByNode.get(subject.id) ?? []) : [];
  const parents = subject ? pathTo(index, subject.id).slice(0, -1) : [];
  const badge = preview ? 'Preview' : !active ? 'Overview' : active.children.length > 0 ? 'You are inside' : 'Picked';

  // Most nodes have no written description yet, so say what is known about them instead.
  const about = !subject
    ? `${plural(index.roots.length, 'area')}, each sized by how I rate myself in it. Point at one to preview it, pick it to step inside.`
    : subject.description ||
      (subject.children.length > 0
        ? `Holds ${plural(subject.children.length, 'skill area')}: ${nameSome(subject.children)}.`
        : `One of ${plural(childrenOf(index, index.parentById.get(subject.id)?.id ?? null).length, 'skill')} in ${parents[parents.length - 1]?.name ?? 'the mind'}.`);

  const activeTools = active ? (index.toolsByNode.get(active.id) ?? []) : [];
  const activeStats = active ? index.statsById.get(active.id) : undefined;
  const innerTools = (activeStats?.tools ?? index.totals.tools) - activeTools.length;
  // Verified only: projects whose own stack names this skill or one of its tools.
  const usedIn = active ? projectsUsing([active.name, ...activeTools.map((t) => t.name)]) : [];

  return (
    <aside
      className="sl-detail"
      aria-label="Details"
      ref={carryRef}
      onKeyDownCapture={carryKeys}
      onPointerDownCapture={carryPointer}
    >
      {/* ---------------- what is in focus ---------------- */}
      <div className={`sl-focus${preview ? ' sl-focus--preview' : ''}`}>
        <span className="sl-focus__badge">{badge}</span>
        <h2 className="sl-focus__title">
          {subject?.icon && (
            <span className="sl-focus__icon" aria-hidden="true">
              {subject.icon}
            </span>
          )}
          {subject ? subject.name : 'The whole mind'}
        </h2>
        {parents.length > 0 && <p className="sl-focus__path">{parents.map((p) => p.name).join(' / ')}</p>}

        <dl className="sl-focus__facts">
          {subject ? (
            <>
              <div>
                <dt>Rating</dt>
                <dd>
                  <RatingDots rating={stats?.rating ?? null} derived={stats?.ratingDerived} showValue />
                </dd>
              </div>
              <div>
                <dt>Share</dt>
                <dd>
                  {percent(shareAmongSiblings(index, subject))} of {parents[parents.length - 1]?.name ?? 'the mind'}
                </dd>
              </div>
              <div>
                <dt>Inside</dt>
                <dd>
                  {stats?.skills ? plural(stats.skills, 'skill') : 'No sub-skills'}
                  {stats?.tools ? ` · ${plural(stats.tools, 'tool')}` : ''}
                </dd>
              </div>
            </>
          ) : (
            <>
              <div>
                <dt>Areas</dt>
                <dd>{index.roots.length}</dd>
              </div>
              <div>
                <dt>Skills</dt>
                <dd>{index.totals.skills}</dd>
              </div>
              <div>
                <dt>Tools</dt>
                <dd>{index.totals.tools}</dd>
              </div>
            </>
          )}
        </dl>

        <p className="sl-focus__body">{about}</p>

        {preview && tools.length > 0 && (
          <p className="sl-focus__tools">
            <span>Tools</span> {tools.slice(0, 5).map((t) => t.name).join(', ')}
            {tools.length > 5 ? ` and ${tools.length - 5} more` : ''}
          </p>
        )}
      </div>

      {/* ---------------- the current level ---------------- */}
      <section className="sl-level" aria-labelledby="sl-level-title">
        <h3 id="sl-level-title" className="sl-detail__heading">
          {levelParent ? `Inside ${levelParent.name}` : 'The areas'}
          <span>{level.length}</span>
        </h3>
        <ul className="sl-rows">
          {level.map((node) => {
            const s = index.statsById.get(node.id);
            const share = alloc.shareByNode.get(node.id) ?? 0;
            const deeper = node.children.length > 0;
            const picked = node.id === selected?.id;
            return (
              <li key={node.id}>
                <button
                  type="button"
                  className={`sl-row${node.id === mind.focusId ? ' is-focus' : ''}${picked ? ' is-selected' : ''}`}
                  aria-pressed={deeper ? undefined : picked}
                  onPointerEnter={() => mind.setHovered(node.id)}
                  onPointerLeave={() => mind.setHovered(null)}
                  onFocus={() => mind.setHovered(node.id)}
                  onBlur={() => mind.setHovered(null)}
                  onClick={() => mind.open(node)}
                >
                  <span className="sl-row__name">{node.name}</span>
                  {levelHasRatings(level) ? (
                    <span className="sl-row__share" style={{ '--share': `${Math.round(share * 100)}%` } as CSSProperties}>
                      <span className="sl-row__bar" aria-hidden="true" />
                      {percent(share)}
                    </span>
                  ) : (
                    <span className="sl-row__share" aria-hidden="true" />
                  )}
                  <RatingDots rating={s?.rating ?? null} derived={s?.ratingDerived} size="small" />
                  <span className="sl-row__count">
                    {s?.skills ? plural(s.skills, 'skill') : s?.tools ? plural(s.tools, 'tool') : ''}
                  </span>
                  <span className="sl-row__go" aria-hidden="true">
                    {deeper ? '→' : ''}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        {alloc.overflow.length > 0 && (
          <p className="sl-detail__note">
            {plural(alloc.overflow.length, 'skill')} with the lowest ratings {alloc.overflow.length === 1 ? 'is' : 'are'}{' '}
            listed here but not drawn on the brain.
          </p>
        )}
      </section>

      {/* ---------------- tools of the node in view ---------------- */}
      <section className="sl-tools" aria-labelledby="sl-tools-title">
        <h3 id="sl-tools-title" className="sl-detail__heading">
          {active ? `Tools for ${active.name}` : 'Tools'}
          {/* a bare "0" above "195 tools sit on…" read as a contradiction */}
          {activeTools.length > 0 && <span>{activeTools.length}</span>}
        </h3>
        {activeTools.length > 0 ? (
          <ul className="mind-chips">
            {activeTools.map((tool) => (
              <ToolChip key={tool.id} tool={tool} showRating highlight={tool.id === highlightToolId} />
            ))}
          </ul>
        ) : (
          <p className="sl-detail__note">
            {active ? 'No tools are attached to this one directly.' : 'Tools are attached to the skills they belong to.'}
          </p>
        )}
        {innerTools > 0 && (
          <p className="sl-detail__note">
            {plural(innerTools, activeTools.length > 0 ? 'more tool' : 'tool')} {innerTools === 1 ? 'sits' : 'sit'} on the
            skills inside{active ? '' : ' these areas'}.
          </p>
        )}
      </section>

      {/* ---------------- where it shows up in the work ---------------- */}
      {usedIn.length > 0 && (
        <section className="sl-used" aria-labelledby="sl-used-title">
          <h3 id="sl-used-title" className="sl-detail__heading">
            Used in
            <span>{usedIn.length}</span>
          </h3>
          <ul className="sl-used__list">
            {usedIn.map((p) => (
              <li key={p.slug}>
                <Link href={buildHrefFromSlug(p.slug)} className="sl-used__link">
                  <span className="sl-used__name">{p.title}</span>
                  <span className="sl-used__kind">{p.category}</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </aside>
  );
}

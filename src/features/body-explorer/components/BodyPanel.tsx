/** @format */

'use client';

import { ChevronRight, Wrench } from 'lucide-react';
import type { MindIndex } from '@/src/features/brain-skills/lib/mindIndex';
import { plural } from '@/src/features/brain-skills/components/explorer/MindParts';
import type { SkillTreeNode } from '@/src/features/skills/lib/tree';
import { nodesAt, type BodyAt, type BodyModel } from '../lib/bodyTree';

/**
 * The words beside the 3D body, and on their own the whole explorer when 3D
 * is off (the list view): what is in view, and a button for every way in.
 */

interface Props {
  model: BodyModel;
  index: MindIndex;
  at: BodyAt;
  hover: string | null;
  onHover: (id: string | null) => void;
  onGo: (at: BodyAt) => void;
  headingId: string;
}

function Rating({ value, derived }: { value: number | null; derived?: boolean }) {
  if (value === null) return null;
  const v = Math.round(value * 10) / 10;
  return (
    <span className="bx-rating" title={derived ? 'Average of the skills inside' : undefined}>
      <span className="bx-rating__bar" aria-hidden="true">
        <span style={{ width: `${Math.max(0, Math.min(1, value / 5)) * 100}%` }} />
      </span>
      <span className="bx-rating__num">
        {v}
        <span className="bx-sr"> out of 5{derived ? ', average of the skills inside' : ''}</span>
      </span>
    </span>
  );
}

function counts(index: MindIndex, node: SkillTreeNode) {
  const s = index.statsById.get(node.id);
  const bits = [s?.skills ? plural(s.skills, 'skill') : null, s?.tools ? plural(s.tools, 'tool') : null].filter(Boolean);
  return bits.join(' · ');
}

export function BodyPanel({ model, index, at, hover, onHover, onGo, headingId }: Props) {
  const part = at.part ? model.byPart.get(at.part) : undefined;
  const organ = part?.organs.find((o) => o.def.id === at.organ);
  const skill = at.skill ? index.byId.get(at.skill) : undefined;

  const hoverProps = (id: string) => ({
    onPointerEnter: () => onHover(id),
    onPointerLeave: () => onHover(null),
    onFocus: () => onHover(id),
    onBlur: () => onHover(null),
  });

  // a plain function, not a component: a component made here would remount (and drop focus) on every render
  const nodeList = (nodes: SkillTreeNode[], label: string) =>
    nodes.length ? (
      <>
        <h3 className="bx-panel__kicker">{label}</h3>
        <ul className="bx-list" role="list">
          {nodes.map((n) => {
            const st = index.statsById.get(n.id);
            return (
              <li key={n.id}>
                <button
                  type="button"
                  className={`bx-item${hover === n.id ? ' is-hover' : ''}`}
                  onClick={() => onGo({ part: at.part, organ: at.organ, skill: n.id })}
                  {...hoverProps(n.id)}
                >
                  <span className="bx-item__text">
                    <span className="bx-item__name">{n.name}</span>
                    {counts(index, n) && <span className="bx-item__meta">{counts(index, n)}</span>}
                  </span>
                  <Rating value={st?.rating ?? null} derived={st?.ratingDerived} />
                  <ChevronRight className="bx-item__go" size={20} aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      </>
    ) : null;

  /* ---------- a skill ---------- */
  if (part && skill) {
    const st = index.statsById.get(skill.id);
    const tools = index.toolsByNode.get(skill.id) ?? [];
    return (
      <div className="bx-panel__body">
        <p className="bx-panel__kicker">
          {part.def.label}
          {organ ? ` · ${organ.def.label}` : ''}
        </p>
        <h2 id={headingId} className="bx-panel__title" tabIndex={-1}>
          {skill.name}
        </h2>
        <Rating value={st?.rating ?? null} derived={st?.ratingDerived} />
        {skill.description && <p className="bx-panel__text">{skill.description}</p>}
        {counts(index, skill) && <p className="bx-panel__meta">{counts(index, skill)}</p>}
        {nodeList(skill.children, 'Inside')}
        {tools.length > 0 && (
          <>
            <h3 className="bx-panel__kicker">Tools</h3>
            <ul className="bx-tools" role="list">
              {tools.map((t) => (
                <li key={t.id} className="bx-tool">
                  <Wrench size={16} aria-hidden="true" />
                  <span className="bx-tool__name">{t.name}</span>
                  <Rating value={t.rating} />
                </li>
              ))}
            </ul>
          </>
        )}
        {!skill.children.length && !tools.length && !skill.description && (
          <p className="bx-panel__meta">Nothing more is listed under this skill yet.</p>
        )}
      </div>
    );
  }

  /* ---------- a part or an organ ---------- */
  if (part) {
    const nodes = nodesAt(part, at.organ);
    const showOrgans = !at.organ && part.organs.length > 1;
    return (
      <div className="bx-panel__body">
        <p className="bx-panel__kicker">{organ && !part.autoOrgan ? part.def.label : part.def.role}</p>
        <h2 id={headingId} className="bx-panel__title" tabIndex={-1}>
          {organ && !part.autoOrgan ? organ.def.label : part.def.label}
          <span className="bx-panel__group"> · {part.root.name}</span>
        </h2>
        <p className="bx-panel__text">
          {organ ? organ.def.role : part.def.role}.{' '}
          {part.def.id === 'head'
            ? 'Inside the head is the brain: every region is one way I think. Pick a region, or a name below.'
            : showOrgans
              ? 'Inside the chest: pick an organ to see what it holds.'
              : 'Pick a skill to see what is inside it and the tools I use.'}
        </p>
        {part.root.description && !organ && <p className="bx-panel__meta">{part.root.description}</p>}
        {showOrgans && (
          <>
            <h3 className="bx-panel__kicker">Organs</h3>
            <ul className="bx-list" role="list">
              {part.organs.map((o) => (
                <li key={o.def.id}>
                  <button
                    type="button"
                    className={`bx-item${hover === o.def.id ? ' is-hover' : ''}`}
                    onClick={() => onGo({ part: part.def.id, organ: o.def.id, skill: null })}
                    {...hoverProps(o.def.id)}
                  >
                    <span className="bx-item__text">
                      <span className="bx-item__name">{o.def.label}</span>
                      <span className="bx-item__meta">
                        {o.def.role} · {o.nodes.map((n) => n.name).join(', ')}
                      </span>
                    </span>
                    <ChevronRight className="bx-item__go" size={20} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
        {nodeList(nodes, part.def.id === 'head' ? 'Brain regions' : 'Skills')}
      </div>
    );
  }

  /* ---------- the whole body ---------- */
  return (
    <div className="bx-panel__body">
      <p className="bx-panel__kicker">Whole body</p>
      <h2 id={headingId} className="bx-panel__title" tabIndex={-1}>
        {plural(index.totals.skills, 'skill')}, {plural(index.totals.tools, 'tool')}
      </h2>
      <p className="bx-panel__text">Every part of me holds one group of skills. Tap a part, or pick one here.</p>
      <ul className="bx-list" role="list">
        {model.parts.map((p) => (
          <li key={p.def.id}>
            <button
              type="button"
              className={`bx-item${hover === p.def.id ? ' is-hover' : ''}`}
              onClick={() => onGo({ part: p.def.id, organ: null, skill: null })}
              {...hoverProps(p.def.id)}
            >
              <span className="bx-item__text">
                <span className="bx-item__name">
                  {p.def.label} <span className="bx-item__group">· {p.root.name}</span>
                </span>
                <span className="bx-item__meta">
                  {p.def.role} · {counts(index, p.root)}
                </span>
              </span>
              <Rating value={index.statsById.get(p.root.id)?.rating ?? null} derived={index.statsById.get(p.root.id)?.ratingDerived} />
              <ChevronRight className="bx-item__go" size={20} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      {model.unmapped.length > 0 && (
        <p className="bx-panel__meta">
          Also in the skill map: {model.unmapped.map((r) => r.name).join(', ')} (see the classic brain view).
        </p>
      )}
    </div>
  );
}

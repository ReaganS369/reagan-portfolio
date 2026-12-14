/** @format */

'use client';

// The case-study tab row (Dec 2026, same behaviour as the heart page's tabs):
// icon + name in equal columns on one line, never scrolling. A name may wrap
// to two lines; when even that won't fit, the inactive tabs show their icon
// only (name as accessible name + tooltip) and the active tab icon + name.

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import {
  BadgeCheck,
  BookOpen,
  Box,
  Boxes,
  Building2,
  ClipboardList,
  Clapperboard,
  Code,
  Eye,
  FileCode,
  Film,
  Gamepad2,
  Gauge,
  Glasses,
  Layers,
  Lightbulb,
  ListChecks,
  Network,
  Palette,
  PersonStanding,
  Shapes,
  ShieldCheck,
  Target,
  UserCheck,
  Users,
  Workflow,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import './case-tabs.css';

/** An icon per chapter name; unknown names fall back by position. */
const ICONS: Record<string, LucideIcon> = {
  'The idea': Lightbulb,
  'How it works': Workflow,
  'How it is built': Code,
  'How it would work': Eye,
  'The game': Gamepad2,
  'Gameplay loop': Gamepad2,
  'Team rules': Users,
  'Built in Unity': Boxes,
  'Team and credits': Users,
  'Model overview': Box,
  'Materials and baking': Palette,
  'Animation and export': Film,
  Features: ListChecks,
  Concept: Lightbulb,
  'Privacy first': ShieldCheck,
  'The reel': Clapperboard,
  Disciplines: Shapes,
  Pipeline: Film,
  'Scope and deliverables': ClipboardList,
  'Scripting and templates': FileCode,
  'Batch architecture': Layers,
  'Pipeline overview': Workflow,
  'Facade structuring': Building2,
  '3D procedural integration': Box,
  'Role and deliverables': UserCheck,
  'Visual standards': Palette,
  'Release QA workflow': BadgeCheck,
  'Project scope': Target,
  'Character systems': PersonStanding,
  'Blueprints and networking': Network,
  '3D production scope': Box,
  Optimisation: Gauge,
  'Interactive VR': Glasses,
  // SystemStar case studies
  'The goal': Target,
  'The builder': Wrench,
  'Tools and next steps': Wrench,
  'The job': ClipboardList,
  Rules: ListChecks,
  'Built with': Code,
  'The problem': Lightbulb,
  'The four phases': Layers,
  'Ground rules': ShieldCheck,
};
const FALLBACK: LucideIcon[] = [BookOpen, Layers, Code];

/** A name's narrowest width (its longest word), also while it is hidden. */
let canvas: CanvasRenderingContext2D | null = null;
function minLabelWidth(tab: HTMLElement) {
  const label = tab.querySelector<HTMLElement>('.pj-tab__label');
  const text = label?.textContent ?? '';
  canvas ??= document.createElement('canvas').getContext('2d');
  if (!canvas) return label?.scrollWidth ?? 0;
  const cs = getComputedStyle(tab);
  canvas.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  const ls = parseFloat(cs.letterSpacing) || 0;
  return Math.ceil(Math.max(...text.split(/\s+/).map((w) => canvas!.measureText(w).width + ls * w.length)));
}

export function CaseTabs({
  labels,
  active,
  onSelect,
  base,
  ariaLabel,
}: {
  labels: string[];
  active: number;
  onSelect: (i: number) => void;
  base: string;
  ariaLabel: string;
}) {
  const [compact, setCompact] = useState(false);
  const listRef = useRef<HTMLDivElement | null>(null);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const n = labels.length;

  // icon-only inactive tabs when any name won't fit its column, even on two lines
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const fit = () => {
      const col = list.clientWidth / n;
      const need = Math.max(
        ...[...list.querySelectorAll<HTMLElement>('.pj-tab')].map((tab) => {
          const cs = getComputedStyle(tab);
          const icon = tab.querySelector('svg')?.getBoundingClientRect().width ?? 0;
          return (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0) + icon + (parseFloat(cs.columnGap) || 0) + minLabelWidth(tab);
        }),
      );
      setCompact(need > col);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(list);
    return () => ro.disconnect();
  }, [n]);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    let next = active;
    if (e.key === 'ArrowRight') next = (active + 1) % n;
    else if (e.key === 'ArrowLeft') next = (active - 1 + n) % n;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = n - 1;
    else return;
    e.preventDefault();
    onSelect(next);
    refs.current[next]?.focus();
  };

  return (
    <div
      ref={listRef}
      className={`pj-tabs pj-tabs--fit${compact ? ' is-compact' : ''}`}
      style={{
        gridTemplateColumns: compact
          ? labels.map((_, i) => (i === active ? 'auto' : 'minmax(min-content, 1fr)')).join(' ')
          : `repeat(${n}, minmax(0, 1fr))`,
      }}
      role="tablist"
      aria-label={ariaLabel}
      onKeyDown={onKey}
    >
      {labels.map((label, i) => {
        const Icon = ICONS[label] ?? FALLBACK[i % FALLBACK.length];
        return (
          <button
            key={label}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${base}-t${i}`}
            aria-selected={i === active}
            aria-controls={`${base}-p`}
            aria-label={label}
            title={compact && i !== active ? label : undefined}
            tabIndex={i === active ? 0 : -1}
            className="pj-tab"
            onClick={() => onSelect(i)}
          >
            <Icon className="pj-tab__icon" aria-hidden="true" focusable="false" />
            <span className="pj-tab__label">{label}</span>
          </button>
        );
      })}
    </div>
  );
}

'use client';

import { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import './credits-dropdown.css';

export type CreditItem = {
  label: string;
  value: string;
  href?: string;
  links?: { label: string; href: string }[];
  todo?: boolean;
};

/**
 * Compact, collapsed-by-default "Credits & sources" for the 3D hero's left
 * column (under "What we did"). Same data shape as `project.model.credits`.
 * `todo` credits are unconfirmed: shown only in development.
 */
export function CreditsDropdown({
  credits,
  role,
  defaultOpen = false,
  className = '',
}: {
  credits: CreditItem[];
  /** Optional role line, shown first like ModelCredits does. */
  role?: string;
  defaultOpen?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const uid = useId();
  const panelId = `${uid}-credits`;
  const showTodo = process.env.NODE_ENV !== 'production';
  const items: CreditItem[] = [
    ...(role ? [{ label: 'Role', value: `Reagan Sagolsem · ${role}` }] : []),
    ...credits,
  ].filter((c) => !c.todo || showTodo);
  if (items.length === 0) return null;

  return (
    <div className={`cd${open ? ' is-open' : ''} ${className}`.trim()}>
      <button
        type="button"
        className="cd__toggle"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="cd__label">Credits &amp; sources</span>
        <ChevronDown className="cd__chev" size={16} aria-hidden="true" />
      </button>
      <div id={panelId} className="cd__panel" role="region" aria-label="Credits & sources" inert={!open}>
        <div className="cd__clip">
          <dl className="cd__list">
            {items.map((c) => (
              <div key={c.label} className={`cd__row${c.todo ? ' is-todo' : ''}`}>
                <dt>{c.label}</dt>
                <dd>
                  {c.href ? (
                    <a href={c.href} target="_blank" rel="noopener noreferrer">
                      {c.value}
                    </a>
                  ) : (
                    c.value
                  )}
                  {c.links?.length ? (
                    <ul className="cd__links">
                      {c.links.map((l) => (
                        <li key={l.href}>
                          <a href={l.href} target="_blank" rel="noopener noreferrer">
                            {l.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {c.todo && <span className="cd__flag">to confirm · dev only</span>}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}

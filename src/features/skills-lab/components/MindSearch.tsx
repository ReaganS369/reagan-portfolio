/** @format */

'use client';

import { useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Search, X } from 'lucide-react';
import { searchMind, type MindIndex, type MindSearchEntry } from '@/src/features/brain-skills/lib/mindIndex';

/**
 * Finds any skill or tool by name. Picking a result jumps the explorer to it
 * (a tool opens the skill it belongs to); the explorer zooms through the
 * parents on the way.
 */
export function MindSearch({
  index,
  onPick,
}: {
  index: MindIndex | null;
  onPick: (entry: MindSearchEntry) => void;
}) {
  const listId = useId();
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(0);

  const results = useMemo(() => (index ? searchMind(index, query) : []), [index, query]);
  const typed = query.trim().length > 0;
  const showList = open && typed;
  const at = Math.min(cursor, Math.max(0, results.length - 1));

  const pick = (entry: MindSearchEntry) => {
    onPick(entry);
    setQuery('');
    setOpen(false);
    input.current?.blur();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (results.length === 0) return;
      setOpen(true);
      setCursor((at + (e.key === 'ArrowDown' ? 1 : results.length - 1)) % results.length);
    } else if (e.key === 'Enter') {
      if (showList && results[at]) {
        e.preventDefault();
        pick(results[at]);
      }
    } else if (e.key === 'Escape') {
      // Esc belongs to the box while it holds something; otherwise it steps the explorer back.
      if (typed || open) {
        e.preventDefault();
        setQuery('');
        setOpen(false);
      }
    }
  };

  return (
    <div className="sl-search">
      <div className="sl-search__field">
        <Search className="sl-search__icon" size={15} aria-hidden="true" />
        <input
          ref={input}
          type="text"
          className="sl-search__input"
          placeholder="Find a skill or a tool"
          autoComplete="off"
          spellCheck={false}
          disabled={!index}
          value={query}
          role="combobox"
          aria-label="Search skills and tools"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showList && results[at] ? `${listId}-${at}` : undefined}
          onChange={(e) => {
            setQuery(e.target.value);
            setCursor(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={onKeyDown}
        />
        {typed && (
          <button
            type="button"
            className="sl-search__clear"
            aria-label="Clear search"
            // keep the focus in the box
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              setQuery('');
              input.current?.focus();
            }}
          >
            <X size={14} aria-hidden="true" />
          </button>
        )}
      </div>

      <ul id={listId} className="sl-search__list" role="listbox" aria-label="Matches" hidden={!showList}>
        {showList && results.length === 0 && (
          <li className="sl-search__none" role="presentation">
            Nothing in the map is called “{query.trim()}”.
          </li>
        )}
        {showList &&
          results.map((entry, i) => (
            <li
              key={`${entry.kind}-${entry.toolId ?? entry.nodeId}`}
              id={`${listId}-${i}`}
              className={`sl-search__option${i === at ? ' is-active' : ''}`}
              role="option"
              aria-selected={i === at}
              // mousedown, so the pick lands before the input's blur closes the list
              onMouseDown={(e) => {
                e.preventDefault();
                pick(entry);
              }}
              onMouseEnter={() => setCursor(i)}
            >
              <span className={`sl-search__kind sl-search__kind--${entry.kind}`}>{entry.kind}</span>
              <span className="sl-search__name">{entry.name}</span>
              <span className="sl-search__path">{entry.path.length ? entry.path.join(' / ') : 'Top level'}</span>
            </li>
          ))}
      </ul>
    </div>
  );
}

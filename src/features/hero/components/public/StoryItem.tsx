/** @format */

'use client';

import { useRef } from 'react';
import Link from 'next/link';


interface StoryItemProps {
  label: string;
  shortLabel: string;
  href: string;
  /** Slot position 0-3, which staggers this label's turn in the dock swap. */
  itemIndex: number;
  /** A repeat of a label already in the bar: visual only, so keyboard and
   *  screen-reader users meet each destination once. */
  decorative?: boolean;
}

export function StoryItem({
  label,
  shortLabel,
  href,
  itemIndex,
  decorative = false,
}: StoryItemProps) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const chars = shortLabel.split('');
  // Responsive stagger: entrance 50ms + 25ms per char + 180ms buffer
  const magnetDelay = 50 + (chars.length - 1) * 25 + 180;

  function handleLeave() {
    if (timerRef.current) clearTimeout(timerRef.current);
  }

  return (
    <Link
      href={href}
      className="story-item"
      tabIndex={decorative ? -1 : undefined}
      aria-hidden={decorative || undefined}
      onMouseLeave={handleLeave}
      style={
        {
          '--glow-delay': `${magnetDelay}ms`,
          '--item-index': itemIndex,
        } as React.CSSProperties
      }
    >
      <span className="story-item__long">
        <span className="story-item__label-hero">{label}</span>
        <span className="story-item__label-docked">{shortLabel}</span>
      </span>
      <span className="story-item__short">
        <span className="story-item__chars">
          <span className="story-item__glow" aria-hidden="true">
            <span className="story-item__glow-blob" />
          </span>
          {chars.map((char, i) => (
            <span
              key={i}
              className="story-item__char"
              style={{ '--char-index': i } as React.CSSProperties}
            >
              {char}
            </span>
          ))}
        </span>
      </span>
    </Link>
  );
}

/** @format */

'use client';

import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { EASE } from '@/src/lib/motion';
import './section-head.css';

export interface SectionHeadProps {
  /** Two-digit section index, e.g. "01", drawn as a faint watermark number
   *  hanging off the end of the title, its left quarter under the last
   *  letters. Omit for page openers. */
  index?: string;
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode;
  /** id of the visible h2, for the section's `aria-labelledby`. */
  id?: string;
  /** Heading level: h2 for sections, h1 when the header opens the page. */
  as?: 'h1' | 'h2';
  /**
   * - `display`: large title (homepage sections, page openers)
   * - `rule`: content-page header with a hairline rule under it (/origin, /builds)
   * - `bare`: `rule` without the rule, for headers that sit beside their content
   * - `stacked`: small, stacked and rule-terminated — the Journey frame
   */
  variant?: 'display' | 'rule' | 'bare' | 'stacked';
  /** Right-aligned slot on the header row. */
  aside?: ReactNode;
  /** Scroll-in reveal. Off for headers that are animated by their parent. */
  reveal?: boolean;
  className?: string;
}

/** The one section header every section on every page uses: rule +
 *  eyebrow, title, optional lead, with a big faint index tucked behind the
 *  end of the title (the project pages' BlockHead look). */
export function SectionHead({
  index,
  eyebrow,
  title,
  lead,
  id,
  as: Tag = 'h2',
  variant = 'display',
  aside,
  reveal = false,
  className,
}: SectionHeadProps) {
  const classes = ['sh', `sh--${variant}`, index ? 'sh--ghost' : null, className].filter(Boolean).join(' ');
  const body = (
    <>
      <div className="sh__text">
        <p className="sh__eyebrow">
          <span className="sh__rule" aria-hidden="true" />
          <span className="sh__label">{eyebrow}</span>
        </p>
        <Tag id={id} className="sh__title">
          {title}
          {index && (
            <span className="sh__ghost-anchor" aria-hidden="true">
              <span className="sh__ghost">{index}</span>
            </span>
          )}
        </Tag>
        {lead && <p className="sh__lead">{lead}</p>}
      </div>
      {aside && <div className="sh__aside">{aside}</div>}
    </>
  );

  if (!reveal) return <header className={classes}>{body}</header>;
  return (
    <motion.header
      className={classes}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, ease: EASE }}
    >
      {body}
    </motion.header>
  );
}

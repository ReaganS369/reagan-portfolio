/** @format */

import type { ReactNode } from 'react';
import '@/src/components/site/section-head.css';

/**
 * Section header on project pages, in Origin's SectionHead style (rule,
 * label, title) using the shared section-head.css, plus a faint watermark
 * number. The number is a CSS counter (project.css), so sections are numbered
 * in page order whichever template, the shell or the comments drew them. It
 * hangs off a zero-size anchor after the title's last word, with that word
 * covering its left quarter, and is absolutely positioned, so it adds
 * nothing to the layout (same as SectionHead's .sh__ghost). The pj-block__*
 * classes stay for the "On this page" index and existing hooks.
 */
export function BlockHead({ kicker, title, id, aside }: { kicker?: string; title: ReactNode; id?: string; aside?: ReactNode }) {
  return (
    <header className={['pj-block__head', 'sh', 'sh--bare', aside ? 'pj-block__head--row' : null].filter(Boolean).join(' ')}>
      <div className="sh__text">
        <p className="sh__eyebrow">
          <span className="sh__rule" aria-hidden="true" />
          {kicker && <span className="sh__label pj-block__kicker">{kicker}</span>}
        </p>
        <h2 className="sh__title pj-block__title" id={id}>
          {title}
          <span className="sh__ghost-anchor" aria-hidden="true">
            <span className="pj-block__num" />
          </span>
        </h2>
      </div>
      {aside && <div className="sh__aside">{aside}</div>}
    </header>
  );
}

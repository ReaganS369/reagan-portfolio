/** @format */

import './page-intro.css';

interface PageIntroProps {
  eyebrow: string;
  title: string;
  description?: string;
  /** oversized ghost word behind the title — defaults to the title's first word */
  ghost?: string;
}

/**
 * The opening of an inner page (eyebrow, title, description, ghost word).
 * The entrance (fade + rise, staggered) is plain CSS (page-intro.css), with
 * the same timings and curve the motion/react version had: CSS runs from the
 * first paint, so the title (the page's LCP) never waits for the JS bundle
 * to download and hydrate (docs/PERFORMANCE_RULES.md).
 */
export function PageIntro({ eyebrow, title, description, ghost }: PageIntroProps) {
  return (
    <header className="page-intro">
      <span className="page-intro__ghost" aria-hidden>
        {(ghost ?? title).split(' ')[0]}
      </span>

      {/* The pinned nav's RS monogram is the way home now. */}

      <div className="page-intro__eyebrow-row page-intro__reveal" style={{ '--pi-i': 1 } as React.CSSProperties}>
        <span className="page-intro__rule" />
        <span className="page-intro__eyebrow">{eyebrow}</span>
      </div>

      <h1 className="page-intro__title page-intro__reveal" style={{ '--pi-i': 2 } as React.CSSProperties}>
        {title}
      </h1>

      {description && (
        <p className="page-intro__description page-intro__reveal" style={{ '--pi-i': 3 } as React.CSSProperties}>
          {description}
        </p>
      )}
    </header>
  );
}

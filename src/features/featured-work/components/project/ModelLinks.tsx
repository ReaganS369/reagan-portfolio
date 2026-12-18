/** @format */

import Link from 'next/link';
import { getProjectBySlug } from '../../data/projectsData';
import { buildHref } from '../../lib/buildRoutes';
import { FadeImage } from './media';

/**
 * Builds that came out of this one (a studio's case study linking to the
 * models made there), as real links with the build's own still.
 */
export function ModelLinks({ slugs }: { slugs: string[] }) {
  const items = slugs.map((s) => getProjectBySlug(s)).filter((p) => p !== undefined);
  if (items.length === 0) return null;
  return (
    <ul className={`pj-grid pj-grid--${Math.min(items.length, 3)}`} role="list">
      {items.map((p) => (
        <li key={p.slug}>
          <Link href={buildHref(p)} className="pj-mini">
            <span className="pj-mini__media">
              {p.thumbnail && <FadeImage src={p.thumbnail} alt="" sizes="(max-width: 768px) 92vw, 420px" />}
            </span>
            <span className="pj-mini__body">
              {p.statusBadge && <span className="pj-mini__kicker">{p.statusBadge}</span>}
              <span className="pj-mini__title">{p.title}</span>
              <span className="pj-mini__cat">{p.summary ?? p.category}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

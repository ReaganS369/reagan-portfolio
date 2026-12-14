/** @format */

import Link from 'next/link';
import { WORK_CATEGORIES } from '@/src/features/featured-work/data/workCategories';
import { categoryHref } from '@/src/features/featured-work/lib/buildRoutes';

/* HR-first: one glance tells a recruiter which roles Reagan fits and takes
   them straight to that discipline's builds. Built from WORK_CATEGORIES, so a
   discipline added on /builds shows up here without touching the hero. */
const SHORT_LABEL: Readonly<Record<string, string>> = {
  'game-development': 'Games',
  '3d-design': '3D',
  'xr-app-development': 'Apps & XR',
  'graphic-design': 'Design',
};

export function HeroRoleLinks() {
  return (
    <nav className="hero-role-links" aria-label="Browse work by role">
      <span className="hero-role-links__lead">Browse by role</span>
      <ul className="hero-role-links__list">
        {WORK_CATEGORIES.map((c) => (
          <li key={c.slug}>
            <Link className="hero-role-links__link" href={categoryHref(c.slug)}>
              {SHORT_LABEL[c.slug] ?? c.label}
            </Link>
          </li>
        ))}
        <li>
          <Link className="hero-role-links__link hero-role-links__link--all" href="/builds">
            All work
          </Link>
        </li>
      </ul>
    </nav>
  );
}

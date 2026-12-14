/** @format */

'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { SlotImage as Image } from '@/src/components/media/SlotImage';
import { loopSourceFor, useMediaQuality } from '@/src/lib/media/quality';
import { motion } from 'motion/react';
import { usePrefersReducedMotion } from '@/src/hooks/usePrefersReducedMotion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { SectionHead } from '@/src/components/site/SectionHead';
import { getV2Asset } from '@/src/config/v2Assets';
import { EASE } from '@/src/lib/motion';
import {
  WORK_CATEGORIES,
  getProjectsForCategory,
  getWorkCategory,
} from '../../data/workCategories';
import { ProjectMiniCard } from '../project/ProjectShell';
import { GameList } from './GameList';
import { UpcomingGames } from './UpcomingGames';
import { UPCOMING_GAMES } from '../../data/upcomingGames';
import { FadeImage } from '../project/media';
import { buildHrefFromSlug, categoryHref } from '../../lib/buildRoutes';
import { ROLES } from '../../lib/roles';
import '../../styles/work-category.css';

/** Banner art: the category key art, with its silent loop on top when the
    visitor allows motion. A pointer-follow spotlight warms it on desktop. */
function CategoryBanner({
  heroSlot,
  loopSlot,
  eyebrow,
  title,
  description,
  index,
}: {
  heroSlot: string;
  loopSlot: string;
  eyebrow: string;
  title: string;
  description: string;
  /** The discipline's number among the four (01–04). */
  index: number;
}) {
  const hero = getV2Asset(heroSlot);
  const loop = getV2Asset(loopSlot);
  const reduced = usePrefersReducedMotion();
  const { tier, known } = useMediaQuality();
  const loopSrc = loop && known ? loopSourceFor(tier, loop) : null;
  const ref = useRef<HTMLElement>(null);

  return (
    <header
      ref={ref}
      className={`wc-banner${hero ? '' : ' wc-banner--plain'}`}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse' || reduced || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        ref.current.style.setProperty('--spot-x', `${e.clientX - r.left}px`);
        ref.current.style.setProperty('--spot-y', `${e.clientY - r.top}px`);
        ref.current.style.setProperty('--spot-o', '1');
      }}
      onPointerLeave={() => ref.current?.style.setProperty('--spot-o', '0')}
    >
      {hero && (
        <div className="wc-banner__art" aria-hidden="true">
          <FadeImage src={hero.src} alt="" sizes="100vw" priority />
          {loop && loopSrc && !reduced && (
            <video className="wc-banner__loop" src={loopSrc} poster={loop.poster ?? hero.src} autoPlay muted loop playsInline preload="none" />
          )}
        </div>
      )}
      <span className="wc-banner__spot" aria-hidden="true" />
      <div className="wc-banner__text">
        <Link href="/builds" className="wc-banner__back">
          <ArrowLeft size={16} aria-hidden="true" /> All work
        </Link>
        <motion.p
          className="sh__eyebrow"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
        >
          <span className="sh__rule" aria-hidden="true" />
          <span className="sh__num">{String(index).padStart(2, '0')}</span>
          <span className="sh__slash" aria-hidden="true">/</span>
          <span className="sh__label">{eyebrow}</span>
        </motion.p>
        <motion.h1
          className="wc-banner__title"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.08, ease: EASE }}
        >
          {title}
        </motion.h1>
        <motion.p
          className="wc-banner__desc"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.16, ease: EASE }}
        >
          {description}
        </motion.p>
      </div>
    </header>
  );
}

/**
 * /builds/[category] — one discipline: banner, its projects (in the
 * discipline template's card style), an optional gallery, and the way across
 * to the other three.
 */
export function WorkCategoryPage({ slug }: { slug: string }) {
  const category = getWorkCategory(slug);
  if (!category) return null;

  const projects = getProjectsForCategory(category);
  const others = WORK_CATEGORIES.filter((c) => c.slug !== category.slug);
  // Planned games get their own block on the games page; it shifts the section numbers after it.
  const showUpcoming = category.discipline === 'game' && UPCOMING_GAMES.length > 0;
  const afterProjects = showUpcoming ? 3 : 2;

  return (
    <div className="wc">
      <CategoryBanner
        heroSlot={category.heroSlot}
        loopSlot={category.loopSlot}
        eyebrow={category.title}
        title={category.label}
        description={category.description}
        index={WORK_CATEGORIES.indexOf(category) + 1}
      />

      <div className="wc__body">
        {/* Recruiters: the same work, sorted by the role they are hiring for. */}
        <nav className="wc-roles" aria-label="Browse all work by role">
          <span className="wc-roles__label">Hiring for a role?</span>
          <ul className="wc-roles__list">
            {ROLES.filter((r) => r.id !== 'all').map((r) => (
              <li key={r.id}>
                <Link href={`/builds?role=${r.id}#catalog`} className="wc-roles__link">
                  {r.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <section className="wc__section" aria-labelledby="wc-projects">
          <SectionHead
            index="01"
            eyebrow={`${projects.length} ${projects.length === 1 ? 'project' : 'projects'}`}
            title="What I've built"
            id="wc-projects"
            variant="rule"
            reveal
          />
          {projects.length > 0 && category.discipline === 'game' ? (
            <GameList projects={projects} />
          ) : projects.length > 0 ? (
            <ul className="wc__grid">
              {projects.map((project) => (
                <li key={project.slug}>
                  <ProjectMiniCard project={project} kicker={project.statusBadge} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="wc__empty">Projects for this discipline are on their way.</p>
          )}
        </section>

        {showUpcoming && (
          <section className="wc__section" aria-labelledby="wc-upcoming">
            <SectionHead
              index="02"
              eyebrow={`${UPCOMING_GAMES.length} planned`}
              title="In the works"
              id="wc-upcoming"
              variant="rule"
              reveal
            />
            <UpcomingGames />
          </section>
        )}

        {category.gallery?.map((group, gi) => (
          <section key={group.heading} className="wc__section" aria-labelledby={`wc-gallery-${gi}`}>
            <SectionHead
              index={String(gi + afterProjects).padStart(2, '0')}
              eyebrow="Gallery"
              title={group.heading}
              id={`wc-gallery-${gi}`}
              variant="rule"
              reveal
            />
            <ul className="wc__tiles">
              {group.items.map((item) => (
                <li key={item.src}>
                  <Link href={item.slug ? buildHrefFromSlug(item.slug) : '/builds'} className={`wc__tile wc__tile--${item.fit ?? 'cover'}`}>
                    <span className="wc__tile-media">
                      <Image src={item.src} alt="" fill sizes="(max-width: 640px) 46vw, 300px" className="wc__tile-img" />
                    </span>
                    <span className="wc__tile-label">{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <nav className="wc__section" aria-labelledby="wc-more">
          <SectionHead
            index={String((category.gallery?.length ?? 0) + afterProjects).padStart(2, '0')}
            eyebrow="Keep going"
            title="The other crafts"
            id="wc-more"
            variant="rule"
            reveal
          />
          <ul className="wc__others">
            {others.map((c) => {
              const art = getV2Asset(c.heroSlot);
              return (
                <li key={c.slug}>
                  <Link href={categoryHref(c.slug)} className="wc__other">
                    {art && (
                      <span className="wc__other-art" aria-hidden="true">
                        <FadeImage src={art.src} alt="" sizes="(max-width: 768px) 92vw, 420px" />
                      </span>
                    )}
                    <span className="wc__other-label">{c.label}</span>
                    <ArrowRight size={18} aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );
}

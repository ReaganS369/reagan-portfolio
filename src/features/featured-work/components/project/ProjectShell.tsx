/** @format */

'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { SectionIndex } from './SectionIndex';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { ArrowLeft, ArrowRight, Download, ExternalLink, PenTool } from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import { GitHubIcon, YouTubeIcon } from '@/src/components/icons/BrandIcons';
import { CommentsProvider, ProjectComments } from '@/src/features/comments';
import { DISCIPLINE_LABEL, type ProjectItem, type ProjectLink } from '../../data/projectsData';
import { getCategoryForDiscipline } from '../../data/workCategories';
import { getCardImage, getCover } from '../../lib/projectMedia';
import { buildHref, categoryHref } from '../../lib/buildRoutes';
import { FadeImage, TypographicCover } from './media';
import { ModelBuildHero } from './templates';
import { useTiltHandlers } from '@/src/components/effects/Tilt';
import './project.css';

/* ---------- links bar ---------- */

function linkIcon(link: ProjectLink) {
  const h = link.href.toLowerCase();
  if (link.download) return <Download />;
  if (h.includes('github.com')) return <GitHubIcon />;
  if (h.includes('youtube.com') || h.includes('youtu.be')) return <YouTubeIcon />;
  if (h.includes('figma.com')) return <PenTool />;
  return <ExternalLink />;
}

function LinksBar({ links }: { links: ProjectLink[] }) {
  if (links.length === 0) return null;
  return (
    <div className="pj-links">
      {links.map((link) =>
        link.download ? (
          <Button
            key={link.href}
            href={link.href}
            external={false}
            download
            variant={link.primary ? 'primary' : 'secondary'}
            icon={linkIcon(link)}
          >
            {link.label}
          </Button>
        ) : (
          <Button
            key={link.href}
            href={link.href}
            external
            variant={link.primary ? 'primary' : 'secondary'}
            icon={linkIcon(link)}
          >
            {link.label}
          </Button>
        ),
      )}
    </div>
  );
}

/* ---------- case-study tabs (roving tabindex) ---------- */

function CaseStudy({ project }: { project: ProjectItem }) {
  const tabs = project.caseStudy
    ? [project.caseStudy.overview, project.caseStudy.design, project.caseStudy.implementation].filter(Boolean)
    : [];
  const [active, setActive] = useState(0);
  const base = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  if (tabs.length === 0) return null;

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    let next = active;
    if (e.key === 'ArrowRight') next = (active + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') next = (active - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabs.length - 1;
    else return;
    e.preventDefault();
    setActive(next);
    refs.current[next]?.focus();
  };
  const tab = tabs[active];
  const sections = tab.content.sections.filter(
    (s) => s.body || s.bullets?.length || s.codeBlock?.length || s.gridItems?.length || s.stats?.length,
  );

  return (
    <section className="pj-block pj-case" aria-labelledby={`${base}-h`}>
      <header className="pj-block__head">
        <p className="pj-block__kicker">Case study</p>
        <h2 className="pj-block__title" id={`${base}-h`}>
          How it was built
        </h2>
      </header>
      <div className="pj-tabs" role="tablist" aria-label="Case study chapters" onKeyDown={onKey}>
        {tabs.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${base}-t${i}`}
            aria-selected={i === active}
            aria-controls={`${base}-p`}
            tabIndex={i === active ? 0 : -1}
            className="pj-tab"
            onClick={() => setActive(i)}
          >
            {t.label.replace(/^\d+\s*—\s*/, '')}
          </button>
        ))}
      </div>
      <div className="pj-tabpanel" role="tabpanel" id={`${base}-p`} aria-labelledby={`${base}-t${active}`} tabIndex={0}>
        {sections.map((sec) => (
          <div key={sec.title} className="pj-case__sec">
            <h3 className="pj-case__title">{sec.title}</h3>
            {sec.body && <p className="pj-prose">{sec.body}</p>}
            {sec.bullets && sec.bullets.length > 0 && (
              <ul className="pj-list">
                {sec.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            )}
            {sec.gridItems && sec.gridItems.length > 0 && (
              <ul className="pj-grid pj-grid--3">
                {sec.gridItems.map((g) => (
                  <li key={g.title} className="pj-card">
                    <h4 className="pj-card__title">{g.title}</h4>
                    <p className="pj-card__body">{g.description}</p>
                  </li>
                ))}
              </ul>
            )}
            {sec.stats && sec.stats.length > 0 && (
              <dl className="pj-metrics">
                {sec.stats.map((s) => (
                  <div key={s.label} className="pj-metric">
                    <dt>{s.label}</dt>
                    <dd>{s.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {sec.codeBlock && sec.codeBlock.length > 0 && (
              <pre className="pj-code">
                <code>{sec.codeBlock.join('\n')}</code>
              </pre>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- small project card (related strip, prev/next) ---------- */

export function ProjectMiniCard({ project, kicker }: { project: ProjectItem; kicker?: string }) {
  const img = getCardImage(project);
  const tilt = useTiltHandlers();
  return (
    <Link href={buildHref(project)} className="pj-mini tilt" {...tilt}>
      <span className="pj-mini__media">
        {img ? (
          <FadeImage src={img.src} alt="" sizes="(max-width: 768px) 92vw, 420px" fit={img.src === project.logo ? 'contain' : 'cover'} />
        ) : (
          <TypographicCover title={project.shortTitle ?? project.title} discipline={project.discipline} compact />
        )}
      </span>
      <span className="pj-mini__body">
        {kicker && <span className="pj-mini__kicker">{kicker}</span>}
        <span className="pj-mini__title">{project.title}</span>
        <span className="pj-mini__cat">{project.category}</span>
      </span>
    </Link>
  );
}

/* ---------- scroll progress (thin bar under the nav) ---------- */

function ScrollProgress() {
  const reduced = useReducedMotion();
  // The page scrolls on <body> (overflow: hidden auto), not the window.
  const body = useRef<HTMLElement | null>(null);
  useEffect(() => {
    body.current = document.body;
  }, []);
  const { scrollYProgress } = useScroll({ container: body });
  const smooth = useSpring(scrollYProgress, { stiffness: 220, damping: 32, mass: 0.3 });
  return <motion.div className="pj-progress" style={{ scaleX: reduced ? scrollYProgress : smooth }} aria-hidden="true" />;
}

/* ---------- keyboard shortcuts: ← / → projects, Esc → /builds ---------- */

function useProjectShortcuts(prevHref: string, nextHref: string) {
  const router = useRouter();
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest('input, textarea, select, [contenteditable="true"], [role="tablist"], [role="slider"], [role="radiogroup"], .pj-film__strip')) return;
      if (document.querySelector('[aria-modal="true"]')) return;
      if (e.key === 'ArrowLeft') router.push(prevHref);
      else if (e.key === 'ArrowRight') router.push(nextHref);
      else if (e.key === 'Escape') router.push('/builds');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [router, prevHref, nextHref]);
}

/* ---------- the shell ---------- */

export function ProjectShell({
  project,
  prev,
  next,
  related,
  hero,
  children,
}: {
  project: ProjectItem;
  prev: ProjectItem;
  next: ProjectItem;
  related: ProjectItem[];
  /** The template's own hero visual (the live product, gameplay…). Without
      one the shell shows the project's cover. */
  hero?: ReactNode;
  children: ReactNode;
}) {
  useProjectShortcuts(buildHref(prev), buildHref(next));
  const moreRelated = related.filter((p) => p.slug !== prev.slug && p.slug !== next.slug);
  const cover = getCover(project);
  const category = getCategoryForDiscipline(project.discipline);
  const label = DISCIPLINE_LABEL[project.discipline];
  const meta = [
    project.meta?.role && { k: 'Role', v: project.meta.role },
    project.meta?.year && { k: 'When', v: project.meta.year },
    project.meta?.platform && { k: 'Platform', v: project.meta.platform },
    project.technologies?.length && { k: 'Stack', v: project.technologies.slice(0, 4).join(' · ') },
  ].filter(Boolean) as { k: string; v: string }[];

  return (
    <CommentsProvider targetId={project.slug} targetTitle={project.title}>
      <ScrollProgress />
      <article className={`pj pj--${project.discipline}`}>
        <nav className="pj-crumbs" aria-label="Breadcrumb">
          <Link href="/builds" className="pj-crumbs__back">
            <ArrowLeft size={16} aria-hidden="true" /> All builds
          </Link>
          <span className="pj-crumbs__sep" aria-hidden="true">/</span>
          <Link href={categoryHref(category.slug)} className="pj-crumbs__link">
            {category.label}
          </Link>
          {/* Shortcuts stay; no visible chip (Reagan, Dec 2026). */}
          <span className="sr-only">Keyboard: left and right arrows open the previous and next project; Escape returns to all builds.</span>
        </nav>

        {project.modelUrl ? (
          // Builds with a live model: tag + title + model as one piece.
          <ModelBuildHero project={project} links={<LinksBar links={project.links} />} />
        ) : (
        <header className="pj-hero">
          <div className="pj-hero__text">
            <div className="pj-pills">
              <span className="pj-pill">{project.category}</span>
              {/* 3D builds show only their category tag (Reagan, Dec 2026). */}
              {project.discipline !== '3d' && (
                <span className={`pj-pill pj-pill--status pj-pill--${project.statusType ?? 'dev'}`}>
                  <span className="pj-pill__dot" aria-hidden="true" />
                  {project.statusBadge}
                </span>
              )}
            </div>
            <div className="pj-title-row">
              {project.logo && (
                <span className="pj-logo">
                  <Image src={project.logo} alt="" width={56} height={56} />
                </span>
              )}
              <h1 className="pj-title">{project.title}</h1>
            </div>
            <p className="pj-pitch">{project.description}</p>
            {meta.length > 0 && (
              <dl className="pj-meta">
                {meta.map((m) => (
                  <div key={m.k} className="pj-meta__item">
                    <dt>{m.k}</dt>
                    <dd>{m.v}</dd>
                  </div>
                ))}
              </dl>
            )}
            <LinksBar links={project.links} />
          </div>
          {hero ?? (
            <div className="pj-hero__media">
              {cover ? (
                <FadeImage src={cover.src} alt={cover.alt} sizes="(max-width: 960px) 92vw, 640px" priority />
              ) : (
                <TypographicCover title={project.title} discipline={project.discipline} kicker={project.category} />
              )}
            </div>
          )}
        </header>
        )}

        <SectionIndex />

        {children}

        <CaseStudy project={project} />

        <ProjectComments />

        <nav className="pj-prevnext" aria-label={`More ${label}`}>
          <ProjectMiniCard project={prev} kicker={`← Previous · ${label}`} />
          <ProjectMiniCard project={next} kicker={`Next · ${label} →`} />
        </nav>

        {/* Only the projects prev/next don't already show: in a small
            discipline the grid used to repeat the same two cards (Round 3). */}
        {/* Always ends on a clear way on: the rest of the category, and all builds. */}
        <section className="pj-block pj-related" aria-labelledby="pj-related-h">
            <header className="pj-block__head pj-block__head--row">
              <div>
                <p className="pj-block__kicker">Keep exploring</p>
                <h2 className="pj-block__title" id="pj-related-h">
                  More {label}
                </h2>
              </div>
              <Button href={categoryHref(category.slug)} variant="link" iconEnd={<ArrowRight />}>
                All {label}
              </Button>
            </header>
            {moreRelated.length > 0 && (
              <div className="pj-grid pj-grid--3">
                {moreRelated.map((p) => (
                  <ProjectMiniCard key={p.slug} project={p} />
                ))}
              </div>
            )}
            <div className="pj-links pj-related__more">
              <Button href={categoryHref(category.slug)} variant="secondary" iconEnd={<ArrowRight />}>
                See all {category.label} builds
              </Button>
              <Button href="/builds" variant="link" iconEnd={<ArrowRight />}>
                All projects
              </Button>
            </div>
          </section>
      </article>
    </CommentsProvider>
  );
}


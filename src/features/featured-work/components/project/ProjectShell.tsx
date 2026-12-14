/** @format */

'use client';

import { useEffect, useId, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { SectionIndex } from './SectionIndex';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Download, ExternalLink, PenTool } from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import { GitHubIcon, YouTubeIcon } from '@/src/components/icons/BrandIcons';
import { CommentsProvider } from '@/src/features/comments';
import { ProjectComments } from '@/src/features/comments/ProjectComments';
import { DISCIPLINE_LABEL, type ProjectItem, type ProjectLink } from '../../data/projectsData';
import { getCategoryForDiscipline } from '../../data/workCategories';
import { getCardImage, getCover } from '../../lib/projectMedia';
import { buildHref, categoryHref } from '../../lib/buildRoutes';
import { FadeImage, TypographicCover } from './media';
import { BlockHead } from './BlockHead';
import { CaseTabs } from './CaseTabs';
import { AlsoLike } from './AlsoLike';
import { ModelBuildHero, ModelCredits } from './templates';
import { GameCredits } from './gameHero';
import { useTiltHandlers } from '@/src/components/effects/Tilt';
import './project.css';
import { CompanyArt } from './companyCase';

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
  if (tabs.length === 0) return null;

  const tab = tabs[active];
  const sections = tab.content.sections.filter(
    (s) => s.body || s.bullets?.length || s.codeBlock?.length || s.gridItems?.length || s.stats?.length,
  );

  return (
    <section className="pj-block pj-case" aria-labelledby={`${base}-h`}>
      <BlockHead kicker="Case study" title="How it was built" id={`${base}-h`} />
      <CaseTabs
        labels={tabs.map((t) => t.label.replace(/^\d+\s*—\s*/, ''))}
        active={active}
        onSelect={setActive}
        base={base}
        ariaLabel="Case study chapters"
      />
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
          project.illustration ? (
            <CompanyArt project={project} />
          ) : (
            <TypographicCover title={project.shortTitle ?? project.title} discipline={project.discipline} compact />
          )
        )}
      </span>
      <span className="pj-mini__body">
        {kicker && <span className="pj-mini__kicker">{kicker}</span>}
        <span className="pj-mini__title">{project.title}</span>
        {/* Quick facts for a scan: the role played and when; else the category. */}
        <span className="pj-mini__cat">{[project.meta?.role, project.meta?.year].filter(Boolean).join(' · ') || project.category}</span>
      </span>
    </Link>
  );
}

/* ---------- keyboard shortcuts: ← / → projects, Esc → /builds ---------- */

function useProjectShortcuts(prevHref: string, nextHref: string) {
  const router = useRouter();
  useEffect(() => {
    // Look before anything else handles the key: a pop-up's own Escape
    // handler closes it (and React removes it) before this bubbles up to
    // window, so checking only at bubble time would see nothing open and
    // leave the page as well.
    const OPEN = '[aria-modal="true"], [role="dialog"], [role="menu"]';
    let popupOpen = false;
    const onKeyCapture = () => {
      popupOpen = Boolean(document.querySelector(OPEN));
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      const blocked = popupOpen;
      popupOpen = false;
      if (blocked || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest('input, textarea, select, [contenteditable="true"], [role="tablist"], [role="slider"], [role="radiogroup"], .pj-film__strip, .pj-alsolike__track')) return;
      if (document.querySelector(OPEN)) return;
      if (e.key === 'ArrowLeft') router.push(prevHref);
      else if (e.key === 'ArrowRight') router.push(nextHref);
      else if (e.key === 'Escape') router.push('/builds');
    };
    window.addEventListener('keydown', onKeyCapture, true);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKeyCapture, true);
      window.removeEventListener('keydown', onKey);
    };
  }, [router, prevHref, nextHref]);
}

/* ---------- the shell ---------- */

export function ProjectShell({
  project,
  prev,
  next,
  hero,
  header,
  children,
}: {
  project: ProjectItem;
  prev: ProjectItem;
  next: ProjectItem;
  /** No longer drawn: the "You might also like" row picks its own. */
  related?: ProjectItem[];
  /** The template's own hero visual (the live product, gameplay…). Without
      one the shell shows the project's cover. */
  hero?: ReactNode;
  /** A template's whole hero (title included), replacing the shell's
      header: game pages use this (GameBuildHero). */
  header?: ReactNode;
  children: ReactNode;
}) {
  useProjectShortcuts(buildHref(prev), buildHref(next));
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
      <article className={`pj pj--${project.discipline}`}>
        <nav className="pj-crumbs" aria-label="Breadcrumb">
          <Link href="/builds" className="pj-crumbs__back">
            <ArrowLeft size={16} aria-hidden="true" /> All work
          </Link>
          <span className="pj-crumbs__sep" aria-hidden="true">/</span>
          <Link href={categoryHref(category.slug)} className="pj-crumbs__link">
            {category.label}
          </Link>
          {/* Shortcuts stay; no visible chip (Reagan, Dec 2026). */}
          <span className="sr-only">Keyboard: left and right arrows open the previous and next project; Escape returns to all work.</span>
        </nav>

        {project.modelUrl ? (
          // Builds with a live model: tag + title + model as one piece.
          <ModelBuildHero project={project} links={<LinksBar links={project.links} />} />
        ) : header ? (
          header
        ) : (
        <header className="pj-hero">
          <div className="pj-hero__text">
            <div className="pj-pills">
              <span className="pj-pill">{project.category}</span>
              {project.client && <span className="pj-pill">{`At ${project.client.name}`}</span>}
              {/* 3D builds show only their category tag (Reagan, Dec 2026);
                  company case studies keep their honest status. */}
              {(project.discipline !== '3d' || project.client) && (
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

        {/* Builds with a live model: credits in their own block, right above
            the comments (out of the hero, Reagan, Dec 2026). */}
        {project.modelUrl && <ModelCredits project={project} />}
        {!project.modelUrl && project.discipline === 'game' && <GameCredits project={project} />}

        <ProjectComments />

        <nav className="pj-prevnext" aria-label={`More ${label}`}>
          <ProjectMiniCard project={prev} kicker={`← Previous · ${label}`} />
          <ProjectMiniCard project={next} kicker={`Next · ${label} →`} />
        </nav>

        {/* Five rotating picks from all work, never this page or Next
            (Reagan, Dec 2026). Nothing below it. */}
        <AlsoLike project={project} next={next} />
      </article>
    </CommentsProvider>
  );
}


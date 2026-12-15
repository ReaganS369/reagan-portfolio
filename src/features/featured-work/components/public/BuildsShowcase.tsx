/** @format */

'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import type { CSSProperties, MouseEvent, PointerEvent, ReactNode, Ref } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import type { Variants } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Box,
  Download,
  ExternalLink,
  Gamepad2,
  Images,
  LayoutGrid,
  ListChecks,
  Palette,
  Smartphone,
} from 'lucide-react';
import {
  SELECTED_WORKS,
  ALL_PROJECTS,
  COMPANY_PROJECT_CARDS,
  type CompanyProjectCard,
  type ProjectItem,
} from '../../data/projectsData';
import {
  LEGACY_FILTER_TO_ROLE,
  ROLES,
  byRank,
  isMoreWork,
  matchesRole,
  quickFacts,
  type RoleFilter,
} from '../../lib/roles';
import { CompanyArt } from '../project/companyCase';
import '../../styles/builds-showcase.css';
import { EASE } from '@/src/lib/motion';
import { SectionHead } from '@/src/components/site/SectionHead';
import { getEnhancedShots } from '@/src/config/v2Assets';
import { getCardImage, getGallery, projectSlot } from '../../lib/projectMedia';
import { buildHref, buildHrefFromSlug } from '../../lib/buildRoutes';
import { FadeImage, Lightbox, TypographicCover } from '../project/media';
import { optimizedSrcSet } from '@/src/lib/optimizedImage';
import { Tilt } from '@/src/components/effects/Tilt';

const ROTATE_INTERVAL_MS = 6000;
const SCREENSHOT_INTERVAL_MS = 2200;

/** Every build, strongest first (lib/roles.ts decides the order). */
const RANKED_PROJECTS = [...ALL_PROJECTS].sort(byRank);

/** Client work done at SystemStar: the new case studies plus the earlier
    pipeline entries that carry SystemStar as their platform. */
const SYSTEMSTAR_WORK = RANKED_PROJECTS.filter(
  (p) => p.client?.name.startsWith('SystemStar') || p.meta?.platform === 'SystemStar Infotech',
);

/** The rail keeps the other studios; SystemStar has its own section. */
const OTHER_STUDIO_CARDS = COMPANY_PROJECT_CARDS.filter((c) => !c.company.startsWith('SystemStar'));

const pad = (n: number) => String(n).padStart(2, '0');

/* =========================================================
   Shared atoms
========================================================= */

function StatusBadge({ project, solid }: { project: ProjectItem; solid?: boolean }) {
  return (
    <span
      className={`bp-badge bp-badge--${project.statusType || 'dev'}${solid ? ' bp-badge--solid' : ''}`}
      title={project.statusBadge}
    >
      <span className="bp-badge__dot" aria-hidden />
      <span className="bp-badge__text">{project.statusBadge}</span>
    </span>
  );
}

/** /builds flavour of the site-wide SectionHead: ruled, with the section's
    controls (filters, rail arrows) in the aside slot. */
function BuildsHead({
  index,
  id,
  eyebrow,
  title,
  sub,
  children,
}: {
  index: string;
  id: string;
  eyebrow: string;
  title: string;
  sub?: string;
  children?: ReactNode;
}) {
  return (
    <SectionHead
      index={index}
      id={id}
      eyebrow={eyebrow}
      title={title}
      lead={sub}
      aside={children}
      variant="rule"
      reveal
    />
  );
}

/* =========================================================
   Page-top count strip — doubles as in-page navigation
========================================================= */

const JUMP_ITEMS = [
  { href: '#featured', count: SELECTED_WORKS.length, label: 'Featured' },
  { href: '#catalog', count: RANKED_PROJECTS.length, label: 'By role' },
  { href: '#systemstar', count: SYSTEMSTAR_WORK.length, label: 'SystemStar' },
];

export function BuildsJumpNav() {
  const reduceMotion = useReducedMotion();

  function jump(e: MouseEvent<HTMLAnchorElement>, href: string) {
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  }

  return (
    // Entrance in CSS (bp-enter, builds-showcase.css): it runs from the first
    // paint instead of waiting for hydration.
    <nav className="bp-jump bp-enter" aria-label="On this page" style={{ '--bp-enter-y': '16px', '--bp-enter-dur': '0.8s', '--bp-enter-delay': '0.5s' } as CSSProperties}>
      {JUMP_ITEMS.map((item) => (
        <a
          key={item.href}
          href={item.href}
          className="bp-jump__item"
          onClick={(e) => jump(e, item.href)}
        >
          <span className="bp-jump__count">{pad(item.count)}</span>
          <span className="bp-jump__label">{item.label}</span>
        </a>
      ))}
    </nav>
  );
}

/* =========================================================
   1. Featured showcase — rotating selected works
========================================================= */

type SlideMotion = { dir: number; shift: number };

const SLIDE_VARIANTS: Variants = {
  active: ({ dir, shift }: SlideMotion) => ({
    opacity: [0, 1],
    x: [dir * shift, 0],
    visibility: 'visible',
    transition: { duration: 0.5, delay: 0.16, ease: EASE },
  }),
  // A hidden slide's offset is never seen, so it ignores reduced motion: the
  // server can't know that setting, and a reduced-motion 0 here made the
  // inactive slides' first paint mismatch the server HTML (hydration warning).
  inactive: ({ dir }: SlideMotion) => ({
    opacity: 0,
    x: -dir * 28,
    transition: { duration: 0.2, ease: 'easeIn' },
    transitionEnd: { visibility: 'hidden' },
  }),
};

function FeatureSlide({
  work,
  isActive,
  custom,
  previewing,
  shot,
  onPreviewChange,
}: {
  work: ProjectItem;
  isActive: boolean;
  custom: SlideMotion;
  previewing: boolean;
  shot: number;
  onPreviewChange: (next: boolean | 'toggle') => void;
}) {
  // Hover drives the preview for a mouse; touch and keyboard toggle it.
  const lastPointer = useRef('mouse');

  const cover = projectSlot(work, 'cover');
  const thumbnail = cover?.src || work.thumbnail || work.logo || null;
  const thumbnailIsLogo = !cover && !!thumbnail && thumbnail === work.logo;
  const shots = getGallery(work).map((g) => g.src);
  const showingShot = previewing && shots.length > 0;
  const mediaSrc = showingShot ? shots[shot % shots.length] : thumbnail;
  // A 3D model's render (square) is shown whole in the square frame, never cropped.
  const containRender = !showingShot && !!work.modelUrl && !!thumbnail && !thumbnailIsLogo;
  const ratio = containRender ? '1-1' : (work.aspectRatio || '16/10').replace('/', '-');
  // The cover's delivered sm/md copies; the full file only on wide, dense screens.
  const coverSrcSet =
    cover?.variants && !showingShot
      ? [
          cover.variants.sm && `${cover.variants.sm} 640w`,
          cover.variants.md && `${cover.variants.md} 1280w`,
          `${cover.src} ${cover.w}w`,
        ]
          .filter(Boolean)
          .join(', ')
      : // No delivered copies (a screenshot, a raw PNG cover): resized
        // optimiser copies instead of the full file.
        optimizedSrcSet(mediaSrc);

  function onPointerEnter(e: PointerEvent) {
    if (e.pointerType === 'mouse') onPreviewChange(true);
  }

  function onPointerLeave(e: PointerEvent) {
    if (e.pointerType === 'mouse') onPreviewChange(false);
  }

  return (
    <motion.article
      className="bp-slide"
      aria-hidden={!isActive}
      aria-label={work.title}
      custom={custom}
      variants={SLIDE_VARIANTS}
      initial={false}
      animate={isActive ? 'active' : 'inactive'}
    >
      <div className="bp-slide__info">
        <div className="bp-slide__top">
          <span className="bp-kicker">{work.category}</span>
          <StatusBadge project={work} />
        </div>

        <div className="bp-slide__title-row">
          {work.logo && (
            <span className="bp-logo">
              <Image src={work.logo} alt="" width={40} height={40} />
            </span>
          )}
          <h2 className="bp-slide__title">{work.title}</h2>
        </div>

        {/* The same line the project page shows under its title. */}
        <p className="bp-slide__desc">{work.summary ?? work.description}</p>

        <ul className="bp-tags">
          {work.tags.map((tag) => (
            <li key={tag} className="bp-tag">
              {tag}
            </li>
          ))}
        </ul>

        {work.metrics && (
          <dl className="bp-metric">
            <dt>{work.metrics.label}</dt>
            <dd>{work.metrics.value}</dd>
          </dl>
        )}

        <div className="bp-slide__actions">
          <Link href={buildHref(work)} className="btn btn--primary btn--md bp-btn">
            <span>View Project</span>
            <ArrowRight size={14} />
          </Link>

          {work.links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noreferrer"
              download={link.download}
              className="btn btn--secondary btn--md bp-btn"
            >
              <span>{link.label}</span>
              {link.download ? <Download size={14} /> : <ExternalLink size={14} />}
            </a>
          ))}
        </div>
      </div>

      <div className="bp-stage">
        <div
          className={`bp-media bp-media--${ratio}${showingShot ? ' is-previewing' : ''}${containRender ? ' bp-media--contain' : ''}`}
          onPointerEnter={onPointerEnter}
          onPointerLeave={onPointerLeave}
          onPointerDown={(e) => {
            lastPointer.current = e.pointerType;
          }}
          onClick={() => {
            if (lastPointer.current !== 'mouse') onPreviewChange('toggle');
          }}
        >
          <AnimatePresence initial={false}>
            {mediaSrc && (
              <motion.img
                key={mediaSrc}
                src={mediaSrc}
                srcSet={coverSrcSet}
                // Measured: the widest card is ~78vw on phones, ~560px at 1440.
                sizes={coverSrcSet ? '(max-width: 900px) 80vw, 40vw' : undefined}
                decoding="async"
                alt={showingShot ? `${work.title} screenshot ${(shot % shots.length) + 1}` : work.title}
                className={`bp-media__img${!showingShot && thumbnailIsLogo ? ' bp-media__img--logo' : ''}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
              />
            )}
          </AnimatePresence>
        </div>

        {shots.length > 0 && (
          <button
            type="button"
            className="bp-hint"
            aria-pressed={showingShot}
            aria-label={`Preview ${work.title} screenshots`}
            onClick={() => onPreviewChange('toggle')}
          >
            <Images size={12} aria-hidden />
            {showingShot ? (
              <span>
                {pad((shot % shots.length) + 1)} / {pad(shots.length)}
              </span>
            ) : (
              <span>
                <span className="bp-hint__hover">Hover</span>
                <span className="bp-hint__touch">Tap</span> to preview · {shots.length}
              </span>
            )}
          </button>
        )}
      </div>
    </motion.article>
  );
}

function FeaturedShowcase() {
  const works = SELECTED_WORKS;
  const reduceMotion = useReducedMotion();

  const [[active, dir], setSlide] = useState<[number, number]>([0, 1]);
  const [hovering, setHovering] = useState(false);
  const [focusInside, setFocusInside] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const [shot, setShot] = useState(0);

  const shotCount = works[active]?.previewImages?.length ?? 0;

  function goTo(target: number, direction: number) {
    setSlide([(target + works.length) % works.length, direction]);
    setPreviewing(false);
    setShot(0);
  }

  const next = () => goTo(active + 1, 1);
  const prev = () => goTo(active - 1, -1);

  function onPreviewChange(value: boolean | 'toggle') {
    setPreviewing((current) => (value === 'toggle' ? !current : value));
    setShot(0);
  }

  // Cycle screenshots while the active project's artwork is being previewed
  useEffect(() => {
    if (!previewing || shotCount <= 1) return;
    const timer = setInterval(() => setShot((s) => (s + 1) % shotCount), SCREENSHOT_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [previewing, shotCount, active]);

  // The progress bar on the active tab IS the rotation timer: it advances the
  // carousel when its CSS animation ends, so pausing it (hover, keyboard focus,
  // previewing) pauses rotation and resumes from the same point.
  const paused = hovering || focusInside || previewing;
  const slideMotion: SlideMotion = { dir, shift: reduceMotion ? 0 : 28 };

  return (
    // Entrance in CSS (bp-enter): the first cover is the page's LCP, so it
    // must not wait for the JS bundle to make it visible.
    <section
      id="featured"
      className="bp-feature bp-enter"
      aria-roledescription="carousel"
      aria-label="Selected work"
      style={{ '--bp-enter-y': '32px', '--bp-enter-dur': '0.9s', '--bp-enter-delay': '0.45s' } as CSSProperties}
    >
      <div
        className="bp-feature__card"
        style={{ '--bp-rotate': `${ROTATE_INTERVAL_MS}ms` } as CSSProperties}
        onPointerEnter={(e) => {
          if (e.pointerType === 'mouse') setHovering(true);
        }}
        onPointerLeave={() => setHovering(false)}
        onFocus={(e) => {
          if (e.target.matches(':focus-visible')) setFocusInside(true);
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setFocusInside(false);
        }}
      >
        <div className="bp-feature__slides">
          {works.map((work, i) => (
            <FeatureSlide
              key={work.id}
              work={work}
              isActive={i === active}
              custom={slideMotion}
              previewing={i === active && previewing}
              shot={i === active ? shot : 0}
              onPreviewChange={onPreviewChange}
            />
          ))}
        </div>

        <div className="bp-feature__rail">
          <div className="bp-tabs">
            {works.map((work, i) => {
              const isActive = i === active;
              return (
                <button
                  key={work.id}
                  type="button"
                  className={`bp-tab${isActive ? ' is-active' : ''}`}
                  aria-current={isActive ? 'true' : undefined}
                  aria-label={`Show ${work.title} (${i + 1} of ${works.length})`}
                  title={work.title}
                  onClick={() => {
                    if (!isActive) goTo(i, i > active ? 1 : -1);
                  }}
                >
                  <span className="bp-tab__track" aria-hidden>
                    {isActive && (
                      <span
                        key={active}
                        className="bp-tab__fill"
                        style={{ animationPlayState: paused ? 'paused' : 'running' }}
                        onAnimationEnd={next}
                      />
                    )}
                  </span>
                  <span className="bp-tab__num">{pad(i + 1)}</span>
                  <span className="bp-tab__name">{work.shortTitle || work.title}</span>
                </button>
              );
            })}
          </div>

          <div className="bp-arrows">
            <button type="button" className="bp-arrow" aria-label="Previous project" onClick={prev}>
              <ArrowLeft size={16} />
            </button>
            <button type="button" className="bp-arrow" aria-label="Next project" onClick={next}>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   2. Catalog — every independent build, filterable
========================================================= */

/* The role filter lives in the URL (?role=games), so a filtered view can be
   shared and Back from a project lands on the same filter. replaceState keeps
   it out of the history stack; listeners re-read it on popstate. Old ?d=
   discipline links map onto roles. */
const ROLE_IDS = ROLES.map((r) => r.id);
const filterListeners = new Set<() => void>();

function readFilter(): RoleFilter {
  const q = new URLSearchParams(window.location.search);
  const role = q.get('role') as RoleFilter | null;
  if (role && ROLE_IDS.includes(role)) return role;
  const legacy = q.get('d');
  return (legacy && LEGACY_FILTER_TO_ROLE[legacy]) || 'all';
}

function subscribeFilter(l: () => void) {
  filterListeners.add(l);
  window.addEventListener('popstate', l);
  return () => {
    filterListeners.delete(l);
    window.removeEventListener('popstate', l);
  };
}

function writeFilter(next: RoleFilter) {
  const url = new URL(window.location.href);
  url.searchParams.delete('d');
  if (next === 'all') url.searchParams.delete('role');
  else url.searchParams.set('role', next);
  // Keep Next's router state on the entry (history.state) so Back still works.
  window.history.replaceState(window.history.state, '', url.toString());
  filterListeners.forEach((l) => l());
}

function useCatalogFilter(): [RoleFilter, (f: RoleFilter) => void] {
  const filter = useSyncExternalStore(subscribeFilter, readFilter, () => 'all' as RoleFilter);
  return [filter, writeFilter];
}

const ROLE_ICON = { all: LayoutGrid, '3d': Box, games: Gamepad2, web: Smartphone, design: Palette, qa: ListChecks } as const;

const CATALOG_FILTERS = ROLES.map((r) => ({
  ...r,
  icon: ROLE_ICON[r.id],
  count: RANKED_PROJECTS.filter((p) => matchesRole(p, r.id)).length,
}));

/** Role · year · tools, the three things a recruiter scans for. */
function Facts({ project }: { project: ProjectItem }) {
  const f = quickFacts(project);
  const rows = [
    f.role && { k: 'Role', v: f.role },
    f.year && { k: 'Year', v: f.year },
    f.tools.length > 0 && { k: 'Tools', v: f.tools.join(' · ') },
  ].filter(Boolean) as { k: string; v: string }[];
  if (rows.length === 0) return null;
  return (
    <dl className="bp-facts">
      {rows.map((r) => (
        <div key={r.k} className="bp-facts__row">
          <dt>{r.k}</dt>
          <dd>{r.v}</dd>
        </div>
      ))}
    </dl>
  );
}

function BuildCard({
  project,
  index,
  ref,
}: {
  project: ProjectItem;
  index: number;
  /** AnimatePresence `popLayout` measures exiting children through a ref. */
  ref?: Ref<HTMLElement>;
}) {
  const card = getCardImage(project);
  // Hover (mouse) cycles the project's screenshots over the card image.
  const shots = getGallery(project).map((g) => g.src);
  const [hover, setHover] = useState(false);
  const [shot, setShot] = useState(0);
  useEffect(() => {
    if (!hover || shots.length === 0) return;
    const id = window.setInterval(() => setShot((n) => n + 1), 1400);
    return () => window.clearInterval(id);
  }, [hover, shots.length]);
  const preview = hover && shots.length > 0 ? shots[shot % shots.length] : null;
  // Explicit preview: the screenshots in a viewer, medium (1280px) copies by
  // default. Closing returns focus to this button (the viewer's focus trap).
  const [viewing, setViewing] = useState<number | null>(null);
  const previewItems = (() => {
    if (viewing === null) return [];
    const enh = getEnhancedShots(project.slug);
    return getGallery(project).map((g, i) => ({
      src: enh[i]?.variants?.md ?? g.src,
      alt: g.alt,
      w: g.w,
      h: g.h,
    }));
  })();

  return (
    <Tilt
      ref={ref as Ref<HTMLDivElement>}
      className="bp-tilt"
      onPointerEnter={(e) => {
        if (e.pointerType !== 'mouse') return;
        setShot(0);
        setHover(true);
      }}
      onPointerLeave={() => setHover(false)}
    >
    <motion.article
      layout
      className="bp-card"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.45, delay: (index % 3) * 0.06, ease: EASE }}
    >
      <div className="bp-card__media">
        {card ? (
          <FadeImage
            src={card.src}
            alt=""
            sizes="(max-width: 700px) 92vw, (max-width: 1100px) 46vw, 420px"
            fit={card.src === project.logo ? 'contain' : 'cover'}
            className="bp-card__img"
          />
        ) : project.illustration ? (
          <CompanyArt project={project} />
        ) : (
          <TypographicCover title={project.shortTitle || project.title} discipline={project.discipline} compact />
        )}
        {preview && (
          <FadeImage key={preview} src={preview} alt="" sizes="(max-width: 700px) 92vw, 420px" className="bp-card__img bp-card__img--shot" />
        )}
        <div className="bp-card__media-top">
          <StatusBadge project={project} solid />
          <span className="bp-card__num">{project.id}</span>
        </div>
        {shots.length > 0 && (
          <button
            type="button"
            className="btn btn--secondary btn--md bp-preview-btn"
            onClick={() => setViewing(0)}
            aria-label={`Preview ${shots.length} screenshot${shots.length === 1 ? '' : 's'} of ${project.title}`}
          >
            <Images size={14} aria-hidden />
            <span>Preview</span>
          </button>
        )}
      </div>
      {viewing !== null &&
        previewItems.length > 0 &&
        createPortal(
          <Lightbox items={previewItems} index={viewing} onIndex={setViewing} onClose={() => setViewing(null)} title={project.title} />,
          document.body,
        )}

      <div className="bp-card__body">
        <span className="bp-kicker">
          {project.client ? `${project.client.name.split(' ')[0]} · ` : ''}
          {project.category}
        </span>

        <div className="bp-card__title-row">
          {project.logo && (
            <span className="bp-logo bp-logo--sm">
              <Image src={project.logo} alt="" width={40} height={40} />
            </span>
          )}
          <h3 className="bp-card__title">
            <Link href={buildHref(project)} className="bp-card__link">
              {project.title}
            </Link>
          </h3>
        </div>

        <p className="bp-card__desc">{project.summary ?? project.description}</p>

        <Facts project={project} />

        <div className="bp-card__foot">
          <span className="bp-more" aria-hidden>
            View Project
            <ArrowRight size={13} />
          </span>

          {project.links.length > 0 && (
            <div className="bp-card__ext">
              {project.links.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  download={link.download}
                  className="bp-icon-btn"
                  title={link.label}
                  aria-label={`${link.label} — ${project.title}`}
                >
                  {link.download ? <Download size={14} /> : <ExternalLink size={14} />}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.article>
    </Tilt>
  );
}

/** Smaller pieces: one compact row each, under the role's main grid. */
function MoreWork({ projects }: { projects: ProjectItem[] }) {
  if (projects.length === 0) return null;
  return (
    <div className="bp-more-work">
      <h3 className="bp-more-work__title">More work</h3>
      <ul className="bp-more-work__list">
        {projects.map((p) => {
          const f = quickFacts(p);
          return (
            <li key={p.slug}>
              <Link href={buildHref(p)} className="bp-more-row">
                <span className="bp-more-row__title">{p.shortTitle ?? p.title}</span>
                <span className="bp-more-row__meta">{[p.statusBadge, f.year, f.tools[0]].filter(Boolean).join(' · ')}</span>
                <ArrowRight size={16} aria-hidden="true" className="bp-more-row__arrow" />
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Catalog() {
  const [filter, setFilter] = useCatalogFilter();
  const inRole = RANKED_PROJECTS.filter((p) => matchesRole(p, filter));
  const visible = inRole.filter((p) => !isMoreWork(p));
  const more = inRole.filter(isMoreWork);
  const role = CATALOG_FILTERS.find((f) => f.id === filter) ?? CATALOG_FILTERS[0];

  return (
    <section id="catalog" className="bp-section" aria-labelledby="bp-catalog-title">
      <BuildsHead
        index="02"
        id="bp-catalog-title"
        eyebrow="Browse by role"
        title="Find the work for your role"
        sub="Pick the role you are hiring for. The strongest work comes first, with the role I played, the year and the tools on every card."
      />

      <div className="bp-filters" role="group" aria-label="Filter work by role">
        {CATALOG_FILTERS.map((f) => {
          const Icon = f.icon;
          const isActive = filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              className={`bp-filter${isActive ? ' is-active' : ''}`}
              aria-pressed={isActive}
              onClick={() => setFilter(f.id)}
            >
              <Icon size={14} aria-hidden />
              <span>{f.label}</span>
              <span className="bp-filter__count">{f.count}</span>
            </button>
          );
        })}
      </div>
      <p className="bp-role-blurb">{role.blurb}</p>

      <p className="sr-only" aria-live="polite">
        {`${role.label}: ${inRole.length} project${inRole.length === 1 ? '' : 's'}`}
      </p>

      <div className="bp-grid">
        <AnimatePresence mode="popLayout">
          {visible.map((project, i) => (
            <BuildCard key={project.id} project={project} index={i} />
          ))}
        </AnimatePresence>
      </div>

      <MoreWork projects={more} />
    </section>
  );
}

/* =========================================================
   3. SystemStar: client work, as full case studies
========================================================= */

function SystemStarWork() {
  return (
    <section id="systemstar" className="bp-section" aria-labelledby="bp-systemstar-title">
      <BuildsHead
        index="03"
        id="bp-systemstar-title"
        eyebrow="SystemStar Infotech · 2025 – present"
        title="Client work at SystemStar"
        sub="3D, render automation, AI pipelines and QA tooling, built for SystemStar's clients. City-scale models, a render studio for 900+ fleets and the tools that check it all."
      />
      <div className="bp-grid">
        {SYSTEMSTAR_WORK.map((project, i) => (
          <BuildCard key={project.id} project={project} index={i} />
        ))}
      </div>
    </section>
  );
}

/* =========================================================
   3. Company work — swipeable rail
========================================================= */

function CompanyCard({ card, index }: { card: CompanyProjectCard; index: number }) {
  return (
    // Cards in a horizontal rail can sit off-screen sideways, where a
    // per-card in-view reveal would leave them invisible; they rise only
    // vertically, with the rail, and are never hidden.
    <motion.li
      className="bp-card bp-pro-card"
      initial={{ y: 16 }}
      whileInView={{ y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: Math.min(index, 4) * 0.06, ease: EASE }}
    >
      <div className="bp-card__body">
        <div className="bp-pro-card__top">
          <span className="bp-tag bp-tag--accent">{card.company}</span>
          <span className="bp-pro-card__period">{card.period}</span>
        </div>

        <h3 className="bp-card__title">
          <Link href={buildHrefFromSlug(card.slug)} className="bp-card__link">
            {card.projectTitle}
          </Link>
        </h3>
        <p className="bp-pro-card__role">{card.role}</p>

        <p className="bp-card__desc bp-card__desc--3">{card.description}</p>

        <ul className="bp-tags bp-tags--sm">
          {card.tags.map((tag) => (
            <li key={tag} className="bp-tag">
              {tag}
            </li>
          ))}
        </ul>

        <div className="bp-card__foot">
          <span className="bp-more" aria-hidden>
            View Project
            <ArrowRight size={13} />
          </span>
          <span className="bp-pro-card__metric">{card.scaleMetric}</span>
        </div>
      </div>
    </motion.li>
  );
}

function CompanyWork() {
  const railRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const [edges, setEdges] = useState({ atStart: true, atEnd: false });

  // Keep the arrows, edge fades and progress bar in step with the scroll position
  const sync = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;

    const max = rail.scrollWidth - rail.clientWidth;
    const atStart = rail.scrollLeft <= 4;
    const atEnd = rail.scrollLeft >= max - 4;
    setEdges((prev) => (prev.atStart === atStart && prev.atEnd === atEnd ? prev : { atStart, atEnd }));

    if (barRef.current) {
      const visible = Math.min(1, rail.clientWidth / rail.scrollWidth);
      const progress = max > 0 ? rail.scrollLeft / max : 0;
      barRef.current.style.width = `${visible * 100}%`;
      barRef.current.style.left = `${progress * (1 - visible) * 100}%`;
    }
  }, []);

  useEffect(() => {
    sync();
    window.addEventListener('resize', sync);
    return () => window.removeEventListener('resize', sync);
  }, [sync]);

  function step(direction: 1 | -1) {
    const rail = railRef.current;
    const track = rail?.firstElementChild;
    const card = track?.firstElementChild as HTMLElement | null;
    if (!rail || !track || !card) return;

    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const unit = card.offsetWidth + gap;
    // Page by however many whole cards are on screen
    const perPage = Math.max(1, Math.floor((rail.clientWidth * 0.88) / unit));
    rail.scrollBy({ left: direction * perPage * unit, behavior: 'smooth' });
  }

  return (
    <section id="professional" className="bp-section" aria-labelledby="bp-professional-title">
      <BuildsHead
        index="04"
        id="bp-professional-title"
        eyebrow="Professional Work"
        title="Earlier studios"
        sub="Production work delivered inside game and 3D studios before SystemStar."
      >
        <button
          type="button"
          className="bp-arrow"
          aria-label="Scroll company projects back"
          disabled={edges.atStart}
          onClick={() => step(-1)}
        >
          <ArrowLeft size={16} />
        </button>
        <button
          type="button"
          className="bp-arrow"
          aria-label="Scroll company projects forward"
          disabled={edges.atEnd}
          onClick={() => step(1)}
        >
          <ArrowRight size={16} />
        </button>
      </BuildsHead>

      {/* Focusable scroll region: ← / → page through the cards, Home / End jump. */}
      <div
        ref={railRef}
        className="bp-rail"
        data-at-start={edges.atStart}
        data-at-end={edges.atEnd}
        onScroll={sync}
        tabIndex={0}
        role="region"
        aria-label="Company projects — use the arrow keys to scroll"
        onKeyDown={(e) => {
          const rail = railRef.current;
          if (!rail) return;
          if (e.key === 'ArrowRight') step(1);
          else if (e.key === 'ArrowLeft') step(-1);
          else if (e.key === 'Home') rail.scrollTo({ left: 0, behavior: 'smooth' });
          else if (e.key === 'End') rail.scrollTo({ left: rail.scrollWidth, behavior: 'smooth' });
          else return;
          e.preventDefault();
        }}
      >
        <ul className="bp-rail__track">
          {OTHER_STUDIO_CARDS.map((card, i) => (
            <CompanyCard key={card.id} card={card} index={i} />
          ))}
        </ul>
      </div>

      <div className="bp-rail-progress" aria-hidden>
        <span ref={barRef} className="bp-rail-progress__bar" />
      </div>
    </section>
  );
}

/* =========================================================
   Page body
========================================================= */

/* Back from a project returns to the exact spot in the list. The router's own
   restoration lands short here (cards animate in and the list height settles
   after mount), so the position is saved when a project link is followed and
   put back on a back/forward return to the same URL (filter included). */
const SCROLL_KEY = 'rs-builds-scroll';
let poppedAt = 0;
if (typeof window !== 'undefined') {
  window.addEventListener('popstate', () => {
    poppedAt = Date.now();
  });
}

function useBuildsScrollMemory() {
  useEffect(() => {
    const here = () => window.location.pathname + window.location.search;
    let timer = 0;
    try {
      const saved = JSON.parse(sessionStorage.getItem(SCROLL_KEY) || 'null') as { url: string; y: number } | null;
      if (saved && saved.url === here() && Date.now() - poppedAt < 4000) {
        // A few passes while late content settles; stops if the visitor scrolls.
        // The router may set its own position after mount, so this re-applies
        // for ~1s — but stops the moment the visitor scrolls themselves.
        let n = 0;
        let user = false;
        const stop = () => {
          user = true;
        };
        window.addEventListener('wheel', stop, { once: true, passive: true });
        window.addEventListener('touchstart', stop, { once: true, passive: true });
        window.addEventListener('keydown', stop, { once: true });
        const go = () => {
          if (user) return;
          if (Math.abs(window.scrollY - saved.y) > 2) window.scrollTo(0, saved.y);
          if (++n < 9) timer = window.setTimeout(go, 120);
        };
        requestAnimationFrame(go);
      }
    } catch {
      /* storage off */
    }
    const save = () => {
      try {
        sessionStorage.setItem(SCROLL_KEY, JSON.stringify({ url: here(), y: Math.round(window.scrollY) }));
      } catch {
        /* storage off */
      }
    };
    const onClick = (e: globalThis.MouseEvent) => {
      if ((e.target as HTMLElement | null)?.closest('a[href^="/builds/"]')) save();
    };
    document.addEventListener('click', onClick, true);
    window.addEventListener('pagehide', save);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('pagehide', save);
    };
  }, []);
}

export function BuildsShowcase() {
  useBuildsScrollMemory();
  return (
    <div className="bp-wrap">
      <FeaturedShowcase />
      <Catalog />
      <SystemStarWork />
      <CompanyWork />
    </div>
  );
}

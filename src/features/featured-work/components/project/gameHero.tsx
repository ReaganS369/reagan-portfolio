/** @format */

'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Download, ExternalLink, Gamepad2, Pause, Play, Store } from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import { GitHubIcon } from '@/src/components/icons/BrandIcons';
import { usePrefersReducedMotion } from '@/src/hooks/usePrefersReducedMotion';
import type { ProjectGameplayLoop, ProjectItem } from '../../data/projectsData';
import {
  getGameCredits,
  getGameCta,
  getGameFacts,
  getGameMediaKind,
  getGameSecondaryLinks,
  getGameSummary,
  getGameTools,
  isPortraitGame,
  type GameCta,
} from '../../lib/gameMeta';
import { getGallery, type MediaItem } from '../../lib/projectMedia';
import { Block, FadeImage, LiteYouTube } from './media';
import { openGameDemo } from './GameDemo';
import './heroes.css';
import './game.css';

/* =========================================================
   Game pages (`gm-`): the full hero, in the 3D page's "C.2" layout —
   tags, title and one line on the left with the quick facts, ONE primary
   action and the tools under them; the gameplay on the right (sticky).
   Credits & sources have their own block above the comments, as on 3D
   pages. Ported by hand from the unmerged commit 4bdb437.
========================================================= */

const CYCLE_MS = 3800;

/** Advances an index on a timer; paused on request, on hover/focus, while
    the tab is hidden, and from the start under reduced motion. */
function useCycle(count: number) {
  const reduced = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState<boolean | null>(null);
  const [held, setHeld] = useState(false);
  const paused = (userPaused ?? reduced) || held || count < 2;
  useEffect(() => {
    if (paused) return;
    const t = window.setInterval(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % count);
    }, CYCLE_MS);
    return () => window.clearInterval(t);
  }, [paused, count]);
  const go = useCallback((d: number) => setIndex((i) => (i + d + count) % count), [count]);
  return {
    index,
    go,
    paused,
    userPaused: userPaused ?? reduced,
    toggle: () => setUserPaused(!(userPaused ?? reduced)),
    hold: {
      onPointerEnter: () => setHeld(true),
      onPointerLeave: () => setHeld(false),
      onFocus: () => setHeld(true),
      onBlur: () => setHeld(false),
    },
  };
}

/** True while at least `threshold` of the element is on screen. */
function useInView<T extends Element>(threshold = 0.35) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, inView] as const;
}

/** The real screenshots on an attract-mode reel, with a HUD (label,
    progress, previous / pause / next). Only two shots are mounted at once. */
function AttractReel({ shots, portrait, title }: { shots: MediaItem[]; portrait: boolean; title: string }) {
  const cycle = useCycle(shots.length);
  const shot = shots[cycle.index];
  const show = new Set([cycle.index, (cycle.index + 1) % shots.length]);
  return (
    <div className={`gm-reel${cycle.paused ? ' is-paused' : ''}`} {...cycle.hold}>
      {shots.map((s, i) =>
        show.has(i) ? (
          <div key={s.src} className={`gm-reel__shot${i === cycle.index ? ' is-on' : ''}`}>
            {portrait && (
              <span className="gm-reel__backdrop" aria-hidden="true">
                <FadeImage src={s.src} alt="" sizes="200px" priority={i === 0} />
              </span>
            )}
            <span className="gm-reel__img">
              <FadeImage
                src={s.src}
                alt={i === cycle.index ? s.alt : ''}
                sizes={portrait ? '320px' : '(max-width: 900px) 92vw, 760px'}
                fit={portrait ? 'contain' : 'cover'}
                priority={i === 0}
              />
            </span>
          </div>
        ) : null,
      )}

      {shots.length > 1 && (
        <div className="gm-hud">
          <span className="gm-hud__label" aria-live="polite">
            <span className="sr-only">{title} screen: </span>
            {shot?.label}
          </span>
          <ol className="gm-hud__track" aria-hidden="true">
            {shots.map((s, i) => (
              <li key={s.src} className={i < cycle.index ? 'is-done' : i === cycle.index ? 'is-on' : undefined} />
            ))}
          </ol>
          <span className="gm-hud__tools">
            <button type="button" className="ah-icon" onClick={() => cycle.go(-1)} aria-label="Previous screen">
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            <button type="button" className="ah-icon" onClick={cycle.toggle} aria-label={cycle.userPaused ? 'Play the reel' : 'Pause the reel'}>
              {cycle.userPaused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
            </button>
            <button type="button" className="ah-icon" onClick={() => cycle.go(1)} aria-label="Next screen">
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </span>
        </div>
      )}
    </div>
  );
}

/**
 * The gameplay loop. Muted; plays only while on screen and the tab is
 * visible; never autoplays under reduced motion (the poster shows, with a
 * play button). A gif shows its poster until it should move.
 */
function GameplayLoop({ loop, title, gif }: { loop: ProjectGameplayLoop; title: string; gif: boolean }) {
  const reduced = usePrefersReducedMotion();
  const [ref, inView] = useInView<HTMLDivElement>();
  const video = useRef<HTMLVideoElement>(null);
  // null = follow the defaults (play in view unless reduced motion).
  const [userPlay, setUserPlay] = useState<boolean | null>(null);
  const playing = (userPlay ?? !reduced) && inView;

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const sync = () => {
      if (playing && !document.hidden) v.play().catch(() => undefined);
      else v.pause();
    };
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, [playing]);

  return (
    <div ref={ref} className={`gm-loop${playing ? ' is-playing' : ''}`}>
      {gif ? (
        // eslint-disable-next-line @next/next/no-img-element -- animated gif, no optimisation wanted
        <img
          className="gm-loop__media"
          src={playing || !loop.poster ? loop.src : loop.poster}
          alt={`${title} gameplay`}
          loading="lazy"
          decoding="async"
        />
      ) : (
        <video
          ref={video}
          className="gm-loop__media"
          src={loop.src}
          poster={loop.poster}
          muted
          loop
          playsInline
          preload={inView ? 'auto' : 'none'}
          aria-label={`${title} gameplay, muted`}
        />
      )}
      <button
        type="button"
        className="gm-loop__toggle ah-icon"
        onClick={() => setUserPlay(!playing)}
        aria-label={playing ? 'Pause the gameplay' : 'Play the gameplay'}
        aria-pressed={playing}
      >
        {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
      </button>
      {loop.caption && <span className="gm-loop__caption">{loop.caption}</span>}
    </div>
  );
}

/** The gameplay slot: loop → trailer → the real screens as a reel → an
    empty, labelled slot (real captures land after review). Never AI art. */
function GameplayMedia({ project }: { project: ProjectItem }) {
  const kind = getGameMediaKind(project);
  const portrait = isPortraitGame(project);
  const gallery = getGallery(project);
  const dev = process.env.NODE_ENV !== 'production';
  return (
    <div className={`gm-screen gm-screen--${kind}${portrait ? ' gm-screen--portrait' : ''}`}>
      <span className="gm-corner gm-corner--tl" aria-hidden="true" />
      <span className="gm-corner gm-corner--tr" aria-hidden="true" />

      {(kind === 'loop' || kind === 'gif') && project.gameplayLoop && (
        <GameplayLoop loop={project.gameplayLoop} title={project.title} gif={kind === 'gif'} />
      )}
      {kind === 'video' && project.youtubeId && (
        <LiteYouTube id={project.youtubeId} title={`${project.title} trailer`} poster={gallery[0]?.src} />
      )}
      {kind === 'reel' && <AttractReel shots={gallery} portrait={portrait} title={project.title} />}
      {kind === 'none' && (
        <div className="gm-empty">
          <span className="gm-empty__icon" aria-hidden="true">
            <Gamepad2 size={24} />
          </span>
          <p className="gm-empty__title">{project.isCompanyWork ? 'Studio project' : 'Gameplay capture coming'}</p>
          <p className="gm-empty__body">
            {project.isCompanyWork
              ? 'The footage belongs to the studio. The systems are written up below.'
              : 'A short, muted gameplay loop goes here once it’s recorded.'}
          </p>
          {dev && !project.isCompanyWork && (
            <p className="gm-empty__dev">
              Dev note · set <code>gameplayLoop</code> (mp4 + poster, {portrait ? '9:16' : '16:9'})
            </p>
          )}
        </div>
      )}

      {(kind === 'loop' || kind === 'gif') && (
        <span className="gm-tag" aria-hidden="true">
          <span className="gm-tag__dot" />
          Gameplay
        </span>
      )}
    </div>
  );
}

function ctaIcon(cta: GameCta) {
  if (cta.kind === 'download') return <Download />;
  if (cta.kind === 'play') return <Play />;
  if (cta.kind === 'store') return <Store />;
  return /github/.test(cta.href) ? <GitHubIcon /> : <ExternalLink />;
}

export function GameBuildHero({ project }: { project: ProjectItem }) {
  const cta = getGameCta(project);
  const more = getGameSecondaryLinks(project, cta);
  const facts = getGameFacts(project);
  const tools = getGameTools(project);
  const portrait = isPortraitGame(project);
  const summary = getGameSummary(project);

  return (
    <header className={`pj-hero pj-hero--game${portrait ? ' pj-hero--game-portrait' : ''}`}>
      <div className="pj-hero__head">
        {/* One pill per tag: "A · B" in the data becomes two. */}
        <div className="pj-pills">
          {project.category.split(' · ').map((tag) => (
            <span key={tag} className="pj-pill">
              {tag}
            </span>
          ))}
        </div>
        <div className="pj-title-row">
          {project.logo && (
            <span className="pj-logo">
              <Image src={project.logo} alt="" width={56} height={56} />
            </span>
          )}
          <h1 className="pj-title">{project.title}</h1>
        </div>
        {summary && <p className="gm-summary">{summary}</p>}
      </div>

      <div className="pj-hero__media pj-hero__media--game">
        <GameplayMedia project={project} />
      </div>

      <div className="pj-hero__about gm-about">
        {facts.length > 0 && (
          <dl className="gm-facts">
            {facts.map((f) => (
              <div key={f.k} className="gm-fact">
                <dt>{f.k}</dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>
        )}

        {(cta || more.length > 0) && (
          <div className="gm-actions">
            <div className="pj-links">
              {cta && (cta.href === '#pj-demo' ? (
                // A demo on this page: opens over the page, loaded only now.
                <Button variant="primary" size="lg" icon={ctaIcon(cta)} onClick={openGameDemo}>
                  {cta.label}
                </Button>
              ) : (
                <Button
                  href={cta.href}
                  {...(cta.download ? { external: false, download: true } : { external: true })}
                  variant="primary"
                  size="lg"
                  icon={ctaIcon(cta)}
                >
                  {cta.label}
                </Button>
              ))}
              {more.map((l) => (
                <Button
                  key={l.href}
                  href={l.href}
                  {...(l.download ? { external: false, download: true } : { external: true })}
                  variant="secondary"
                  icon={l.download ? <Download /> : /github/.test(l.href) ? <GitHubIcon /> : <ExternalLink />}
                >
                  {l.label}
                </Button>
              ))}
            </div>
            {cta?.note && <p className="gm-actions__note">{cta.note}</p>}
          </div>
        )}

        {tools.length > 0 && (
          <section aria-labelledby="pj-tools-h">
            <h2 className="pj-block__kicker" id="pj-tools-h">
              Tools
            </h2>
            {tools.map((t) => (
              <div key={t.name} className="pj-hero__tool">
                <p className="pj-hero__tool-name">{t.name}</p>
                {t.techniques.length > 0 && (
                  <ul className="pj-hero__dots">
                    {t.techniques.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </section>
        )}
      </div>
    </header>
  );
}

/**
 * "Credits & sources" for a game: its own block, directly above the
 * comments (same place as on 3D pages). Role first, then the game's own
 * credits. `todo` rows are unconfirmed: shown only in development.
 */
export function GameCredits({ project }: { project: ProjectItem }) {
  const credits = getGameCredits(project, process.env.NODE_ENV !== 'production');
  if (credits.length === 0) return null;
  return (
    <Block title="Credits & sources" kicker="Who made what" id="pj-credits">
      <dl className="pj-credits__list">
        {credits.map((c) => (
          <div key={c.label} className={`pj-credit${c.todo ? ' is-todo' : ''}`}>
            <dt>{c.label}</dt>
            <dd>
              {c.href ? (
                <a href={c.href} target="_blank" rel="noopener noreferrer">
                  {c.value}
                </a>
              ) : (
                c.value
              )}
              {c.links?.length ? (
                <ul className="pj-credit__links">
                  {c.links.map((l) => (
                    <li key={l.href}>
                      <a href={l.href} target="_blank" rel="noopener noreferrer">
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
              {c.todo && <span className="pj-credit__flag">to confirm · dev only</span>}
            </dd>
          </div>
        ))}
      </dl>
    </Block>
  );
}

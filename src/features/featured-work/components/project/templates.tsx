/** @format */

'use client';

import { Suspense, lazy, useEffect, useLayoutEffect, useRef, useState, type ComponentType, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import {
  Box,
  Cpu,
  Database,
  Expand,
  Gamepad2,
  Lamp,
  Layers,
  Monitor,
  Pause,
  RotateCcw,
  Server,
  Sparkles,
  Target,
  Workflow,
  type LucideProps,
} from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import { getV2Asset } from '@/src/config/v2Assets';
import type { ProjectItem, ProjectModel } from '../../data/projectsData';
import { getDeviceMockups, getGallery, projectSlot } from '../../lib/projectMedia';
import { SPECIMEN_FONT } from '../../lib/specimenFonts';
import { BeforeAfter, Filmstrip, Masonry, Palette } from './galleries';
import { Block, LiteYouTube } from './media';
import { getScreenSet } from '../../data/screens';
import { ScreenGallery } from '../screens/ScreenGallery';
import { hasAppHero } from './heroes';
import { modelReady, prefetchModel } from './modelFetch';
import { LiveModel } from './LiveModel';
import { chooseTier, type Tier } from './textureUpgrade';
import { ModelLinks } from './ModelLinks';
import { GameDemo } from './GameDemo';
import { GameDeepDive, GameTrailer } from './GameDeepDive';
import { markRsShown, syncRsStill } from './rsTiming';
import { RS_STILL_CSS } from './rsStill';
// The hero's loader / "Load the 3D model" placeholder renders before the lazy
// viewer chunk (and its CSS) loads, so the stylesheet is imported here too
// (Round 3: on touch the button showed unstyled, with no stage behind it).
import './model-viewer.css';
// Game pages: "How it plays" styles (the hero imports it too).
import './game.css';

/** Stage shown while the viewer chunk or the model itself is on its way. */
function ModelLoading() {
  // the RS loader's start (rsTiming): marked as the card renders, before it commits
  useState(markRsShown);
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => syncRsStill(ref.current), []);
  return (
    <div ref={ref} className="mv__stage mv__stage--placeholder" role="status" aria-live="polite">
      <div className="mv__overlay">
        <span className="mv__msg">Loading model…</span>
        <span className="mv__bar" aria-hidden="true">
          <span className="mv__bar-fill is-indeterminate" style={{ transform: 'scaleX(0.35)' }} />
        </span>
      </div>
      {/* the viewer's side controls as they first show (render mode, lighting,
          heartbeat, reset, large view): they come in one by one during the RS
          reveal, on the RS clock, and the real ones take their place unseen */}
      <StandInControls />
    </div>
  );
}

function StandInControls() {
  // Kept invisible (loading-state fix, Dec 2026): before the page is live these
  // showed as a bare icon column. The viewer's real controls now come in only
  // once it is ready (ModelViewer, controlsReady); this keeps the slot's markup.
  return (
    <div className="mv-ctls" aria-hidden="true" inert style={{ visibility: 'hidden' }}>
      {[Box, Lamp, Pause, RotateCcw, Expand].map((Icon, i) => (
        <span key={i} className="mv-ctl__btn">
          <Icon size={18} aria-hidden="true" />
        </span>
      ))}
    </div>
  );
}

type Poster = NonNullable<ProjectModel['poster']>;

/** The model's still (ProjectModel.poster): the blurred placeholder, then the
    picture over it, both pinned to the stage's full height and centred, as
    the viewer's camera draws the model (its vertical field of view is fixed,
    so the model's size follows the stage height). */
function PosterArt({ poster, preload = false, alt = '' }: { poster: Poster; preload?: boolean; alt?: string }) {
  // stage height × the poster's aspect, at each layout (model-viewer.css):
  // phones a square stage, tablets 4:3, desktop the fixed hero card
  const sizes = '(max-width: 640px) 56vw, (max-width: 900px) 45vw, 288px';
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- a data: URI, nothing to optimise */}
      <img className="mv-poster__img mv-poster__lqip" src={poster.lqip} alt="" width={poster.width} height={poster.height} />
      <picture>
        <source type="image/avif" srcSet={poster.avif} sizes={sizes} />
        <source type="image/webp" srcSet={poster.webp} sizes={sizes} />
        <img
          className="mv-poster__img"
          src={poster.src}
          alt={alt}
          width={poster.width}
          height={poster.height}
          decoding="async"
          fetchPriority={preload ? 'high' : undefined}
          loading="eager"
        />
      </picture>
    </>
  );
}

/** The hero before the viewer runs: the poster in the stage, the controls in
    their places, and the whole card a button that loads the 3D at once. */
function PosterStage({ poster, title, onLoad }: { poster: Poster; title: string; onLoad?: () => void }) {
  // the viewer's controls then take over without coming in again (rsTiming)
  useState(markRsShown);
  // A mouse over the card loads the 3D at once (a tap does, through the
  // button; a finger merely scrolling past does not).
  const intent = onLoad ? { onPointerEnter: (e: React.PointerEvent) => e.pointerType === 'mouse' && onLoad() } : {};
  return (
    <div className="mv mv--hero">
      <div className="mv__stage mv__stage--poster" {...intent}>
        {/* the page's main picture until the 3D loads, so it gets a real alt */}
        <div className="mv-poster">
          <PosterArt poster={poster} preload alt={`3D render of the ${title} model`} />
        </div>
        <StandInControls />
        {onLoad && (
          <button type="button" className="mv-poster__load" aria-label={`Load the interactive 3D model: ${title}`} onClick={onLoad} />
        )}
      </div>
    </div>
  );
}

/* The same chunk for a hero with a poster: React.lazy, so the poster (not
   the RS loader) stands in while it downloads. */
const LazyModelViewer = lazy(() => import('./ModelViewer'));

/* R3F + the viewer load only on 3D pages, client-side, after hydration. */
const ModelViewer = dynamic(() => import('./ModelViewer'), {
  ssr: false,
  loading: () => (
    <div className="mv mv--hero">
      <ModelLoading />
    </div>
  ),
});

/* ---------- shared: feature beats ---------- */

const BEAT_ICONS: ComponentType<LucideProps>[] = [Sparkles, Target, Workflow, Layers, Cpu];

function FeatureBeats({ items, title = 'What makes it work', kicker = 'Highlights' }: { items?: string[]; title?: string; kicker?: string }) {
  const beats = (items ?? []).slice(0, 5);
  if (beats.length === 0) return null;
  return (
    <Block title={title} kicker={kicker} id="pj-beats">
      <ul className={`pj-grid pj-grid--${beats.length === 4 ? 4 : beats.length >= 5 ? 3 : beats.length}`}>
        {beats.map((b, i) => {
          const Icon = BEAT_ICONS[i % BEAT_ICONS.length];
          return (
            <li key={b} className="pj-card pj-beat">
              <span className="pj-beat__icon" aria-hidden="true">
                <Icon size={20} />
              </span>
              <p className="pj-card__body">{b}</p>
            </li>
          );
        })}
      </ul>
    </Block>
  );
}

/** "What we did" — the details the stacked hero leaves out, as a short list
    right after it. */
function WhatWeDid({ project }: { project: ProjectItem }) {
  const items = project.whatWeDid?.length
    ? project.whatWeDid
    : (project.longDescription ?? project.description).split(/(?<=\.)\s+(?=[A-Z])/).filter(Boolean);
  if (items.length === 0) return null;
  return (
    <Block title="What we did" kicker={project.meta?.role ?? 'Overview'} id="pj-did">
      <ul className="pj-list pj-did">
        {items.map((b) => (
          <li key={b}>{b}</li>
        ))}
      </ul>
    </Block>
  );
}

function Stack({ items }: { items?: string[] }) {
  if (!items?.length) return null;
  return (
    <ul className="pj-chips" aria-label="Tools and stack">
      {items.map((t) => (
        <li key={t} className="pj-chip">
          {t}
        </li>
      ))}
    </ul>
  );
}

/* =========================================================
   GameTemplate
========================================================= */

export function GameTemplate({ project }: { project: ProjectItem }) {
  const gallery = getGallery(project);
  // The CTA, platform and tools live in the hero (GameBuildHero, gameHero.tsx);
  // credits sit in their own block above the comments (GameCredits).
  // A page that also covers a newer version marks its older sections.
  const kicker = (k: string) => project.firstVersion ?? k;
  return (
    <>
      <WhatWeDid project={project} />

      {project.demo && <GameDemo demo={project.demo} title={project.title} />}
      {project.trailer && <GameTrailer trailer={project.trailer} title={project.title} />}
      {project.firstVersion && project.deepDive && <GameDeepDive blocks={project.deepDive} title={project.title} />}

      {/* The hero plays the loop; the trailer then gets its own block. */}
      {project.youtubeId && project.gameplayLoop && (
        <Block title="Trailer" kicker="Watch" id="pj-trailer">
          <LiteYouTube id={project.youtubeId} title={`${project.title} trailer`} poster={project.gameplayLoop.poster} anchor="video" />
        </Block>
      )}

      {project.controls && (
        <Block title="How it plays" kicker={kicker('Controls & rules')} id="pj-controls">
          <div className="gm-controls">
            <p className="gm-controls__input">
              <Gamepad2 size={24} aria-hidden="true" /> {project.controls.input}
            </p>
            <dl className="gm-controls__list">
              {project.controls.notes.map((n) => (
                <div key={n.label}>
                  <dt>{n.label}</dt>
                  <dd>{n.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Block>
      )}

      <FeatureBeats items={project.highlights} title="Mechanics" kicker={kicker('Feature beats')} />

      {!project.firstVersion && project.deepDive && <GameDeepDive blocks={project.deepDive} title={project.title} />}

      {gallery.length > 0 && (
        <Block title="Screens" kicker={kicker('Gallery')} id="pj-gallery">
          <Filmstrip items={gallery} title={project.title} frame={project.aspectRatio === '9/16' ? 'phone' : 'none'} />
        </Block>
      )}
    </>
  );
}

/* =========================================================
   ThreeDTemplate
========================================================= */

/** Probes for WebGL once, then frees the probe's context straight away so it
    never counts against the browser's live-context limit. */
function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    const gl = (c.getContext('webgl2') ?? c.getContext('webgl')) as WebGLRenderingContext | null;
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

type HeroGate = 'pending' | 'load' | 'ask' | 'nogl';

/** Runs `fn` after the load event, at the next idle moment (at most 1.5s
    later). Returns a cancel function for effect cleanup. */
/** Runs `fn` once the page has loaded and then gone QUIET_MS with no long
    task (> 50 ms) on the main thread, at the next idle moment. Returns a
    cancel function. Browsers without long-task timing wait QUIET_MS. */
const QUIET_MS = 3000;
function whenQuietAfterLoad(fn: () => void): () => void {
  let timer = 0;
  let idle = 0;
  let obs: PerformanceObserver | null = null;
  const fire = () => {
    obs?.disconnect();
    if (typeof window.requestIdleCallback === 'function') idle = window.requestIdleCallback(fn, { timeout: 1000 });
    else fn();
  };
  const arm = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(fire, QUIET_MS);
  };
  const start = () => {
    try {
      obs = new PerformanceObserver(arm);
      obs.observe({ type: 'longtask' });
    } catch {
      obs = null;
    }
    arm();
  };
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, { once: true });
  return () => {
    window.removeEventListener('load', start);
    window.clearTimeout(timer);
    obs?.disconnect();
    if (idle) window.cancelIdleCallback(idle);
  };
}

function whenIdleAfterLoad(fn: () => void): () => void {
  let idle = 0;
  let timer = 0;
  const schedule = () => {
    if (typeof window.requestIdleCallback === 'function') idle = window.requestIdleCallback(fn, { timeout: 1500 });
    else timer = window.setTimeout(fn, 200);
  };
  if (document.readyState === 'complete') schedule();
  else window.addEventListener('load', schedule, { once: true });
  return () => {
    window.removeEventListener('load', schedule);
    if (idle) window.cancelIdleCallback(idle);
    if (timer) window.clearTimeout(timer);
  };
}

/**
 * The 3D page's hero visual: the real model, the first thing a visitor sees.
 * It is the page's ONLY viewer (one WebGL context per model). Data-saver asks
 * first, and a browser without WebGL falls back to a note.
 *
 * With a poster (perf pass 2, Dec 2026): the poster paints with the HTML (a
 * ~400-byte blur first) and the model downloads from hydration. The viewer
 * (three.js, ~1 MB of JS that parses in one long task, ~3 s on a slow phone)
 * mounts by itself once the model has arrived, the page has loaded and the
 * main thread has been quiet for 3 s, so it never freezes the page while the
 * visitor starts reading or scrolling. A mouse over the card, a tap on it or
 * Enter on its button mounts it at once. It draws the model in the poster's
 * pose and the poster fades out, so the 3D takes over without a jump. Without a poster the viewer mounts
 * after load + idle, behind the RS loader.
 */
export function ModelHero({ project }: { project: ProjectItem }) {
  const [gate, setGate] = useState<HeroGate>('pending');
  const poster = project.model?.poster;
  const tiers = project.model?.tiers;
  // A model with texture tiers: the file for this connection and device,
  // picked once on the client (textureUpgrade.ts). Others: modelUrl as is.
  const [chosen, setChosen] = useState<{ url: string; tier?: Tier } | null>(null);
  useEffect(() => {
    const tier = tiers ? chooseTier() : undefined;
    const url = tier && tiers ? tiers[tier].model : project.modelUrl;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time client capability probe (the rule flags the first setState only)
    if (url) setChosen({ url, tier });
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const next: HeroGate = !hasWebGL() ? 'nogl' : conn?.saveData ? 'ask' : 'load';
    // Start the model download now, alongside the viewer's own JS chunk,
    // instead of after it (an effect, so first paint never waits on it).
    if (next === 'load' && url) prefetchModel(url);
    if (next !== 'load') {
      setGate(next);
      return;
    }
    if (poster && url) {
      // Mount when there is something to show: the model is here (a failed
      // download mounts too, so the viewer can offer Try again).
      let cancel = () => {};
      let live = true;
      const go = () => {
        if (live) cancel = whenQuietAfterLoad(() => setGate('load'));
      };
      modelReady(url).then(go, go);
      return () => {
        live = false;
        cancel();
      };
    }
    // The viewer's JS (three.js, ~1 MB) parses and compiles in one long task.
    // Mount it once the page has loaded and the main thread is idle, so the
    // title and text paint first and the page answers taps straight away;
    // the model keeps downloading meanwhile (same loading state as before).
    return whenIdleAfterLoad(() => setGate('load'));
  }, [project.modelUrl, poster, tiers]);
  const size = project.model?.specs.find((s) => s.label === 'Size')?.value;
  const modelUrl = chosen?.url ?? project.modelUrl!;

  if (poster && (gate === 'pending' || gate === 'load')) {
    if (gate === 'pending') return <PosterStage poster={poster} title={project.title} onLoad={() => setGate('load')} />;
    return (
      <Suspense fallback={<PosterStage poster={poster} title={project.title} />}>
        <LazyModelViewer modelUrl={modelUrl} title={project.title} variant="hero" poster={<PosterArt poster={poster} />} tiers={tiers} tier={chosen?.tier} />
      </Suspense>
    );
  }

  if (gate === 'load') return <ModelViewer modelUrl={modelUrl} title={project.title} variant="hero" tiers={tiers} tier={chosen?.tier} />;

  if (gate === 'nogl') {
    // No still image here, ever: a short note plus the spec sheet's headline.
    const facts = project.model?.specs.filter((s) => ['Geometry', 'Textures', 'Animation'].includes(s.label)) ?? [];
    return (
      <div className="mv mv--hero">
        <div className="mv__stage mv__stage--placeholder">
          <div className="mv__overlay">
            <span className="mv__msg">3D needs WebGL</span>
            <span className="mv__detail">
              This browser can&apos;t show the live model. Open the page in a current browser to orbit it; the full spec sheet is below.
            </span>
            {facts.length > 0 && (
              <ul className="mv__facts">
                {facts.map((s) => (
                  <li key={s.label}>
                    <span>{s.label}</span> {s.value}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (gate === 'ask') {
    return (
      <div className="mv mv--hero">
        <div className="mv__stage mv__stage--placeholder">
          <button type="button" className="btn btn--primary btn--md mv__engage mv__engage--load" onClick={() => setGate('load')}>
            <Box size={16} aria-hidden="true" /> Load the 3D model{size ? ` · ${size}` : ''}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mv mv--hero">
      <ModelLoading />
    </div>
  );
}

/**
 * The hero of a build with a live model (the "C.2" layout, Reagan, Dec 2026):
 * tags, title and summary beside the model; under them "Tools" (each tool
 * with the features used in it as a dot list) and "What we did" (01–04),
 * then any outside links (portfolio pages, marketplace listings). Credits
 * are not in the hero: they have their own block above the comments
 * (ModelCredits).
 */
export function ModelBuildHero({ project, links }: { project: ProjectItem; links?: ReactNode }) {
  const model = project.model;
  const tools = model?.tools ?? [];
  const did = (model?.whatWeDid ?? []).slice(0, 4);
  return (
    <header className="pj-hero pj-hero--model">
      <div className="pj-hero__head">
        {/* One pill per technique: "A · B · C" in the data becomes three tags. */}
        <div className="pj-pills">
          {project.category.split(' · ').map((tag) => (
            <span key={tag} className="pj-pill">
              {tag}
            </span>
          ))}
        </div>
        <h1 className="pj-title">{project.title}</h1>
        {model?.lede && <p className="pj-lede">{model.lede}</p>}
      </div>
      <div className="pj-hero__media pj-hero__media--model">
        {/* the RS loader's first-paint still, for every model (rsStill.ts); hoisted to <head> once */}
        <style href="mv-rs-still" precedence="default">
          {RS_STILL_CSS}
        </style>
        <ModelHero project={project} />
      </div>
      {(tools.length > 0 || did.length > 0 || links) && (
        <div className="pj-hero__about">
          {tools.length > 0 && (
            <section aria-labelledby="pj-tools-h">
              <h2 className="pj-block__kicker" id="pj-tools-h">
                Tools
              </h2>
              {tools.map((t) => (
                <div key={t.name} className="pj-hero__tool">
                  <p className="pj-hero__tool-name">{t.name}</p>
                  <ul className="pj-hero__dots">
                    {t.techniques.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          )}
          {did.length > 0 && (
            <section aria-labelledby="pj-did-h">
              <h2 className="pj-block__kicker" id="pj-did-h">
                What we did
              </h2>
              <ol className="pj-hero__steps">
                {did.map((x, i) => (
                  <li key={x}>
                    <span className="pj-hero__n" aria-hidden="true">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    {x}
                  </li>
                ))}
              </ol>
            </section>
          )}
          {/* Portfolio pages / marketplace listings, as the site's buttons. */}
          {links}
        </div>
      )}
    </header>
  );
}

/**
 * "Credits & sources" for a build with a live model: its own block, placed
 * directly above the comments (Reagan, Dec 2026). Role first, then the
 * model's credits (model, animation, textures with their links…).
 * `todo` credits are unconfirmed: shown only in development, never live.
 */
export function ModelCredits({ project }: { project: ProjectItem }) {
  const showTodo = process.env.NODE_ENV !== 'production';
  const credits = [
    ...(project.meta?.role ? [{ label: 'Role', value: `Reagan Sagolsem · ${project.meta.role}` }] : []),
    ...(project.model?.credits ?? []),
  ].filter((c) => !('todo' in c && c.todo) || showTodo) as NonNullable<NonNullable<ProjectItem['model']>['credits']>;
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

export function ThreeDTemplate({ project }: { project: ProjectItem }) {
  const gallery = getGallery(project);
  const model = project.model;
  const listings = model?.marketplaces?.filter((m) => m.href) ?? [];
  return (
    <>
      {/* Straight after the hero: what was done, in a few short lines. */}
      {model?.summary?.length ? (
        <Block title="What we did" kicker="The build" id="pj-model">
          <ul className="pj-list pj-did">
            {model.summary.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
          {listings.length > 0 && (
            <div className="pj-links">
              {listings.map((l) => (
                <Button key={l.href} href={l.href} variant="secondary">
                  {l.label}
                </Button>
              ))}
            </div>
          )}
        </Block>
      ) : null}

      {project.youtubeId && (
        <Block title="The reel" kicker="Watch" id="pj-reel">
          <LiteYouTube id={project.youtubeId} title={project.title} poster={(projectSlot(project, 'cover-clean') ?? projectSlot(project, 'cover'))?.src} anchor="video" />
        </Block>
      )}

      {model && !model.summary?.length && (
        <div className="pj-split">
          <section className="pj-card" aria-labelledby="pj-done-h">
            <p className="pj-block__kicker">Breakdown</p>
            <h2 className="pj-card__title pj-card__title--lg" id="pj-done-h">
              What was done
            </h2>
            <ul className="pj-list">
              {model.workDone.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </section>
          <section className="pj-card" aria-labelledby="pj-sw-h">
            <p className="pj-block__kicker">Pipeline</p>
            <h2 className="pj-card__title pj-card__title--lg" id="pj-sw-h">
              Software
            </h2>
            <Stack items={model.software} />
            {listings.length > 0 && (
              <div className="pj-links">
                {listings.map((l) => (
                  <Button key={l.href} href={l.href} variant="secondary">
                    {l.label}
                  </Button>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {project.liveModel && (
        <Block title="Turn it around" kicker="Live 3D" id="pj-live">
          <LiveModel live={project.liveModel} title={project.title} />
        </Block>
      )}

      {project.modelsMadeHere?.length ? (
        <Block title="Models made here" kicker="See them in 3D" id="pj-made-here">
          <ModelLinks slugs={project.modelsMadeHere} />
        </Block>
      ) : null}

      <FeatureBeats items={project.highlights} />

      {gallery.length > 0 && (
        <Block title="Renders" kicker="Stills" id="pj-gallery">
          <Masonry items={gallery} title={project.title} />
        </Block>
      )}

      {!model && project.technologies?.length ? (
        <Block title="Built with" kicker="Stack" id="pj-stack">
          <Stack items={project.technologies} />
        </Block>
      ) : null}
    </>
  );
}

/* =========================================================
   AppTemplate
========================================================= */

const LAYERS: { id: string; label: string; icon: ComponentType<LucideProps>; match: RegExp }[] = [
  { id: 'client', label: 'Client', icon: Monitor, match: /react|next|tailwind|native|figma|chart|three|webgl|ui|android|kotlin|java|webview|unity|typescript/i },
  { id: 'api', label: 'Logic & AI', icon: Server, match: /api|openai|python|agent|mediapipe|tensorflow|vision|automation|batch|antigravity|node/i },
  { id: 'data', label: 'Data', icon: Database, match: /supabase|postgres|prisma|sql|storage|firebase/i },
];

function Architecture({ tech }: { tech: string[] }) {
  // Each tool lands in the first layer it matches, so nothing shows twice.
  const lane = (t: string) => LAYERS.find((l) => l.match.test(t))?.id;
  const lanes = LAYERS.map((l) => ({ ...l, items: tech.filter((t) => lane(t) === l.id) })).filter((l) => l.items.length > 0);
  if (lanes.length < 2) return null;
  return (
    <Block title="How it fits together" kicker="Architecture" id="pj-arch">
      <ol className="pj-arch">
        {lanes.map((l, i) => {
          const Icon = l.icon;
          return (
            <li key={l.id} className="pj-arch__lane">
              <span className="pj-arch__head">
                <Icon size={18} aria-hidden="true" />
                {l.label}
              </span>
              <ul className="pj-chips">
                {l.items.map((t) => (
                  <li key={t} className="pj-chip">
                    {t}
                  </li>
                ))}
              </ul>
              {i < lanes.length - 1 && <span className="pj-arch__arrow" aria-hidden="true" />}
            </li>
          );
        })}
      </ol>
    </Block>
  );
}

export function AppTemplate({ project }: { project: ProjectItem }) {
  const gallery = getGallery(project);
  const mocks = getDeviceMockups(project);
  const phone = project.aspectRatio === '9/16';
  const screens = getScreenSet(project.slug);
  return (
    <>
      {/* Only with the stacked hero, which drops the description. */}
      {hasAppHero(project) && <WhatWeDid project={project} />}

      {screens && (
        <Block title="Inside the app" kicker="Screens" id="pj-screens">
          <ScreenGallery set={screens} />
        </Block>
      )}

      {gallery.length > 0 && !screens && (
        <Block title={phone ? 'On the phone' : 'In the browser'} kicker="Screens" id="pj-gallery">
          <Filmstrip items={gallery} title={project.title} frame={phone ? 'phone' : 'browser'} />
        </Block>
      )}

      <FeatureBeats items={project.highlights} title="Features" kicker="What it does" />

      {project.technologies && <Architecture tech={project.technologies} />}

      {/* Platform and stack now sit in the hero; only the project's own figure stays. */}
      {project.metrics && (
        <dl className="pj-metrics pj-metrics--hero">
          <div className="pj-metric">
            <dt>{project.metrics.label}</dt>
            <dd>{project.metrics.value}</dd>
          </div>
        </dl>
      )}

      {mocks.length > 0 && (
        <Block title="Presented" kicker="Device mockups" id="pj-mocks">
          <Masonry items={mocks} title={`${project.title} mockups`} />
        </Block>
      )}
    </>
  );
}

/* =========================================================
   GraphicTemplate
========================================================= */

export function GraphicTemplate({ project }: { project: ProjectItem }) {
  const brand = project.brand;
  const [surface, setSurface] = useState<'dark' | 'light'>('dark');
  if (!brand) return null;
  // realMediaOnly: the generated board shows AI art, so it is left out.
  const board = project.realMediaOnly ? null : getV2Asset(brand.boardSlot);
  const after = brand.compare ? getV2Asset(brand.compare.after.slot) : null;
  const boards = [
    board && { src: board.src, alt: board.alt, w: board.w, h: board.h, label: 'Design board', anchor: 'board-1' },
    ...getDeviceMockups({ ...project, slug: brand.productSlug }).map((m, i) => ({ ...m, anchor: `board-${i + 2}` })),
  ].filter(Boolean) as { src: string; alt: string; w: number; h: number; label?: string; anchor: string }[];

  return (
    <>
      {project.logo && (
        <Block title="The mark" kicker="Logo" id="pj-logo">
          <div className={`pj-logo-stage pj-logo-stage--${surface}`}>
            <Image src={project.logo} alt={`${project.title} logo on a ${surface} background`} width={320} height={320} className="pj-logo-stage__img" />
            <div className="pj-seg" role="radiogroup" aria-label="Background">
              {(['dark', 'light'] as const).map((s) => (
                <button key={s} type="button" role="radio" aria-checked={surface === s} className="pj-seg__btn" onClick={() => setSurface(s)}>
                  On {s}
                </button>
              ))}
            </div>
          </div>
        </Block>
      )}

      <Block title="Palette" kicker="Colour · click to copy" id="pj-palette">
        <Palette colors={brand.palette} />
      </Block>

      {brand.typefaces && brand.typefaces.length > 0 && (
        <Block title="Type" kicker="Specimen" id="pj-type">
          <div className="pj-grid pj-grid--2">
            {brand.typefaces.map((t) => (
              <figure key={t.name} className="pj-card pj-specimen" style={{ fontFamily: SPECIMEN_FONT[t.family] }}>
                <span className="pj-specimen__glyphs" aria-hidden="true">
                  Aa
                </span>
                <figcaption>
                  <span className="pj-specimen__name">{t.name}</span>
                  <span className="pj-specimen__role">{t.role}</span>
                </figcaption>
                <p className="pj-specimen__sample">The quick brown fox jumps over the lazy dog — 0123456789</p>
              </figure>
            ))}
          </div>
        </Block>
      )}

      {brand.compare && after && (
        <Block title="From screen to showcase" kicker="Before / after" id="pj-compare">
          <BeforeAfter
            before={{ src: brand.compare.before.src, label: brand.compare.before.label, alt: `${project.title}: raw product screen` }}
            after={{ src: after.src, label: brand.compare.after.label, alt: after.alt }}
          />
        </Block>
      )}

      {boards.length > 0 && (
        <Block title="Boards" kicker="Gallery" id="pj-gallery">
          <Masonry items={boards} title={project.title} />
        </Block>
      )}

      <FeatureBeats items={project.highlights} title="Decisions" kicker="Why it looks like this" />
    </>
  );
}


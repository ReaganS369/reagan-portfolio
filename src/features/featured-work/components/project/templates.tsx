/** @format */

'use client';

import { useEffect, useState, type ComponentType, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import {
  Box,
  Cpu,
  Database,
  Download,
  Gamepad2,
  Globe,
  Layers,
  Monitor,
  Server,
  Sparkles,
  Target,
  Workflow,
  type LucideProps,
} from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import { getV2Asset } from '@/src/config/v2Assets';
import type { ProjectItem } from '../../data/projectsData';
import { getDeviceMockups, getGallery, projectSlot } from '../../lib/projectMedia';
import { SPECIMEN_FONT } from '../../lib/specimenFonts';
import { BeforeAfter, Filmstrip, Masonry, Palette } from './galleries';
import { Block, LiteYouTube } from './media';
// The hero's loader / "Load the 3D model" placeholder renders before the lazy
// viewer chunk (and its CSS) loads, so the stylesheet is imported here too
// (Round 3: on touch the button showed unstyled, with no stage behind it).
import './model-viewer.css';

/** Stage shown while the viewer chunk or the model itself is on its way. */
function ModelLoading() {
  return (
    <div className="mv__stage mv__stage--placeholder" role="status" aria-live="polite">
      <div className="mv__overlay">
        <span className="mv__msg">Loading model…</span>
        <span className="mv__bar" aria-hidden="true">
          <span className="mv__bar-fill is-indeterminate" style={{ transform: 'scaleX(0.35)' }} />
        </span>
      </div>
    </div>
  );
}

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
      <ul className={`pj-grid pj-grid--${beats.length >= 4 ? 4 : beats.length}`}>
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
  const github = project.links.find((l) => l.href.includes('github.com'));
  return (
    <>
      {project.youtubeId && (
        <Block title="Gameplay" kicker="Watch" id="pj-trailer">
          <LiteYouTube id={project.youtubeId} title={`${project.title} gameplay`} anchor="video" />
        </Block>
      )}

      <div className="pj-split">
        <section className="pj-card pj-play" aria-labelledby="pj-play-h">
          <p className="pj-block__kicker">Play it</p>
          <h2 className="pj-card__title pj-card__title--lg" id="pj-play-h">
            {project.build ? `Get the ${project.build.platform.split(' ')[0]} build` : 'Build status'}
          </h2>
          <dl className="pj-kv">
            <div>
              <dt>Platform</dt>
              <dd>{project.build?.platform ?? project.meta?.platform ?? '—'}</dd>
            </div>
            {project.build?.size && (
              <div>
                <dt>Download</dt>
                <dd>{project.build.size}</dd>
              </div>
            )}
            {project.build?.version && (
              <div>
                <dt>Version</dt>
                <dd>{project.build.version}</dd>
              </div>
            )}
            <div>
              <dt>Status</dt>
              <dd>{project.statusBadge}</dd>
            </div>
          </dl>
          {project.build ? (
            <Button href={project.build.href} external={false} download variant="primary" size="lg" icon={<Download />} block>
              Download APK{project.build.size ? ` · ${project.build.size}` : ''}
            </Button>
          ) : github ? (
            <>
              <p className="pj-card__body">No public build yet — the source is open.</p>
              <Button href={github.href} variant="secondary" block>
                Read the source
              </Button>
            </>
          ) : (
            <p className="pj-card__body">Studio project — there&apos;s no public build.</p>
          )}
        </section>

        {project.controls && (
          <section className="pj-card pj-controls" aria-labelledby="pj-controls-h">
            <p className="pj-block__kicker">How it plays</p>
            <h2 className="pj-card__title pj-card__title--lg" id="pj-controls-h">
              <Gamepad2 size={20} aria-hidden="true" /> {project.controls.input}
            </h2>
            <dl className="pj-kv">
              {project.controls.notes.map((n) => (
                <div key={n.label}>
                  <dt>{n.label}</dt>
                  <dd>{n.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </div>

      <FeatureBeats items={project.highlights} title="Mechanics" kicker="Feature beats" />

      {gallery.length > 0 && (
        <Block title="Screens" kicker="Gallery" id="pj-gallery">
          <Filmstrip items={gallery} title={project.title} frame={project.aspectRatio === '9/16' ? 'phone' : 'none'} />
        </Block>
      )}

      {project.technologies?.length ? (
        <Block title="Built with" kicker="Stack" id="pj-stack">
          <Stack items={project.technologies} />
        </Block>
      ) : null}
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

/**
 * The 3D page's hero visual: the real model, the first thing a visitor sees.
 * It is the page's ONLY viewer (one WebGL context per model). The model loads
 * as soon as the page hydrates; data-saver asks first, and a browser without
 * WebGL falls back to the still cover.
 */
export function ModelHero({ project }: { project: ProjectItem }) {
  const [gate, setGate] = useState<HeroGate>('pending');
  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time client capability probe
    setGate(!hasWebGL() ? 'nogl' : conn?.saveData ? 'ask' : 'load');
  }, []);
  const size = project.model?.specs.find((s) => s.label === 'Size')?.value;

  if (gate === 'load') return <ModelViewer modelUrl={project.modelUrl!} title={project.title} variant="hero" />;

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
          <button type="button" className="mv__engage mv__engage--load" onClick={() => setGate('load')}>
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
 * The hero of a build with a live model: tag, title and the model read as
 * one piece; under them the tools (each big, its techniques small) and the
 * credits / sources. No pitch paragraph and no status pill (Reagan, Dec 2026).
 */
export function ModelBuildHero({ project, links }: { project: ProjectItem; links?: ReactNode }) {
  const model = project.model;
  const tools = model?.tools ?? [];
  // Unconfirmed sources are visible while developing, never on the live site.
  const showTodo = process.env.NODE_ENV !== 'production';
  const credits = [
    ...(project.meta?.role ? [{ label: 'Role', value: `Reagan Sagolsem · ${project.meta.role}` }] : []),
    ...(model?.credits ?? []),
  ].filter((c) => !('todo' in c && c.todo) || showTodo) as NonNullable<NonNullable<ProjectItem['model']>['credits']>;
  return (
    <header className="pj-hero pj-hero--model">
      <div className="pj-hero__head">
        <div className="pj-pills">
          <span className="pj-pill">{project.category}</span>
        </div>
        <h1 className="pj-title">{project.title}</h1>
      </div>
      <div className="pj-hero__media pj-hero__media--model">
        <ModelHero project={project} />
      </div>
      {(tools.length > 0 || credits.length > 0 || links) && (
        <div className="pj-hero__about">
          {tools.length > 0 && (
            <section className="pj-tools" aria-labelledby="pj-tools-h">
              <h2 className="pj-block__kicker" id="pj-tools-h">
                Tools
              </h2>
              <ul className="pj-tools__list">
                {tools.map((t) => (
                  <li key={t.name} className="pj-tool">
                    <span className="pj-tool__name">{t.name}</span>
                    <span className="pj-tool__how">{t.techniques.join(' · ')}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {credits.length > 0 && (
            <section className="pj-credits" aria-labelledby="pj-credits-h">
              <h2 className="pj-block__kicker" id="pj-credits-h">
                Credits &amp; sources
              </h2>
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
            </section>
          )}
          {links}
        </div>
      )}
    </header>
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

function LivePreview({ href, title }: { href: string; title: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="pj-live">
      {open ? (
        <div className="pj-frame pj-frame--browser pj-live__frame">
          <span className="pj-frame__chrome" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <iframe src={href} title={`${title} — live preview`} loading="lazy" sandbox="allow-scripts allow-same-origin allow-forms" referrerPolicy="no-referrer" />
        </div>
      ) : (
        <Button variant="ghost" icon={<Globe />} onClick={() => setOpen(true)}>
          Preview the live site here
        </Button>
      )}
    </div>
  );
}

export function AppTemplate({ project }: { project: ProjectItem }) {
  const gallery = getGallery(project);
  const mocks = getDeviceMockups(project);
  const live = project.links.find((l) => /live|website|visit/i.test(l.label) && /^https?:/.test(l.href));
  const phone = project.aspectRatio === '9/16';
  return (
    <>
      {gallery.length > 0 && (
        <Block title={phone ? 'On the phone' : 'In the browser'} kicker="Screens" id="pj-gallery">
          <Filmstrip items={gallery} title={project.title} frame={phone ? 'phone' : 'browser'} />
        </Block>
      )}

      {live && <LivePreview href={live.href} title={project.title} />}

      <FeatureBeats items={project.highlights} title="Features" kicker="What it does" />

      {project.technologies && <Architecture tech={project.technologies} />}

      {project.metrics && (
        <dl className="pj-metrics pj-metrics--hero">
          <div className="pj-metric">
            <dt>{project.metrics.label}</dt>
            <dd>{project.metrics.value}</dd>
          </div>
          {project.meta?.platform && (
            <div className="pj-metric">
              <dt>Platform</dt>
              <dd>{project.meta.platform}</dd>
            </div>
          )}
          {project.technologies && (
            <div className="pj-metric">
              <dt>Stack size</dt>
              <dd>{project.technologies.length} tools</dd>
            </div>
          )}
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
  const board = getV2Asset(brand.boardSlot);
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


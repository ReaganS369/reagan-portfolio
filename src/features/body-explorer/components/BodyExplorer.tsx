/** @format */

'use client';

import { Component, Suspense, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import { useSearchParams } from 'next/navigation';
import { Box as BoxIcon, Brain, List, ZoomOut } from 'lucide-react';
import { useSkillMind } from '@/src/features/brain-skills/hooks/useSkillMind';
import { prefetchModel } from '@/src/features/featured-work/components/project/modelFetch';
import { COMPACT_LAYOUT_QUERY } from '@/src/lib/breakpoints';
import { useMediaQuery } from '@/src/hooks/useMediaQuery';
import { usePrefersReducedMotion } from '@/src/hooks/usePrefersReducedMotion';
import { HEART_MODEL_URL } from '@/src/lib/storage';
import {
  AT_BODY,
  atFromQuery,
  atToQuery,
  buildBodyModel,
  crumbsFor,
  normalizeAt,
  parentAt,
  sameAt,
  type BodyAt,
} from '../lib/bodyTree';
import type { PaperFigure } from '../lib/paperCut';
import type { Palette } from './BodyScene';
import { BodyPanel } from './BodyPanel';
import '@/src/features/brain-skills/styles/brain-explorer.css';
import '../styles/body-explorer.css';

/* three.js, R3F and the scene load only when the 3D view is shown. */
const BodyScene = dynamic(() => import('./BodyScene'), { ssr: false, loading: () => null });
/* The previous /stats (the brain explorer), kept behind the Classic switch. */
const SkillsLab = dynamic(() => import('@/src/features/skills-lab/components/SkillsLab').then((m) => m.SkillsLab));

type Mode = '3d' | 'list' | 'classic';

/** Whether this device should start in 3D. Measured once, on the client. */
interface Caps {
  webgl: boolean;
  slow: boolean;
}

let capsCache: Caps | null = null;

function readCaps(): Caps {
  if (capsCache) return capsCache;
  let webgl = false;
  try {
    const c = document.createElement('canvas');
    const gl = (c.getContext('webgl2') ?? c.getContext('webgl')) as WebGLRenderingContext | null;
    webgl = !!gl;
    // a probe only: free the context (one WebGL context per page)
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    webgl = false;
  }
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  const slow = (nav.hardwareConcurrency ?? 8) <= 2 || (nav.deviceMemory ?? 8) <= 2 || !!nav.connection?.saveData;
  capsCache = { webgl, slow };
  return capsCache;
}

const noSubscribe = () => () => {};

/**
 * The same choice as `why3dOff` below, made before first paint by an inline
 * script in the static fallback (perf pass 2, Dec 2026). When this device
 * will open the list (no WebGL, low power, data saver or reduced motion),
 * the fallback already takes the list layout and shows the note with its
 * real text, so neither the note nor the list pushes the page down when the
 * explorer arrives. The fallback is client-rendered away, never hydrated, so
 * editing its DOM here is safe. Keep the texts in step with `why3dOff`.
 */
const LIST_PROBE = `(function(){try{
var s=document.currentScript&&document.currentScript.closest('.bx');if(!s)return;
var v=new URLSearchParams(location.search).get('view');if(v==='classic')return;
var gl=false;try{var c=document.createElement('canvas'),x=c.getContext('webgl2')||c.getContext('webgl');gl=!!x;var l=x&&x.getExtension('WEBGL_lose_context');l&&l.loseContext();}catch(e){}
var n=navigator,slow=(n.hardwareConcurrency||8)<=2||(n.deviceMemory||8)<=2||!!(n.connection&&n.connection.saveData);
var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
var list=v==='list'||(v==='3d'?!gl:(!gl||slow||rm));if(!list)return;
s.classList.add('bx--list');var st=s.querySelector('.bx-stage');st&&st.remove();
if(v==='list')return;
var t=!gl?'This browser cannot show 3D, so here is the list.':v==='3d'?'':rm?'Reduced motion is on, so the list opens first.':'This device looks low on power, so the list opens first.';
if(!t)return;var p=s.querySelector('.bx-note');if(!p)return;p.hidden=false;p.firstChild.textContent=t+' ';
if(!gl)p.lastChild.remove();
}catch(e){}})()`;

class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn('[body explorer] 3D view failed, showing the list', error);
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function readPalette(el: HTMLElement): Palette {
  const css = getComputedStyle(el);
  const v = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
  return {
    primary: v('--primary', '#f58a1f'),
    dark: v('--dark', '#1d1010'),
    light: v('--light', '#f2efe7'),
    border: v('--border', '#352020'),
    paper: [v('--mind-paper-0', '#e9a24e'), v('--mind-paper-1', '#d98a36'), v('--mind-paper-2', '#f2b968'), v('--mind-paper-3', '#c97a2c')],
    lit: v('--mind-lit', '#fde2b0'),
    fold: v('--mind-fold', '#7a3e16'),
    edge: v('--mind-edge', '#8a4a1c'),
  };
}

function Skeleton({ label }: { label: string }) {
  return (
    <div className="bx-skeleton" aria-hidden="true">
      <div className="bx-skeleton__figure">
        <span className="bx-skeleton__head" />
        <span className="bx-skeleton__arms" />
        <span className="bx-skeleton__torso" />
        <span className="bx-skeleton__legs" />
      </div>
      <span className="bx-skeleton__label">{label}</span>
    </div>
  );
}

const HEADING_ID = 'bx-panel-title';

/**
 * /stats: Reagan's skills on his own body, in 3D. The paper-cut character
 * stands in a T-pose; each part holds one skill group; zooming into the head
 * opens the brain, into the chest the heart and lungs. The level in view
 * lives in the address (`?part=`, `?organ=`, `?skill=`), so Back walks out
 * and any level can be linked. `?view=list` is the plain list, `?view=classic`
 * the previous brain explorer.
 */
export function BodyExplorer() {
  return (
    <Suspense fallback={<BodyExplorerFallback />}>
      <BodyExplorerInner />
    </Suspense>
  );
}

/**
 * The static first paint (the page prerenders without the address, so the
 * explorer itself renders on the client). Same header, bar and stage boxes as
 * the loaded explorer, so the title paints at once (LCP) and nothing below
 * it, the footer included, moves when the explorer arrives (CLS).
 */
function BodyExplorerFallback() {
  return (
    <section className="bx mind-theme" aria-labelledby="bx-title" aria-busy="true">
      <BodyIntro />
      <div className="bx-bar bx-bar--placeholder" aria-hidden="true" />
      {/* filled in by LIST_PROBE when this device opens the list */}
      <p className="bx-note" aria-hidden="true" hidden>
        <span />
        <span className="bx-note__btn">Show the 3D body</span>
      </p>
      <div className="bx-layout">
        <div className="bx-stage">
          <Skeleton label="Loading skills…" />
        </div>
        <aside className="bx-panel" aria-hidden="true">
          <div className="bx-panel__body">
            <span className="bx-line bx-line--short" />
            <span className="bx-line" />
            <span className="bx-line" />
            <span className="bx-line bx-line--mid" />
          </div>
        </aside>
      </div>
      <script dangerouslySetInnerHTML={{ __html: LIST_PROBE }} />
    </section>
  );
}

function BodyIntro() {
  return (
    <header className="bx__intro">
      <span className="bx__eyebrow">What I&apos;m made of</span>
      <h1 id="bx-title" className="bx__title">
        Explore the body
      </h1>
      <p className="bx__sub">
        Every part of me holds one group of skills. Turn me around, zoom into my head to open the brain, or into my
        chest to find the heart.
      </p>
    </header>
  );
}

function BodyExplorerInner() {
  const params = useSearchParams();
  const view = params.get('view');
  const { status, index, retry } = useSkillMind();
  const model = useMemo(() => (index ? buildBodyModel(index) : null), [index]);
  const compact = useMediaQuery(COMPACT_LAYOUT_QUERY, true);
  const reducedMotion = usePrefersReducedMotion();

  const rawPart = params.get('part');
  const rawOrgan = params.get('organ');
  const rawSkill = params.get('skill');
  const at = useMemo(
    () =>
      model && index
        ? normalizeAt(model, index, { part: rawPart as BodyAt['part'], organ: rawOrgan as BodyAt['organ'], skill: rawSkill })
        : AT_BODY,
    [model, index, rawPart, rawOrgan, rawSkill],
  );

  const go = useCallback((next: BodyAt) => {
    const query = new URLSearchParams(window.location.search);
    if (sameAt(atFromQuery(query), next)) return;
    atToQuery(next, query);
    const text = query.toString();
    window.history.pushState(null, '', text ? `?${text}` : window.location.pathname);
  }, []);

  const setView = useCallback((next: Mode | null) => {
    const query = new URLSearchParams(window.location.search);
    if (next) query.set('view', next);
    else query.delete('view');
    const text = query.toString();
    window.history.replaceState(null, '', text ? `?${text}` : window.location.pathname);
  }, []);

  /* ---------- what to show ---------- */
  // Known on the first client render (this subtree is client-rendered, never
  // hydrated), so the list and its note are in place from the first paint;
  // null only if it is ever server-rendered (then after hydration).
  const caps = useSyncExternalStore(noSubscribe, readCaps, () => null);
  const [sceneFailed, setSceneFailed] = useState(false);

  const auto3d = !!caps && caps.webgl && !caps.slow && !reducedMotion;
  const can3d = !!caps?.webgl && !sceneFailed;
  const mode: Mode | null =
    view === 'classic' ? 'classic' : view === 'list' ? 'list' : !caps ? null : view === '3d' ? (can3d ? '3d' : 'list') : auto3d && !sceneFailed ? '3d' : 'list';
  const why3dOff =
    mode !== 'list' || view === 'list'
      ? null
      : sceneFailed
        ? 'The 3D view stopped working on this device, so here is the list.'
        : !caps?.webgl
          ? 'This browser cannot show 3D, so here is the list.'
          : reducedMotion
            ? 'Reduced motion is on, so the list opens first.'
            : 'This device looks low on power, so the list opens first.';

  /* ---------- paper figure, palette ---------- */
  const root = useRef<HTMLElement>(null);
  const [palette, setPalette] = useState<Palette | null>(null);
  const [figure, setFigure] = useState<PaperFigure | null>(null);
  const [cut, setCut] = useState<{ done: number; total: number }>({ done: 0, total: 0 });
  useEffect(() => {
    if (mode !== '3d' || figure) return;
    let live = true;
    if (root.current) setPalette(readPalette(root.current));
    const density = (compact ? 1 : 1.6) * Math.min(1.5, window.devicePixelRatio || 1);
    import('../lib/paperCut')
      .then((m) => m.cutPaperFigure(density, (done, total) => live && setCut({ done, total })))
      .then(
        (f) => live && setFigure(f),
        (e: unknown) => {
          console.warn('[body explorer] could not cut the paper figure', e);
          if (live) setSceneFailed(true);
        },
      );
    return () => {
      live = false;
    };
  }, [mode, figure, compact]);

  /* ---------- hover, heart prefetch, keys, focus ---------- */
  const [hover, setHover] = useState<string | null>(null);
  useEffect(() => {
    if (hover === 'chest' || hover === 'heart' || at.part === 'chest') prefetchModel(HEART_MODEL_URL);
  }, [hover, at.part]);

  // Esc zooms out one level from anywhere on the page, unless something else
  // (a text field, an open dialog) is using it
  const escape = useRef<() => void>(() => {});
  useEffect(() => {
    escape.current = () => {
      if (model && index && at.part) go(parentAt(model, index, at));
    };
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest('input, textarea, select, [role="dialog"], dialog')) return;
      escape.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // after a step in or out, the panel's heading takes focus, so a screen
  // reader reads the new level (without scrolling the page)
  const first = useRef(true);
  const stageRef = useRef<HTMLDivElement>(null);
  const compactRef = useRef(compact);
  const motionRef = useRef(reducedMotion);
  useEffect(() => {
    compactRef.current = compact;
    motionRef.current = reducedMotion;
  });
  const atKey = `${at.part}|${at.organ}|${at.skill}`;
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    // only when the step came from the panel or the bar (or the button pressed
    // has just gone away with the old level), never away from the 3D view
    const active = document.activeElement;
    if (!active || active === document.body || active.closest('.bx-panel, .bx-bar')) {
      document.getElementById(HEADING_ID)?.focus({ preventScroll: true });
      // on a phone the list sits under the 3D view: bring the view back up,
      // so the zoom is seen (the new list starts right under it)
      const stage = stageRef.current;
      if (stage && compactRef.current && stage.getBoundingClientRect().top < 0) {
        stage.scrollIntoView({ block: 'start', behavior: motionRef.current ? 'auto' : 'smooth' });
      }
    }
  }, [atKey]);

  const crumbs = model && index ? crumbsFor(model, index, at) : [];

  /* ---------- classic ---------- */
  const switcher = (
    <div className="bx-switch" role="group" aria-label="View">
      {(
        [
          ['3d', '3D body', BoxIcon],
          ['list', 'List', List],
          ['classic', 'Classic brain', Brain],
        ] as const
      ).map(([id, label, Icon]) => {
        const pressed = mode === id;
        const disabled = id === '3d' && caps !== null && !can3d;
        return (
          <button
            key={id}
            type="button"
            className="bx-switch__btn"
            aria-pressed={pressed}
            disabled={disabled}
            title={disabled ? 'This browser cannot show 3D' : undefined}
            onClick={() => setView(id === '3d' && auto3d ? null : id)}
          >
            <Icon size={16} aria-hidden="true" />
            {label}
          </button>
        );
      })}
    </div>
  );

  if (mode === 'classic') {
    return (
      <>
        <div className="bx-classic-bar">{switcher}</div>
        <SkillsLab />
      </>
    );
  }

  const ready = status === 'ready' && model && index;
  const stageLabel =
    status === 'error'
      ? 'The skill map did not load.'
      : status === 'empty'
        ? 'No skills published yet.'
        : !ready
          ? 'Loading skills…'
          : cut.total
            ? `Cutting paper layers · ${cut.done} of ${cut.total}`
            : 'Cutting paper layers…';

  return (
    <section ref={root} className={`bx mind-theme${mode === 'list' ? ' bx--list' : ''}`} aria-labelledby="bx-title">
      <BodyIntro />

      <div className="bx-bar">
        <nav className="bx-crumbs" aria-label="Where you are">
          <ol>
            {crumbs.map((c, i) => (
              <li key={i}>
                {i === crumbs.length - 1 ? (
                  <span aria-current="location">{c.label}</span>
                ) : (
                  <button type="button" onClick={() => go(c.at)}>
                    {c.label}
                  </button>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <div className="bx-bar__end">
          <button
            type="button"
            className="bx-out"
            aria-label="Zoom out"
            disabled={!at.part || !model || !index}
            onClick={() => model && index && go(parentAt(model, index, at))}
          >
            <ZoomOut size={18} aria-hidden="true" />
            <span className="bx-out__label">Zoom out</span>
          </button>
          {switcher}
        </div>
      </div>
      {why3dOff && (
        <p className="bx-note">
          {why3dOff}{' '}
          {can3d && (
            <button type="button" className="bx-note__btn" onClick={() => setView('3d')}>
              Show the 3D body
            </button>
          )}
        </p>
      )}

      <div className="bx-layout">
        {mode !== 'list' && (
          <div ref={stageRef} className="bx-stage" role="region" aria-label="3D body. The list beside it has the same parts and skills as buttons.">
            {ready && figure && palette ? (
              <SceneBoundary onError={() => setSceneFailed(true)}>
                <BodyScene
                  figure={figure}
                  model={model}
                  index={index}
                  at={at}
                  hover={hover}
                  onHover={setHover}
                  onGo={go}
                  palette={palette}
                  reducedMotion={reducedMotion}
                  compact={compact}
                />
              </SceneBoundary>
            ) : (
              <Skeleton label={stageLabel} />
            )}
            {status === 'error' && (
              <button type="button" className="bx-out bx-stage__retry" onClick={retry}>
                Try again
              </button>
            )}
            <p className="bx-stage__hint" aria-hidden="true">
              {compact ? 'Drag to turn · pinch to zoom · tap a part' : 'Drag to turn · scroll to zoom · click a part · Esc zooms out'}
            </p>
          </div>
        )}
        <aside className="bx-panel" aria-label="Skills in view">
          {ready ? (
            <BodyPanel model={model} index={index} at={at} hover={hover} onHover={setHover} onGo={go} headingId={HEADING_ID} />
          ) : (
            <div className="bx-panel__body" aria-busy="true">
              <span className="bx-line bx-line--short" />
              <span className="bx-line" />
              <span className="bx-line" />
              <span className="bx-line bx-line--mid" />
              {status === 'error' && (
                <p className="bx-panel__text">
                  The skill map did not load.{' '}
                  <button type="button" className="bx-note__btn" onClick={retry}>
                    Try again
                  </button>
                </p>
              )}
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}

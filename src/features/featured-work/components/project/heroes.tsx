/** @format */

'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  ExternalLink,
  Lock,
  Monitor,
  MousePointerClick,
  Pause,
  Play,
  Smartphone,
  X,
} from 'lucide-react';
import { useFocusTrap } from '@/src/hooks/useFocusTrap';
import type { ProjectItem } from '../../data/projectsData';
import type { FrameStatus } from '../../lib/liveFrame';
import { getGallery, getLiveLink, type MediaItem } from '../../lib/projectMedia';
import { FadeImage } from './media';
import { APP_HERO_MEDIA } from './heroMedia';
import './heroes.css';

/* =========================================================
   Template heroes. The shell keeps the breadcrumb, pills, title, meta and
   links; these replace only its media box (`.pj-hero__media`).
   - AppHero: the real product — the live site in a browser frame, real
     screens in a phone frame, and an interactive preview on request.
========================================================= */

/** The desktop width the live site is laid out at inside the hero frame,
    then scaled down to fit, so it shows its real desktop layout. */
const VIRTUAL_W = 1280;
const CYCLE_MS = 3800;

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return reduced;
}

/** Desktop pointer on a normal connection: worth loading the live site
    straight away. Touch and data-saver get the screenshot until asked. */
function canAutoEmbed() {
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 961px)').matches && !conn?.saveData;
}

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

/** One line under the title: the build's summary, else the description's
    first sentence. */
function HeroSummary({ project }: { project: ProjectItem }) {
  const line = project.summary ?? project.description.split(/(?<=\.)\s+(?=[A-Z])/)[0];
  if (!line) return null;
  return <p className="hx-summary">{line}</p>;
}

/** The stack, readable: the main tool large, the rest underneath. Sits
    beside the product in the stacked hero (the shell's small meta row is
    hidden there). */
function HeroStack({ project }: { project: ProjectItem }) {
  const tech = project.technologies ?? [];
  if (tech.length === 0) return null;
  const [main, ...rest] = tech;
  return (
    <div className="hx-stack">
      <p className="hx-stack__kicker">Built with</p>
      <p className="hx-stack__main">{main}</p>
      {rest.length > 0 && (
        <ul className="hx-stack__rest" aria-label="Also used">
          {rest.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* =========================================================
   AppHero
========================================================= */

/** True when an app build has something real to open on. */
export function hasAppHero(project: ProjectItem) {
  return Boolean(
    APP_HERO_MEDIA[project.slug] || getLiveLink(project) || project.liveCapture || getGallery(project).length > 0,
  );
}

function hostOf(url: string | undefined) {
  if (!url) return undefined;
  try {
    return new URL(url).host;
  } catch {
    return undefined;
  }
}

/** The live site, scaled down from VIRTUAL_W to the frame's width. Not
    interactive here: it sits under a shield that opens the real preview. */
function ScaledLiveSite({ src, title, onLoaded }: { src: string; title: string; onLoaded: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / VIRTUAL_W));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className="ah-live" style={{ '--ah-s': scale || 0.5 } as CSSProperties} inert>
      {scale > 0 && (
        <iframe
          src={src}
          title={`${title} — live site`}
          tabIndex={-1}
          aria-hidden="true"
          sandbox="allow-scripts allow-same-origin"
          referrerPolicy="strict-origin-when-cross-origin"
          onLoad={onLoaded}
        />
      )}
    </div>
  );
}

function BrowserFrame({
  project,
  live,
  host,
  poster,
  embed,
  onOpen,
}: {
  project: ProjectItem;
  live?: string;
  host: string;
  poster?: string;
  embed: boolean;
  onOpen?: () => void;
}) {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="ah-browser">
      <div className="ah-browser__bar" aria-hidden="true">
        <span className="ah-dots">
          <i />
          <i />
          <i />
        </span>
        <span className="ah-url">
          <Lock size={11} />
          {host}
        </span>
      </div>
      <div className={`ah-browser__screen${loaded ? ' is-live' : ''}`}>
        {poster && (
          <FadeImage
            src={poster}
            alt={`${project.title}: the live site's home screen`}
            sizes="(max-width: 960px) 92vw, 640px"
            priority
            className="ah-poster"
          />
        )}
        {embed && live && <ScaledLiveSite src={live} title={project.title} onLoaded={() => setLoaded(true)} />}
        {onOpen && (
          <button type="button" className="ah-shield" onClick={onOpen}>
            <span className="ah-shield__pill">
              <MousePointerClick size={15} aria-hidden="true" /> Try it here
            </span>
            <span className="sr-only">: opens an interactive preview of {project.title}</span>
          </button>
        )}
      </div>
    </div>
  );
}

function PhoneShots({
  shots,
  index,
  back,
  side,
}: {
  shots: MediaItem[];
  index: number;
  /** A phone beside the main one: purely decorative. */
  back?: boolean;
  side?: 'left' | 'right';
}) {
  // Only the current and next shot are mounted, so a long gallery doesn't
  // load every image up front.
  const show = new Set([index, (index + 1) % shots.length]);
  return (
    <div className={`ah-phone${back ? ' ah-phone--back' : ''}${side ? ` ah-phone--${side}` : ''}`} aria-hidden={back || undefined}>
      <span className="ah-phone__notch" aria-hidden="true" />
      <div className="ah-phone__screen">
        {shots.map((s, i) =>
          show.has(i) ? (
            <div key={s.src} className={`ah-phone__shot${i === index ? ' is-on' : ''}`}>
              <FadeImage src={s.src} alt={back || i !== index ? '' : s.alt} sizes="280px" priority={!back && i === 0} />
            </div>
          ) : null,
        )}
      </div>
    </div>
  );
}

function LiveDialog({
  url,
  host,
  title,
  initial,
  onClose,
}: {
  url: string;
  host: string;
  title: string;
  initial: 'desktop' | 'phone';
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [device, setDevice] = useState(initial);
  const [loaded, setLoaded] = useState(false);
  useFocusTrap(ref, true, onClose);
  useEffect(() => {
    const body = document.body;
    const prev = body.style.overflow;
    body.style.overflow = 'hidden';
    return () => {
      body.style.overflow = prev;
    };
  }, []);
  return (
    <div
      ref={ref}
      className="ah-dialog"
      role="dialog"
      aria-modal="true"
      aria-label={`${title} — live preview`}
      tabIndex={-1}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="ah-dialog__bar">
        <span className="ah-url ah-url--lg">
          <Lock size={12} aria-hidden="true" />
          {host}
        </span>
        <div className="pj-seg ah-dialog__seg" role="radiogroup" aria-label="Preview size">
          {(
            [
              ['desktop', 'Desktop', Monitor],
              ['phone', 'Phone', Smartphone],
            ] as const
          ).map(([d, label, Icon]) => (
            <button key={d} type="button" role="radio" aria-checked={device === d} className="pj-seg__btn" onClick={() => setDevice(d)}>
              <Icon size={14} aria-hidden="true" /> {label}
            </button>
          ))}
        </div>
        <span className="ah-dialog__tools">
          <a href={url} target="_blank" rel="noopener noreferrer" className="pj-icon-btn" aria-label={`Open ${host} in a new tab`}>
            <ExternalLink size={18} aria-hidden="true" />
          </a>
          <button type="button" className="pj-icon-btn" onClick={onClose} aria-label="Close the preview">
            <X size={20} aria-hidden="true" />
          </button>
        </span>
      </div>
      <div
        className={`ah-dialog__stage ah-dialog__stage--${device}`}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div className="ah-dialog__frame">
          {!loaded && <span className="ah-dialog__loading">Loading {host}…</span>}
          <iframe
            src={url}
            title={`${title} — live preview`}
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
            referrerPolicy="strict-origin-when-cross-origin"
            onLoad={() => setLoaded(true)}
          />
        </div>
      </div>
    </div>
  );
}

export function AppHero({ project, frame }: { project: ProjectItem; frame: FrameStatus }) {
  const live = getLiveLink(project);
  const host = hostOf(live) ?? project.shortTitle ?? project.title;
  const gallery = getGallery(project);
  const cap = project.liveCapture;
  const phoneLead = project.aspectRatio === '9/16';
  const canFrame = Boolean(live) && frame !== 'blocked';

  const desktopPoster = phoneLead ? undefined : (cap?.desktop ?? gallery[0]?.src);
  const phoneShots: MediaItem[] = phoneLead
    ? gallery
    : cap?.phone
      ? [{ src: cap.phone, alt: `${project.title} on a phone`, w: 780, h: 1688 }]
      : [];
  // Phone-first products with nothing to show in a browser frame lead with
  // the phone; everything else leads with the browser.
  const lead: 'desktop' | 'phone' = phoneLead || (!desktopPoster && !canFrame) ? 'phone' : 'desktop';

  const [embed, setEmbed] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!canFrame || lead !== 'desktop' || APP_HERO_MEDIA[project.slug]) return;
    // No screenshot to stand in: load the site whatever the device.
    if (!desktopPoster || canAutoEmbed()) {
      const t = window.setTimeout(() => setEmbed(true), desktopPoster ? 400 : 0);
      return () => window.clearTimeout(t);
    }
  }, [canFrame, lead, desktopPoster, project.slug]);

  const cycle = useCycle(phoneLead ? phoneShots.length : 1);
  const current = phoneShots[cycle.index];
  const openPreview = canFrame ? () => setOpen(true) : undefined;
  const CustomMedia = APP_HERO_MEDIA[project.slug];

  return (
    <div className={`pj-hero__media pj-hero__media--bare ah ah--${lead}`}>
      <HeroSummary project={project} />

      {CustomMedia ? (
        <div className="ah-stage ah-stage--slot">
          <CustomMedia project={project} />
        </div>
      ) : (
        <div className="ah-stage" {...(phoneLead ? cycle.hold : {})}>
          {lead === 'desktop' && (
            <BrowserFrame project={project} live={live} host={host} poster={desktopPoster} embed={embed} onOpen={openPreview} />
          )}
          {phoneShots.length > 0 && (
          <>
            {phoneLead && phoneShots.length > 2 && (
              <>
                <PhoneShots shots={phoneShots} index={(cycle.index - 1 + phoneShots.length) % phoneShots.length} back side="left" />
                <PhoneShots shots={phoneShots} index={(cycle.index + 1) % phoneShots.length} back side="right" />
              </>
            )}
            <PhoneShots shots={phoneShots} index={phoneLead ? cycle.index : 0} />
          </>
          )}
        </div>
      )}

      <div className="ah-bar">
        <p className="ah-caption">
          {phoneLead && current && !CustomMedia ? (
            <span aria-live="polite">{current.label ?? 'Product screens'}</span>
          ) : canFrame ? (
            <>
              <span className="ah-caption__dot" aria-hidden="true" />
              Live · {host}
            </>
          ) : (
            'Screens from the product'
          )}
        </p>
        <span className="ah-bar__tools">
          {phoneLead && phoneShots.length > 1 && !CustomMedia && (
            <button
              type="button"
              className="ah-icon"
              onClick={cycle.toggle}
              aria-label={cycle.userPaused ? 'Play the screens' : 'Pause the screens'}
            >
              {cycle.userPaused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
            </button>
          )}
          {openPreview ? (
            <button type="button" className="btn btn--secondary btn--md ah-try" onClick={openPreview}>
              <MousePointerClick size={15} aria-hidden="true" /> Try it here
            </button>
          ) : live ? (
            <a href={live} target="_blank" rel="noopener noreferrer" className="btn btn--secondary btn--md ah-try">
              Open the live site <ExternalLink size={14} aria-hidden="true" />
            </a>
          ) : null}
        </span>
      </div>

      <HeroStack project={project} />

      {open && live && <LiveDialog url={live} host={host} title={project.title} initial={lead} onClose={() => setOpen(false)} />}
    </div>
  );
}

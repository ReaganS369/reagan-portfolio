/** @format */

'use client';

import { useCallback, useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Play, X } from 'lucide-react';
import { buttonClass } from '@/src/components/ui/Button';
import { useFocusTrap } from '@/src/hooks/useFocusTrap';
import type { ProjectDemo } from '../../data/gameDeepDive';
import { Block, FadeImage } from './media';
import './game-deep.css';

const OPEN = 'game-demo:open';

/**
 * A Play button for the page's demo, usable anywhere on it. It opens the demo
 * over the page. It is a real link to the game, so a tap on a slow phone, before
 * the page's scripts have arrived, still starts it (Back returns). A plain
 * anchor, not next/link: the game must never be prefetched.
 */
export function PlayDemoLink({ src, primary, children }: { src: string; primary?: boolean; children: ReactNode }) {
  const open = (e: MouseEvent<HTMLAnchorElement>) => {
    // Ctrl / middle click keeps its usual meaning: a new tab.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    window.dispatchEvent(new Event(OPEN));
  };
  return (
    <a href={src} className={buttonClass(primary ? { variant: 'primary', size: 'lg' } : { variant: 'secondary' })} onClick={open}>
      <span className="btn__icon" aria-hidden="true">
        <Play />
      </span>
      <span className="btn__label">{children}</span>
    </a>
  );
}

/**
 * The demo over the whole screen, in its own frame. Nothing of the game is
 * fetched before this mounts, and closing it removes the frame, which frees
 * the game's memory and stops its sound. Ways out: the Exit button, Esc while
 * the bar has focus, and the browser's Back.
 */
function DemoStage({ demo, title, onClose }: { demo: ProjectDemo; title: string; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const pushed = useRef(false);
  const [loaded, setLoaded] = useState(false);

  // Back closes the demo instead of leaving the page.
  const exit = useCallback(() => window.history.back(), []);
  useFocusTrap(ref, true, exit);
  useEffect(() => {
    if (!pushed.current) window.history.pushState({ ...window.history.state, gameDemo: true }, '');
    pushed.current = true;
    window.addEventListener('popstate', onClose);
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('popstate', onClose);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);

  return createPortal(
    <div ref={ref} className="gd-stage" role="dialog" aria-modal="true" aria-label={`${title} demo`}>
      <div className="gd-stage__bar">
        <p className="gd-stage__title">
          {title} <span>Web demo</span>
        </p>
        <button type="button" className="gd-stage__exit" onClick={exit}>
          <X size={20} aria-hidden="true" /> Exit demo
        </button>
      </div>
      <div className="gd-stage__screen">
        {!loaded && (
          <p className="gd-stage__wait" role="status">
            Opening the demo…
          </p>
        )}
        <iframe
          ref={frame}
          src={demo.src}
          title={`${title}, playable demo`}
          sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-orientation-lock allow-downloads"
          allow="fullscreen; autoplay; web-share; gamepad"
          onLoad={() => {
            setLoaded(true);
            frame.current?.focus();
          }}
        />
      </div>
    </div>,
    document.body,
  );
}

/** "Play the demo": a picture, the size and the keys. The game loads on Play. */
export function GameDemo({ demo, title }: { demo: ProjectDemo; title: string }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(OPEN, show);
    return () => window.removeEventListener(OPEN, show);
  }, []);

  return (
    <Block title="Play the demo" kicker="In your browser" id="pj-demo">
      <div className="gd-demo">
        <div className="gd-demo__media">
          <FadeImage src={demo.poster} alt={demo.posterAlt} sizes="(max-width: 900px) 92vw, 760px" />
        </div>
        <div className="gd-demo__body">
          <p className="pj-prose">{demo.body}</p>
          <dl className="gd-keys">
            {demo.keys.map((k) => (
              <div key={k.key}>
                <dt>{k.key}</dt>
                <dd>{k.does}</dd>
              </div>
            ))}
          </dl>
          {demo.phoneNote && <p className="gd-demo__phone">{demo.phoneNote}</p>}
          {/* The page's primary action is the hero's Play button. */}
          <PlayDemoLink src={demo.src}>{`Play · ${demo.size}`}</PlayDemoLink>
        </div>
      </div>
      {open && <DemoStage demo={demo} title={title} onClose={close} />}
    </Block>
  );
}

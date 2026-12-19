/** @format */

'use client';

import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Box } from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import type { ProjectItem } from '../../data/projectsData';

/* three.js + R3F: only once the visitor reaches the block (or taps it). */
const LazyModelViewer = lazy(() => import('./ModelViewer'));

type Live = NonNullable<ProjectItem['liveModel']>;
type Gate = 'poster' | 'load' | 'ask' | 'nogl';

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

/**
 * A light web model further down a 3D build page (Dec 2026), for builds whose
 * hero is a still: the poster (one of the build's own renders) shows first,
 * and the viewer mounts when the stage is at least a quarter in view and the
 * page is idle, or at once on "View in 3D" (PERFORMANCE_RULES §5). Data saver
 * waits for the tap; no WebGL keeps the poster with a note.
 */
export function LiveModel({ live, title }: { live: Live; title: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const [gate, setGate] = useState<Gate>('poster');

  useEffect(() => {
    if (!hasWebGL()) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time client capability probe
      setGate('nogl');
      return;
    }
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) {
      setGate('ask');
      return;
    }
    const el = stage.current;
    if (!el) return;
    let idle = 0;
    let timer = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry || entry.intersectionRatio < 0.25) return;
        io.disconnect();
        if (typeof window.requestIdleCallback === 'function') idle = window.requestIdleCallback(() => setGate('load'), { timeout: 1500 });
        else timer = window.setTimeout(() => setGate('load'), 200);
      },
      { threshold: [0.25] },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (idle) window.cancelIdleCallback(idle);
      if (timer) window.clearTimeout(timer);
    };
  }, []);

  // eslint-disable-next-line @next/next/no-img-element -- the poster must sit in the viewer's own layer, not next/image's wrapper
  const poster = <img className="mv-live__poster" src={live.poster} alt="" width={1600} height={900} loading="lazy" decoding="async" />;

  const posterStage = (
    <div className="mv">
      <div ref={stage} className="mv__stage mv__stage--poster mv-live" role="img" aria-label={live.posterAlt}>
        {poster}
        {gate === 'nogl' ? (
          <p className="mv-live__note">This browser can&apos;t show the live 3D model; the renders below show it from every side.</p>
        ) : (
          <div className="mv-live__cta">
            <Button variant="secondary" icon={<Box size={18} aria-hidden="true" />} onClick={() => setGate('load')}>
              View in 3D · {live.size}
            </Button>
          </div>
        )}
      </div>
    </div>
  );

  if (gate !== 'load') return posterStage;
  return (
    <Suspense fallback={posterStage}>
      <LazyModelViewer
        modelUrl={live.url}
        title={title}
        poster={poster}
        layers={live.layers}
        animationLabel={live.animationLabel}
        pivot={live.pivot}
      />
    </Suspense>
  );
}

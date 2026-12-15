/** @format */

'use client';

import { useSyncExternalStore } from 'react';
import dynamic from 'next/dynamic';
// The overlay's styles stay in the main CSS; only the WebGL trail (ogl,
// ~150 KB) is a separate chunk, fetched when a mouse is present, so phones
// and reduced-motion visitors never download it.
import './Ribbons.css';

const Ribbons = dynamic(() => import('./Ribbons'), { ssr: false });

const QUERY = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

function subscribe(cb: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
}

/**
 * The orange-to-magenta cursor trail. Mouse only, and only when the visitor
 * hasn't asked for reduced motion; it never mounts on the server.
 */
export function RibbonsCursor() {
  const allowed = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
  if (!allowed) return null;
  return (
    <div className="ribbons-overlay" aria-hidden="true">
      <Ribbons
        colorHead="#f58a1f"
        colorTail="#df138a"
        thickness={8}
        maxAge={300}
        follow={45}
        pointCount={48}
        enableShaderEffect
        effectAmplitude={2}
      />
    </div>
  );
}

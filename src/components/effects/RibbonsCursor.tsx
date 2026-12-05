/** @format */

'use client';

import { useSyncExternalStore } from 'react';
import Ribbons from './Ribbons';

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

/** @format */

import { getV2Asset } from '@/src/config/v2Assets';
import './film-grain.css';

/**
 * Cinematic film grain — a near-invisible animated noise field laid over
 * the whole page. Uses the delivered `tex-grain` tile when present (a bitmap
 * is cheaper to composite than the SVG turbulence fallback), frozen under
 * prefers-reduced-motion and disabled on mobile where the blend-mode layer
 * costs more than it gives.
 */
export function FilmGrain() {
  const tile = getV2Asset('tex-grain');
  return (
    <div
      className="film-grain"
      aria-hidden="true"
      style={tile ? { backgroundImage: `url(${tile.src})`, backgroundSize: '256px 256px' } : undefined}
    />
  );
}

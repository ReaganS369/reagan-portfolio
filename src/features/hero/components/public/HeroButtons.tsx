/** @format */

'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/src/components/ui/Button';
import { SHOWREEL_URL } from '@/src/config/site';
import '../../styles/buttons.css';

/* The hero's two faces ARE the site's Primary and Secondary (shared Button).
   buttons.css only sizes them (56px × 280px) and keeps the hero's separate
   base layer, so its corners stay pixel-identical to the original. */
export function HeroButtons() {
  const router = useRouter();

  return (
    <div className="hero-buttons">
      <div className="btn-3d">
        <span className="btn-3d__base btn-3d__base--primary" aria-hidden="true" />
        <Button variant="primary" className="hero-btn" onClick={() => router.push('/builds')}>
          Explore Projects
        </Button>
      </div>
      <div className="btn-3d">
        <span className="btn-3d__base btn-3d__base--secondary" aria-hidden="true" />
        <Button
          variant="secondary"
          className="hero-btn"
          onClick={() => window.open(SHOWREEL_URL, '_blank', 'noopener,noreferrer')}
        >
          Watch Showreel
        </Button>
      </div>
    </div>
  );
}

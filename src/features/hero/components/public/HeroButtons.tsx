/** @format */

'use client';

import type { PointerEvent } from 'react';
import { ArrowRight, Play } from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import { MagneticCTA } from '@/src/components/effects/MagneticCTA';
import { SHOWREEL_URL } from '@/src/config/site';
import '../../styles/buttons.css';

/** Pressing sends a soft light ripple across the face from the press point. */
function ripple(ev: PointerEvent<HTMLElement>) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const btn = ev.currentTarget;
  const rect = btn.getBoundingClientRect();
  const span = document.createElement('span');
  span.className = 'btn-ripple';
  span.style.left = `${ev.clientX - rect.left}px`;
  span.style.top = `${ev.clientY - rect.top}px`;
  btn.appendChild(span);
  const cleanup = window.setTimeout(() => span.remove(), 800);
  span.addEventListener(
    'animationend',
    () => {
      window.clearTimeout(cleanup);
      span.remove();
    },
    { once: true },
  );
}

export function HeroButtons() {
  return (
    <div className="hero-buttons">
      <MagneticCTA>
        <Button
          href="/builds"
          variant="primary"
          size="lg"
          lift
          className="hero-btn"
          iconEnd={<ArrowRight />}
          onPointerDown={ripple}
        >
          Explore Projects
        </Button>
      </MagneticCTA>
      <Button
        href={SHOWREEL_URL}
        variant="secondary"
        size="lg"
        lift
        className="hero-btn"
        icon={<Play />}
        onPointerDown={ripple}
      >
        Watch Showreel
      </Button>
    </div>
  );
}

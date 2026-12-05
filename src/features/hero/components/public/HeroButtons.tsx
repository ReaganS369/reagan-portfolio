/** @format */

'use client';

import { useRef } from 'react';
import { useRouter } from 'next/navigation';
import '../../styles/buttons.css';

export function HeroButtons() {
  const rowRef = useRef<HTMLDivElement>(null);
  const router = useRouter();


  // Pressing creates a soft light ripple travelling across the face from
  // the exact press point.
  const ripple = (ev: React.PointerEvent<HTMLButtonElement>) => {
    const btn = ev.currentTarget;
    const rect = btn.getBoundingClientRect();
    const span = document.createElement('span');
    span.className = 'btn-ripple';
    span.style.left = `${ev.clientX - rect.left}px`;
    span.style.top = `${ev.clientY - rect.top}px`;
    btn.appendChild(span);
    const cleanupTimer = window.setTimeout(() => span.remove(), 800);
    span.addEventListener(
      'animationend',
      () => {
        window.clearTimeout(cleanupTimer);
        span.remove();
      },
      { once: true },
    );
  };

  return (
    <div className="hero-buttons" ref={rowRef}>
      <div className="btn-3d btn-3d--primary">
        <span className="btn-3d__base btn-3d__base--primary" aria-hidden="true" />
        <button
          className="primary-btn"
          onPointerDown={ripple}
          onClick={() => router.push('/builds')}
        >
          Explore Projects
        </button>
      </div>
      <div className="btn-3d btn-3d--secondary">
        <span className="btn-3d__base btn-3d__base--secondary" aria-hidden="true" />
        <button 
          className="secondary-btn" 
          onPointerDown={ripple} 
          onClick={() =>
            window.open(
              'https://www.youtube.com/@reagans369',
              '_blank',
              'noopener,noreferrer',
            )
          }
        >
          Watch Showreel
        </button>
      </div>
    </div>
  );
}

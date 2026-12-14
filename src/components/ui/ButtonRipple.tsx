/** @format */

'use client';

import { useEffect } from 'react';
import './button.css';

/**
 * The press ripple of the Primary and Secondary buttons (the hero's soft
 * light travelling across the face from the press point). One listener for
 * the whole site, so every `.btn--primary` / `.btn--secondary` gets it,
 * whether it is a <Button> or a plain element with those classes.
 */
export function ButtonRipple() {
  useEffect(() => {
    const onDown = (ev: PointerEvent) => {
      const target = ev.target as Element | null;
      const btn = target?.closest?.('.btn--primary, .btn--secondary');
      if (!(btn instanceof HTMLElement) || btn.matches(':disabled, [aria-disabled="true"]')) return;
      const rect = btn.getBoundingClientRect();
      const span = document.createElement('span');
      span.className = 'btn-ripple';
      span.setAttribute('aria-hidden', 'true');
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
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, []);
  return null;
}

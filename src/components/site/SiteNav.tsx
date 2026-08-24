/** @format */

'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { usePathname } from 'next/navigation';

import { HeroNavigationRibbon } from '@/src/features/hero/components/public/HeroNavigationRibbon';
import { HeroCVRibbon } from '@/src/features/hero/components/public/HeroCVRibbon';

const HIDE_DELAY_MS = 3000;

/**
 * The pinned nav bar, mounted once for the whole site.
 *
 * Automatically hides when there has been no scrolling for >3 seconds,
 * and immediately slides back into view when the user resumes scrolling.
 */
export function SiteNav() {
  const pathname = usePathname();
  const [isVisible, setIsVisible] = useState(true);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isHoveredRef = useRef(false);

  const isHome = pathname === '/';

  const resetHideTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    // Always keep hero diagonal ribbons visible when resting at the top of the home page
    if (isHome && typeof window !== 'undefined' && window.scrollY < 80) {
      setIsVisible(true);
      return;
    }

    timerRef.current = setTimeout(() => {
      if (!isHoveredRef.current) {
        setIsVisible(false);
      }
    }, HIDE_DELAY_MS);
  }, [isHome]);

  const handleScroll = useCallback(() => {
    setIsVisible(true);
    resetHideTimer();
  }, [resetHideTimer]);

  useEffect(() => {
    // When route changes, show the nav and start the hide timer
    setIsVisible(true);
    resetHideTimer();

    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [pathname, handleScroll, resetHideTimer]);

  const handleMouseEnter = () => {
    isHoveredRef.current = true;
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setIsVisible(true);
  };

  const handleMouseLeave = () => {
    isHoveredRef.current = false;
    resetHideTimer();
  };

  // Reserved for any future non-public surface mounted under this layout.
  if (pathname?.startsWith('/admin')) return null;

  const animated = pathname === '/';
  const mode = animated ? 'hero' : 'flat';

  return (
    <div
      className={`site-nav-container ${!isVisible ? 'site-nav-container--hidden' : ''}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      aria-hidden={!isVisible}
    >
      <HeroNavigationRibbon key={`story-${mode}`} animated={animated} />
      <HeroCVRibbon key={`cv-${mode}`} animated={animated} />
    </div>
  );
}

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
  const suppressedRef = useRef(false);

  const isHome = pathname === '/';
  const heroEndRef = useRef(0);

  useEffect(() => {
    if (!isHome) {
      heroEndRef.current = 0;
      return;
    }

    let ro: ResizeObserver | null = null;
    let raf = 0;
    let frames = 0;
    let measure: (() => void) | null = null;

    // The hero mounts with the page, a beat after this layout-level effect
    // first runs. Retry per frame until it lands, then give up rather than
    // spin forever on a route that turned out not to have one.
    const attach = () => {
      const hero = document.querySelector<HTMLElement>('.home-hero');
      if (!hero) {
        if (++frames < 120) raf = requestAnimationFrame(attach);
        return;
      }
      measure = () => {
        const height = hero.offsetHeight;
        heroEndRef.current = height;
        // If resting in hero section, ensure visible and cancel hide timer
        if (typeof window !== 'undefined' && window.scrollY < height && !suppressedRef.current) {
          setIsVisible(true);
          if (timerRef.current) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
          }
        }
      };
      measure();
      ro = new ResizeObserver(measure);
      ro.observe(hero);
      window.addEventListener('resize', measure);
    };

    attach();

    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      if (measure) window.removeEventListener('resize', measure);
    };
  }, [isHome]);

  const checkSuppression = useCallback(() => {
    if (!isHome || typeof window === 'undefined') {
      suppressedRef.current = false;
      return false;
    }

    const journeyEl = document.querySelector<HTMLElement>('.journey-scroll-track');
    const brainEl = document.querySelector<HTMLElement>('.brain-section');

    if (!journeyEl || !brainEl) {
      suppressedRef.current = false;
      return false;
    }

    const scrollY = window.scrollY;
    const journeyTop = scrollY + journeyEl.getBoundingClientRect().top;
    const brainRect = brainEl.getBoundingClientRect();
    const brainTop = scrollY + brainRect.top;
    const brainHeight = brainRect.height || brainEl.offsetHeight;

    // Suppression starts at Journey section top and ends halfway through "How I Think" (brain section)
    const suppressionStart = journeyTop - 40;
    const suppressionEnd = brainTop + brainHeight * 0.5;

    const isSuppressed = scrollY >= suppressionStart && scrollY < suppressionEnd;
    suppressedRef.current = isSuppressed;
    return isSuppressed;
  }, [isHome]);

  const resetHideTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    // If currently suppressed in Journey / first half of How I Think, stay hidden
    if (suppressedRef.current) {
      setIsVisible(false);
      return;
    }

    // Always keep hero ribbons visible when resting within the hero section on the home page
    const heroEnd = heroEndRef.current || 80;
    if (isHome && typeof window !== 'undefined' && window.scrollY < heroEnd) {
      setIsVisible(true);
      return;
    }

    timerRef.current = setTimeout(() => {
      if (!isHoveredRef.current && !suppressedRef.current) {
        setIsVisible(false);
      }
    }, HIDE_DELAY_MS);
  }, [isHome]);

  const handleScroll = useCallback(() => {
    const isSuppressed = checkSuppression();
    if (isSuppressed) {
      setIsVisible(false);
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    // Always keep visible while inside the hero section on the home page
    const heroEnd = heroEndRef.current || 80;
    if (isHome && typeof window !== 'undefined' && window.scrollY < heroEnd) {
      setIsVisible(true);
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    setIsVisible(true);
    resetHideTimer();
  }, [checkSuppression, resetHideTimer, isHome]);

  useEffect(() => {
    // When route changes, re-evaluate suppression and visibility
    const isSuppressed = checkSuppression();
    if (isSuppressed) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsVisible(false);
    } else {
      setIsVisible(true);
      resetHideTimer();
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', checkSuppression, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', checkSuppression);
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [pathname, handleScroll, resetHideTimer, checkSuppression]);

  const handleMouseEnter = () => {
    if (suppressedRef.current) return;
    isHoveredRef.current = true;
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setIsVisible(true);
  };

  const handleMouseLeave = () => {
    if (suppressedRef.current) return;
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

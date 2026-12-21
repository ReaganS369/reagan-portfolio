/** @format */

'use client';

import { useState, useEffect, useRef, useCallback, type FocusEvent } from 'react';
import { usePathname } from 'next/navigation';

import { HeroNavigationRibbon } from '@/src/features/hero/components/public/HeroNavigationRibbon';
import { HeroCVRibbon } from '@/src/features/hero/components/public/HeroCVRibbon';

const HIDE_DELAY_MS = 3000;
/** Phones: the Journey / How I Think hide is skipped (desktop only). */
const PHONE_NAV_QUERY = '(max-width: 768px)';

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

  // Section edges in document px, measured once and again only after the page
  // resizes: reading two bounding boxes on every scroll event forced a full
  // layout per event.
  const suppressionCache = useRef<{ start: number; end: number } | null>(null);
  useEffect(() => {
    if (!isHome) return;
    const ro = new ResizeObserver(() => {
      suppressionCache.current = null;
    });
    ro.observe(document.body);
    return () => ro.disconnect();
  }, [isHome]);

  /** Home only: is the page inside Journey → halfway through How I Think? */
  const isInJourneyZone = useCallback(() => {
    if (!isHome || typeof window === 'undefined') return false;

    let edges = suppressionCache.current;
    if (!edges) {
      const journeyEl = document.querySelector<HTMLElement>('.journey-scroll-track');
      const brainEl = document.querySelector<HTMLElement>('.brain-section');

      if (!journeyEl || !brainEl) {
        suppressionCache.current = null;
        return false;
      }

      const y = window.scrollY;
      const journeyTop = y + journeyEl.getBoundingClientRect().top;
      const brainRect = brainEl.getBoundingClientRect();
      const brainTop = y + brainRect.top;
      const brainHeight = brainRect.height || brainEl.offsetHeight;

      // Suppression starts at Journey section top and ends halfway through "How I Think" (brain section)
      edges = { start: journeyTop - 40, end: brainTop + brainHeight * 0.5 };
      suppressionCache.current = edges;
    }

    const scrollY = window.scrollY;
    return scrollY >= edges.start && scrollY < edges.end;
  }, [isHome]);

  const isAtTopOrHero = useCallback(() => {
    if (typeof window === 'undefined') return true;
    const scrollY = window.scrollY;

    // Any page: top of the page (within 100px)
    if (scrollY <= 100) return true;

    // Hero section on home or origin page
    if (heroEndRef.current > 0 && scrollY < heroEndRef.current) {
      return true;
    }

    // Fallback for home page if hero element not yet measured
    if (isHome && scrollY < window.innerHeight) {
      return true;
    }

    // Phones: always shown over Journey → halfway through How I Think,
    // where desktop hides it (boss, 2026-12-22).
    if (window.matchMedia(PHONE_NAV_QUERY).matches && isInJourneyZone()) {
      return true;
    }

    return false;
  }, [isHome, isInJourneyZone]);

  useEffect(() => {
    const heroSelector = isHome
      ? '.home-hero'
      : pathname === '/origin'
      ? '.about-hero'
      : null;

    if (!heroSelector) {
      heroEndRef.current = 0;
      return;
    }

    let ro: ResizeObserver | null = null;
    let raf = 0;
    let frames = 0;
    let measure: (() => void) | null = null;

    const attach = () => {
      const hero = document.querySelector<HTMLElement>(heroSelector);
      if (!hero) {
        if (++frames < 120) raf = requestAnimationFrame(attach);
        return;
      }
      measure = () => {
        const height = hero.offsetHeight;
        heroEndRef.current = height;
        // If resting in hero section or top of page, ensure visible and cancel hide timer
        if (
          typeof window !== 'undefined' &&
          (window.scrollY < height || window.scrollY <= 100) &&
          !suppressedRef.current
        ) {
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
  }, [isHome, pathname]);

  const checkSuppression = useCallback(() => {
    // Desktop only: on phones the bar never hides over Journey / How I Think
    // (boss, 2026-12-22); isAtTopOrHero keeps it up there instead.
    const isSuppressed =
      typeof window !== 'undefined' &&
      !window.matchMedia(PHONE_NAV_QUERY).matches &&
      isInJourneyZone();
    suppressedRef.current = isSuppressed;
    return isSuppressed;
  }, [isInJourneyZone]);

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

    // Never hide when at the top of the page or resting within a hero section
    if (isAtTopOrHero()) {
      setIsVisible(true);
      return;
    }

    timerRef.current = setTimeout(() => {
      if (!isHoveredRef.current && !suppressedRef.current && !isAtTopOrHero()) {
        setIsVisible(false);
      }
    }, HIDE_DELAY_MS);
  }, [isAtTopOrHero]);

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

    // Always keep visible while inside the hero section or at the top of the page
    if (isAtTopOrHero()) {
      setIsVisible(true);
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    // When scrolled down into page content:
    // Keep visible while actively scrolling, and schedule hide when scrolling stops
    setIsVisible(true);
    resetHideTimer();
  }, [checkSuppression, isAtTopOrHero, resetHideTimer]);

  useEffect(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    // Re-evaluate suppression and visibility in a callback to avoid synchronous
    // setState inside the effect body.
    const rafId = requestAnimationFrame(() => {
      const isSuppressed = checkSuppression();
      if (isSuppressed) {
        setIsVisible(false);
      } else {
        setIsVisible(true);
        if (!isAtTopOrHero()) {
          resetHideTimer();
        }
      }
    });

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', checkSuppression, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', checkSuppression);
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [pathname, handleScroll, resetHideTimer, checkSuppression, isAtTopOrHero]);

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
    if (!isAtTopOrHero()) {
      resetHideTimer();
    }
  };

  // Keyboard: tabbing into the bar always reveals it — even where it is
  // normally suppressed (Journey, How I Think) — and keeps it up while focus
  // stays inside. It is never `inert`, so focus can always get in.
  const handleFocus = () => {
    isHoveredRef.current = true;
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setIsVisible(true);
  };

  const handleBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
    isHoveredRef.current = false;
    if (suppressedRef.current) setIsVisible(false);
    else if (!isAtTopOrHero()) resetHideTimer();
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
      onFocus={handleFocus}
      onBlur={handleBlur}
    >
      <HeroNavigationRibbon key={`story-${mode}`} animated={animated} />
      <HeroCVRibbon key={`cv-${mode}`} animated={animated} />
    </div>
  );
}

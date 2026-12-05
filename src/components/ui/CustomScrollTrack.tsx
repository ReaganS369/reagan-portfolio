/** @format */

'use client';

import { useEffect, useState, useRef, useCallback, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import './custom-scroll-track.css';

const THUMB_SIZE = 16; // 16px diameter circle
const THUMB_RADIUS = THUMB_SIZE / 2; // 8px
const IDLE_TIMEOUT = 3000; // 3 seconds timeout to scale down to 8px
const emptySubscribe = () => () => {};

export function CustomScrollTrack() {
  const pathname = usePathname();
  const isHome = pathname === '/';

  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const [isVisible, setIsVisible] = useState(!isHome);
  const [isExpanded, setIsExpanded] = useState(false);

  const isDraggingRef = useRef(false);
  const isHoveredRef = useRef(false);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const threadRef = useRef<HTMLDivElement>(null);
  const activeLineRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const rafIdRef = useRef<number | null>(null);

  const startIdleCountdown = useCallback(() => {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);

    idleTimerRef.current = setTimeout(() => {
      if (!isHoveredRef.current && !isDraggingRef.current) {
        setIsExpanded(false);
      }
    }, IDLE_TIMEOUT);
  }, []);

  const updatePosition = useCallback(() => {
    if (!threadRef.current || !activeLineRef.current || !thumbRef.current) return;

    const currentScroll = window.scrollY || document.documentElement.scrollTop || 0;
    const clientHeight = window.innerHeight;

    // On the home page, hide when within the main hero section (scrollY < 65% of viewport height)
    if (isHome) {
      const pastHero = currentScroll > clientHeight * 0.65;
      setIsVisible(pastHero);
    } else {
      setIsVisible(true);
    }

    const trackHeight = threadRef.current.clientHeight;
    const travelDistance = Math.max(0, trackHeight - THUMB_SIZE);
    const scrollHeight = document.documentElement.scrollHeight;
    const maxScroll = Math.max(1, scrollHeight - clientHeight);

    const progress = Math.min(1, Math.max(0, currentScroll / maxScroll));
    const thumbY = progress * travelDistance;
    const lineActiveHeight = thumbY + THUMB_RADIUS;

    thumbRef.current.style.transform = `translate3d(0, ${thumbY}px, 0)`;
    activeLineRef.current.style.height = `${lineActiveHeight}px`;
  }, [isHome]);

  const handleScroll = useCallback(() => {
    // Only update position on scroll, do not expand
    if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
    rafIdRef.current = requestAnimationFrame(updatePosition);
  }, [updatePosition]);

  useEffect(() => {
    if (!mounted) return;
    handleScroll();

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    const observer = new ResizeObserver(() => {
      handleScroll();
    });
    observer.observe(document.body);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      observer.disconnect();
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, [mounted, handleScroll]);

  function updateScrollFromClientY(clientY: number) {
    if (!threadRef.current) return;
    const rect = threadRef.current.getBoundingClientRect();
    const trackHeight = rect.height;
    const travelDistance = Math.max(1, trackHeight - THUMB_SIZE);

    const pointerOffset = clientY - rect.top - THUMB_RADIUS;
    const clampedY = Math.max(0, Math.min(travelDistance, pointerOffset));
    const progress = clampedY / travelDistance;

    const scrollHeight = document.documentElement.scrollHeight;
    const clientHeight = window.innerHeight;
    const maxScroll = Math.max(0, scrollHeight - clientHeight);

    if (maxScroll > 0) {
      window.scrollTo(0, progress * maxScroll);
      updatePosition();
    }
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    e.preventDefault();
    isDraggingRef.current = true;
    setIsExpanded(true);
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
    updateScrollFromClientY(e.clientY);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!isDraggingRef.current) return;
    e.preventDefault();
    updateScrollFromClientY(e.clientY);
  }

  function handlePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    isDraggingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {}
    startIdleCountdown();
  }

  function handleMouseEnter() {
    isHoveredRef.current = true;
    setIsExpanded(true);
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
  }

  function handleMouseLeave() {
    isHoveredRef.current = false;
    if (!isDraggingRef.current) {
      startIdleCountdown();
    }
  }

  if (!mounted) return null;

  return (
    <aside 
      className={`custom-scroll-track-container ${isVisible ? 'is-visible' : ''}`} 
      aria-hidden="true"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div 
        ref={threadRef} 
        className="custom-scroll-thread"
      >
        <div className="custom-scroll-hitarea" />
        
        {/* Active Progress Highlight Line */}
        <div 
          ref={activeLineRef}
          className="custom-scroll-thread__active"
        />

        {/* 16x16 Circle Thumb Wrapper */}
        <div
          ref={thumbRef}
          className="custom-scroll-thumb"
        >
          {/* Inner Dot: 8px default idle, scales to 16px only on hover/drag */}
          <div className={`custom-scroll-thumb__dot ${isExpanded ? 'is-expanded' : ''}`} />
        </div>
      </div>
    </aside>
  );
}

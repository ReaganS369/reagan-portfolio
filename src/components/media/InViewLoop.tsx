/** @format */

'use client';

import { useEffect, useRef } from 'react';

interface InViewLoopProps {
  src: string;
  poster?: string;
  className?: string;
}

/**
 * A muted looping video that downloads and plays only while it is on screen
 * (an IntersectionObserver with a 200px head start), and pauses when it
 * leaves. Until then the poster shows, so the first paint never pays for the
 * file. Same look as `<video autoPlay muted loop playsInline>` once in view
 * (docs/PERFORMANCE_RULES.md §3).
 */
export function InViewLoop({ src, poster, className }: InViewLoopProps) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (typeof IntersectionObserver === 'undefined') {
      void video.play().catch(() => {});
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void video.play().catch(() => {});
        else video.pause();
      },
      { rootMargin: '200px 0px' },
    );
    io.observe(video);
    return () => io.disconnect();
  }, [src]);

  return <video ref={ref} className={className} src={src} poster={poster} muted loop playsInline preload="none" />;
}

/** @format */

'use client';

import { RefObject, useEffect, useRef, useState } from 'react';
import { useScroll } from 'motion/react';
import { useHeroVideos } from '@/src/features/hero/hooks/useHeroVideos';
import { useMediaQuality } from '@/src/lib/media/quality';
import { JOURNEY } from '../../constants';
import { JOURNEY_POSTERS, FOCUS_MEDIA, focusPositionX } from '../../constants/journeyMedia';

interface JourneyScrubProps {
  /** The .journey-scroll-track element — scroll progress through it drives time. */
  sectionRef: RefObject<HTMLElement | null>;
  /** Shared with the parent so the Auto Journey button can read duration
   *  and drive its own scroll tween off the same element. */
  videoRef: RefObject<HTMLVideoElement | null>;
  /** Current chapter (-1 before the section pins): picks the poster shown. */
  activeIndex: number;
}

/** Frame duration of the scrub master (24fps). Seeks finer than half a frame
 *  land on the frame already displayed, so they are skipped as wasted decode. */
const FRAME = 1 / 24;

/** How hard the playhead chases the scroll target each rAF tick. Lower is
 *  heavier/filmier, higher is tighter to the finger. */
const CHASE = 0.2;

/** A seek that never reports back (decode error, tab throttling) would freeze
 *  the scrub forever, so the in-flight gate self-clears after this long. */
const SEEK_WATCHDOG_MS = 400;

/**
 * Journey footage (Higgsfield video 5) as the section's cinematic background.
 *
 * One uninterrupted cinematic take — gaming, world design, VR — fills the
 * entire section behind the timeline. Scroll position through the section
 * maps to playback time: the footage never plays on its own, only advances
 * (or rewinds) as the visitor scrolls, and holds the instant scrolling stops.
 *
 * Smooth scrubbing rests on two things that must stay in sync:
 *
 *  1. The asset is encoded ALL-INTRA (every frame a keyframe) — see
 *     scripts/encode-scrub-video.md. A normally-encoded clip only carries a
 *     keyframe every few seconds, so each seek has to decode the whole GOP to
 *     reach the wanted frame; mid-scroll the browser gives up and the
 *     background reads as one frozen frame that snaps, which is exactly the
 *     artefact this component exists to avoid.
 *  2. Only ONE seek is ever in flight. The playhead is eased on its own
 *     timeline and flushed to the element only when the previous seek has
 *     reported back, so a slow decode degrades into a lower scrub framerate
 *     instead of a queue of stale seeks fighting each other.
 *
 * BASE VERSION FIRST (bug list 2026-12-21, bug 5): one poster still per
 * chapter always renders underneath and swaps with the chapter, so the section
 * is complete on a slow connection, on the lite tier, under reduced motion and
 * if the clip is missing. The video only fades in over the posters once it is
 * buffered end to end (or the browser says it can play through) AND it shows
 * the frame for the current scroll position, so a half-loaded clip never
 * freezes on one frame over the chapters.
 *
 * FOCAL POINT (bug 8): on portrait screens `cover` shows ~25% of the frame's
 * width, so the video pans object-position along a measured face track
 * (constants/journeyMedia.ts); posters use a face-centred portrait crop.
 */
export function JourneyScrub({ sectionRef, videoRef, activeIndex }: JourneyScrubProps) {
  const { sources: all } = useHeroVideos();
  // Lite tier (Save-Data / 2g): no footage at all — the chapters, cards and
  // particles carry the section on its dark ground.
  const { tier, known } = useMediaQuality();
  const sources = !known || tier === 'lite' ? { ...all, journey: null } : all;
  /** Gates the fade-in: held back until a real frame is decoded, so the
   *  footage dissolves in instead of popping from black. */
  const [ready, setReady] = useState(false);
  const bgRef = useRef<HTMLDivElement>(null);
  /** Cached .journey-bg box, for the focal point maths in the scrub tick. */
  const boxRef = useRef({ w: 0, h: 0 });
  const shown = Math.max(0, activeIndex);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  // Begin buffering shortly before the section arrives — not on mount.
  useEffect(() => {
    if (!sources.journey) return;
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video) return;
    // Reduced motion: the posters carry the section; never download the clip.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    // The first poster doubles as the video's own poster on landscape screens
    // (portrait screens use the face-centred crops underneath instead).
    if (!window.matchMedia(FOCUS_MEDIA).matches) {
      const first = JOURNEY_POSTERS[JOURNEY[0].id];
      if (first) video.poster = first.wide;
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          // preload='auto' is only a hint — call load() so buffering
          // actually begins here, ~800px before the section arrives.
          video.preload = 'auto';
          video.load();
          io.disconnect();
        }
      },
      { rootMargin: '800px 0px' },
    );
    io.observe(section);
    return () => io.disconnect();
  }, [sources.journey, sectionRef, videoRef]);

  // Track the box size for the focal point (cheap: only on resize).
  useEffect(() => {
    const bg = bgRef.current;
    if (!bg) return;
    const ro = new ResizeObserver(([e]) => {
      boxRef.current = { w: e.contentRect.width, h: e.contentRect.height };
    });
    ro.observe(bg);
    return () => ro.disconnect();
  }, []);

  // Reveal only once the whole clip can scrub AND the frame on screen matches
  // the scroll position. Until then the posters stay in charge.
  useEffect(() => {
    if (!sources.journey) return;
    const video = videoRef.current;
    if (!video) return;

    let canPlayThrough = false;
    const fullyBuffered = () => {
      const d = video.duration;
      const b = video.buffered;
      return Number.isFinite(d) && b.length > 0 && b.end(b.length - 1) >= d - 0.1;
    };
    const check = () => {
      if (video.readyState < 2) return;
      if (!canPlayThrough && !fullyBuffered()) return;
      const d = video.duration;
      if (!Number.isFinite(d)) return;
      const target = scrollYProgress.get() * d;
      if (Math.abs(video.currentTime - target) < 0.5) setReady(true);
    };
    const onCanPlayThrough = () => {
      canPlayThrough = true;
      check();
    };
    check();
    video.addEventListener('canplaythrough', onCanPlayThrough);
    video.addEventListener('progress', check);
    video.addEventListener('loadeddata', check);
    video.addEventListener('seeked', check);
    return () => {
      video.removeEventListener('canplaythrough', onCanPlayThrough);
      video.removeEventListener('progress', check);
      video.removeEventListener('loadeddata', check);
      video.removeEventListener('seeked', check);
    };
  }, [sources.journey, videoRef, scrollYProgress]);

  // The scrub engine. Runs only while the section is on screen.
  useEffect(() => {
    if (!sources.journey) return;
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video) return;

    // Reduced motion: hold a still frame, never scrub.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    let onScreen = false;
    /** Eased playhead in seconds, tracked independently of video.currentTime
     *  so easing keeps advancing while a seek is still resolving. */
    let playhead = 0;
    /** false until the first tick, which snaps rather than eases — otherwise
     *  arriving mid-section would scrub the whole take to catch up. */
    let primed = false;
    let seekingAt = 0;
    let focusX = -1;

    const onSeeked = () => {
      seekingAt = 0;
    };
    video.addEventListener('seeked', onSeeked);
    video.addEventListener('error', onSeeked);

    const tick = () => {
      raf = 0;
      const duration = video.duration;

      if (Number.isFinite(duration) && duration > 0) {
        // Read straight off the motion value each tick. Kept as raw 0..1
        // progress rather than a cached time so arriving partway down the
        // section resolves to the right frame the moment metadata lands.
        const target = Math.min(
          duration - FRAME,
          Math.max(0, scrollYProgress.get() * duration),
        );

        if (!primed) {
          playhead = target;
          primed = true;
        } else {
          playhead += (target - playhead) * CHASE;
          // Settle exactly on target instead of easing forever inside a
          // sub-frame remainder.
          if (Math.abs(target - playhead) < FRAME * 0.25) playhead = target;
        }

        const now = performance.now();
        if (seekingAt && now - seekingAt > SEEK_WATCHDOG_MS) seekingAt = 0;

        if (!seekingAt && Math.abs(playhead - video.currentTime) > FRAME * 0.5) {
          seekingAt = now;
          // fastSeek skips the precise-seek penalty on Safari; with an
          // all-intra master the nearest sync sample IS the wanted frame,
          // so it stays frame-accurate.
          if (typeof video.fastSeek === 'function') video.fastSeek(playhead);
          else video.currentTime = playhead;
        }

        // Keep the face in view on portrait screens (bug 8).
        const { w, h } = boxRef.current;
        const x = focusPositionX(playhead, w, h);
        if (Math.abs(x - focusX) >= 0.2) {
          focusX = x;
          video.style.objectPosition = `${x}% 50%`;
        }
      }

      if (onScreen) raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen && !raf) raf = requestAnimationFrame(tick);
    });
    io.observe(section);

    return () => {
      io.disconnect();
      onScreen = false;
      if (raf) cancelAnimationFrame(raf);
      video.removeEventListener('seeked', onSeeked);
      video.removeEventListener('error', onSeeked);
    };
  }, [sources.journey, sectionRef, videoRef, scrollYProgress]);

  return (
    <div
      ref={bgRef}
      className={`journey-bg ${ready ? 'journey-bg--ready' : ''}`}
      aria-hidden="true"
    >
      {/* Base version: one still per chapter, crossfading with the chapter */}
      <div className="journey-posters">
        {JOURNEY.map((m, i) => {
          const p = JOURNEY_POSTERS[m.id];
          if (!p) return null;
          return (
            <picture
              key={m.id}
              className={`journey-poster ${i === shown ? 'journey-poster--on' : ''}`}
            >
              <source media={FOCUS_MEDIA} srcSet={p.tall} />
              <img src={p.wide} alt="" width={960} height={540} decoding="async" loading="lazy" />
            </picture>
          );
        })}
      </div>
      {sources.journey && (
        <video
          ref={videoRef}
          className="journey-bg__video"
          src={sources.journey}
          muted
          playsInline
          // Nothing until the section nears: the observer above calls load()
          // ~800px ahead, which is in time for duration and the first seek, and
          // keeps the footage off the home page's initial load.
          preload="none"
        />
      )}
      <div className="journey-bg__scrim" />
      <div className="journey-bg__vignette" />
      <div className="journey-bg__grain" />
    </div>
  );
}

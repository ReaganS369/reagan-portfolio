/** @format */

'use client';

import { InlineScript } from '@/src/components/site/InlineScript';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { preconnect } from 'react-dom';
import { usePathname } from 'next/navigation';
import KineticTextLoader from '../KineticTextLoader';
import { getStorageUrl } from '@/src/lib/storage';
import './global-loading-overlay.css';
import { COMPACT_LAYOUT_QUERY } from '@/src/lib/breakpoints';

const HOME_PATH = '/';
// No fixed time: the loader hides at the end of a loader cycle (the dot back on
// the ı), and only after MIN_CYCLES full cycles (swing out and back,
// 1.8s each). If the page is not ready by then it keeps cycling. Fallback for a
// hidden tab, where animations do not tick: the minimum plus 5s of slack.
const MIN_CYCLES = 2;
const CYCLE_MS = 1800;
const CYCLE_FALLBACK_MS = MIN_CYCLES * CYCLE_MS + 5000;
const FADE_OUT_MS = 350;

/* ===== Cinematic intro (first home visit per session) =====
   The intro streams as adaptive HLS (1s chunks at 1080p / 720p / 480p, see
   scripts/encode-hls.mjs) via hls.js, instead of downloading one big MP4
   before anything can play. Chunks are immutable and cached for a year.
   The loading overlay only lifts once the browser reports canplaythrough;
   the clip plays exactly once above the already-rendered Hero, then
   dissolves into it and is removed from the DOM. */
const INTRO_HLS_URL = getStorageUrl('videos/intro-hls/master.m3u8');
/** Fallback for browsers with neither MSE nor native HLS. */
const INTRO_MP4_URL = getStorageUrl('videos/introA.mp4');
const INTRO_MAX_HEIGHT = 720;
/** Seconds that must be buffered before the clip may start. */
const INTRO_START_BUFFER_S = 2;
/** Intro phases during which the opaque splash fully covers the page. */
const INTRO_COVERING: IntroPhase[] = ['preloading', 'ready', 'playing', 'zooming'];
const INTRO_WATCHED_KEY = 'reagan-intro-watched';
// TEMP: show every refresh for review. true = the loader and the intro splash
// play on every visit to the homepage (the once-per-session flag is ignored).
// Set to false to go back to once per session.
const TEMP_SHOW_EVERY_REFRESH = true;
/** Give up preloading after this long and load the page normally. */
// The intro is a first-visit treat, never a wait: if it isn't playable this
// soon, the home page simply appears.
const INTRO_PRELOAD_TIMEOUT_MS = 4000;
const INTRO_FADE_OUT_MS = 1250;

/* Set to true to freeze the splash video on its final frame for layout alignment. */
const DEBUG_FREEZE_SPLASH = false;

type IntroPhase = 'inactive' | 'preloading' | 'ready' | 'playing' | 'zooming' | 'fading';

function markIntroWatched() {
  try {
    sessionStorage.setItem(INTRO_WATCHED_KEY, '1');
  } catch {
    /* private browsing — replaying on the next load is harmless */
  }
}

/* ===== Compact-layout zoom target =====
   On desktop the zoom lands on the fixed ScrollAvatar, whose spot is fixed
   CSS (global-loading-overlay.css). On phones / portrait tablets the hero
   avatar (.character-wrapper) moves with the screen and text size, so the
   end pose is measured live: line up the glasses in the clip's final frame
   with the glasses on the hero avatar.

   Landmarks, measured once from the assets:
   - Clip (introA, 16:9) final frame: glasses centred at (0.5, 0.389) of the
     frame, 0.094 of its width wide.
   - Avatar PNG (535 × 1809): glasses centred at (272, 275), 150px wide. */
const CLIP_GLASSES = { x: 0.5, y: 0.389, w: 0.094 };
const AVATAR_SIZE = { w: 535, h: 1809 };
const AVATAR_GLASSES = { x: 272, y: 275, w: 150 };

function fitIntroToCompactAvatar(
  layer: HTMLDivElement | null,
  video: HTMLVideoElement,
) {
  const target = document.querySelector<HTMLElement>('.character-wrapper');
  if (!layer || !target || !video.videoWidth) return;

  // Where the glasses are on the hero avatar (object-fit: cover, top centre).
  const t = target.getBoundingClientRect();
  if (!t.width || !t.height) return;
  const k = Math.max(t.width / AVATAR_SIZE.w, t.height / AVATAR_SIZE.h);
  const imgX = t.left + (t.width - AVATAR_SIZE.w * k) / 2;
  const tx = imgX + AVATAR_GLASSES.x * k;
  const ty = t.top + AVATAR_GLASSES.y * k;
  const tw = AVATAR_GLASSES.w * k;

  // Where they are in the clip, in the zoom wrapper's own (untransformed)
  // coordinates — the wrapper is already scaled for the opening frame, so
  // read layout offsets rather than the transformed rect. On compact layouts
  // the <video> is sized to its full 16:9 frame (global-loading-overlay.css);
  // the wrapper covers the layer, so these are layer coordinates too.
  const box = layer.getBoundingClientRect();
  const sx = video.offsetLeft + CLIP_GLASSES.x * video.offsetWidth;
  const sy = video.offsetTop + CLIP_GLASSES.y * video.offsetHeight;
  const sw = CLIP_GLASSES.w * video.offsetWidth;

  // transform-origin 0 0: p' = s·p + t
  const s = tw / sw;
  layer.style.setProperty('--fit-scale', String(s));
  layer.style.setProperty('--fit-x', `${tx - box.left - s * sx}px`);
  layer.style.setProperty('--fit-y', `${ty - box.top - s * sy}px`);
}

/** Parsed (and run) just before the overlay in the server HTML, so it decides
    before first paint whether the once-per-session home intro will play. If
    not, html[data-intro=skip] hides the overlay (global-loading-overlay.css)
    and the page paints at once. */
const INTRO_CHECK = `try{var d=document.documentElement,c=navigator.connection,q=location.search;if(location.pathname!=='/'||${TEMP_SHOW_EVERY_REFRESH ? 'false' : "sessionStorage.getItem('reagan-intro-watched')==='1'"}||matchMedia('(prefers-reduced-motion: reduce)').matches||(c&&(c.saveData||/2g$/.test(c.effectiveType||'')))||/[?&]quality=lite/.test(q))d.dataset.intro='skip'}catch(e){}`;

/** Set before first paint by INTRO_CHECK. */
function introSkipped(): boolean {
  return typeof document !== 'undefined' && document.documentElement.dataset.intro === 'skip';
}

interface LoadingContextValue {
  reportHomeReady: () => void;
}

const LoadingContext = createContext<LoadingContextValue | null>(null);

/** Called by the Home page once its real data has finished loading. */
export function useReportHomeReady() {
  const ctx = useContext(LoadingContext);
  return ctx?.reportHomeReady ?? (() => {});
}

export function GlobalLoadingProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isHome = pathname === HOME_PATH;
  // Warm up the TLS connection to Storage before hls.js asks for the playlist.
  preconnect(new URL(INTRO_HLS_URL).origin, { crossOrigin: 'anonymous' });

  // The overlay exists only to cover the cinematic intro while it buffers on
  // the first home visit of a session. Every other entry (inner routes, a
  // returning visit, reduced motion, Save-Data / 2g) paints the page at once:
  // the inline script in app/layout.tsx marks those with html[data-intro=skip]
  // before first paint, and CSS hides the overlay there.
  const [visible, setVisible] = useState(isHome);
  const [fading, setFading] = useState(false);

  const startRef = useRef(0);
  const readyRef = useRef(false);
  const hiddenRef = useRef(false);
  const scheduleTimeoutRef = useRef<number | null>(null);
  const fadeTimeoutRef = useRef<number | null>(null);

  const [introPhase, setIntroPhase] = useState<IntroPhase>('inactive');
  const introPhaseRef = useRef<IntroPhase>('inactive');
  const introAttemptedRef = useRef(false);
  const introAttachedRef = useRef(false);
  const introTimeoutRef = useRef<number | null>(null);
  const hlsRef = useRef<import('hls.js').default | null>(null);
  const handleIntroCanPlayRef = useRef<() => void>(() => {});
  const pendingHideRef = useRef(false);
  // Hide requested but waiting for the loader to finish a cycle (dot on the ı).
  const hidePendingRef = useRef(false);
  const introVideoRef = useRef<HTMLVideoElement>(null);
  const introLayerRef = useRef<HTMLDivElement>(null);
  /** Phone / portrait-tablet layout (see src/lib/breakpoints). */
  const introCompactRef = useRef(false);
  const [introCompact, setIntroCompact] = useState(false);
  const [introVideoEnded, setIntroVideoEnded] = useState(false);
  const introFadeTimeoutRef = useRef<number | null>(null);
  const introLastFrameRafRef = useRef<number>(0);

  const setIntro = useCallback((phase: IntroPhase) => {
    introPhaseRef.current = phase;
    setIntroPhase(phase);
  }, []);

  // The single place that hides the overlay: fade out, then unmount. When
  // the intro is still buffering, the hide is parked and re-fired the moment
  // the clip is playable (or preloading is abandoned).
  const hide = useCallback(() => {
    if (hiddenRef.current) return;

    if (introPhaseRef.current === 'preloading') {
      pendingHideRef.current = true;
      return;
    }

    hiddenRef.current = true;

    if (introPhaseRef.current === 'ready') {
      // Reveal the intro beneath the lifting overlay. The clip opens on the
      // same dark backdrop the overlay uses, so the crossfade is seamless.
      setIntro('playing');
      const video = introVideoRef.current;
      if (video) {
        if (DEBUG_FREEZE_SPLASH) {
          video.currentTime = 999999; // Seek to end
        } else {
          video.play().then(() => {
            // Pause on the second-to-last frame (~0.09s before duration) so
            // it stops before the darker final frame without entering `ended`
            // or swapping to a separate <img> / <canvas>.
            const watchLastFrame = () => {
              const dur = video.duration;
              if (Number.isFinite(dur) && dur > 0 && video.currentTime >= dur - 0.09) {
                video.pause();
                setIntroVideoEnded(true);
                introLastFrameRafRef.current = 0;
                return;
              }
              if (!video.ended && !video.paused) {
                introLastFrameRafRef.current = requestAnimationFrame(watchLastFrame);
              }
            };
            introLastFrameRafRef.current = requestAnimationFrame(watchLastFrame);

            // At 1.5s, trigger the zoom animation (video keeps playing)
            window.setTimeout(() => {
              if (introPhaseRef.current === 'playing') {
                if (introCompactRef.current) {
                  fitIntroToCompactAvatar(introLayerRef.current, video);
                }
                setIntro('zooming');
                
                // After 3.5s (longest animation is zoom which takes 3.5s), dissolve into the Hero
                introFadeTimeoutRef.current = window.setTimeout(() => {
                  if (introPhaseRef.current === 'zooming') {
                    markIntroWatched();
                    setIntro('fading');
                    introFadeTimeoutRef.current = window.setTimeout(() => {
                      setIntro('inactive');
                    }, INTRO_FADE_OUT_MS);
                  }
                }, 3500);
              }
            }, 1500);
          }).catch(() => {
            // Autoplay rejection — dissolve straight into the Hero.
            setIntro('fading');
            introFadeTimeoutRef.current = window.setTimeout(() => {
              setIntro('inactive');
            }, INTRO_FADE_OUT_MS);
          });
        }
      }
    }

    setFading(true);
    fadeTimeoutRef.current = window.setTimeout(() => {
      setVisible(false);
    }, FADE_OUT_MS);
  }, [setIntro]);

  // A parked hide is released (the intro is ready or abandoned): fire it at the
  // next loader cycle end, not mid-swing. Reduced motion has no swing.
  const releaseParkedHide = useCallback(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      hide();
      return;
    }
    hidePendingRef.current = true;
  }, [hide]);

  // Abandon the intro (fetch error / timeout) and release any parked hide.
  const skipIntro = useCallback(() => {
    if (
      introPhaseRef.current !== 'preloading' &&
      introPhaseRef.current !== 'ready'
    ) {
      return;
    }
    setIntro('inactive');
    if (pendingHideRef.current) {
      pendingHideRef.current = false;
      releaseParkedHide();
    }
  }, [releaseParkedHide, setIntro]);

  // First home visit per session (desktop, full motion): preload the entire
  // intro clip behind the loading screen. Runs once for the app's lifetime.
  useEffect(() => {
    if (introAttemptedRef.current) return;
    introAttemptedRef.current = true;
    if (!isHome) return;

    // Phones and portrait tablets get the intro too; their zoom target is
    // computed from the live avatar position (fitIntroToCompactAvatar).
    introCompactRef.current = window.matchMedia(COMPACT_LAYOUT_QUERY).matches;
    setIntroCompact(introCompactRef.current);
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    // Once per session: a returning visit in the same tab goes straight in.
    let watched = false;
    try {
      watched =
        !TEMP_SHOW_EVERY_REFRESH &&
        sessionStorage.getItem(INTRO_WATCHED_KEY) === '1';
    } catch {
      /* storage off: play it */
    }
    if (reduced || watched || introSkipped()) return;

    setIntro('preloading');
    introTimeoutRef.current = window.setTimeout(
      skipIntro,
      INTRO_PRELOAD_TIMEOUT_MS,
    );
  }, [isHome, setIntro, skipIntro]);

  // Once the <video> is mounted, attach the HLS stream to it. hls.js is
  // loaded on demand so it never weighs on the main bundle.
  useEffect(() => {
    if (introPhase !== 'preloading' || introAttachedRef.current) return;
    const video = introVideoRef.current;
    if (!video) return;
    introAttachedRef.current = true;

    let cancelled = false;
    import('hls.js')
      .then(({ default: Hls }) => {
        if (cancelled) return;
        if (Hls.isSupported()) {
          const hls = new Hls({
            abrEwmaDefaultEstimate: 4_000_000,
            maxBufferLength: 10, // the whole ~4s clip
            startFragPrefetch: true,
          });
          hlsRef.current = hls;
          hls.on(Hls.Events.MANIFEST_PARSED, (_e, data) => {
            // Cap the splash at 720p: smaller chunks, faster first frame.
            let cap = -1;
            data.levels.forEach((level, i) => {
              if (level.height <= INTRO_MAX_HEIGHT) cap = i;
            });
            if (cap >= 0) {
              hls.autoLevelCapping = cap;
              hls.startLevel = cap;
            }
          });
          hls.on(Hls.Events.ERROR, (_e, data) => {
            if (data.fatal) skipIntro();
          });
          // Re-check the start gate as each chunk lands.
          hls.on(Hls.Events.FRAG_BUFFERED, () => handleIntroCanPlayRef.current());
          hls.on(Hls.Events.BUFFER_EOS, () => handleIntroCanPlayRef.current());
          hls.loadSource(INTRO_HLS_URL);
          hls.attachMedia(video);
        } else {
          // Safari plays HLS natively; anything else gets the MP4. Both
          // gate on canplaythrough alone.
          video.src = video.canPlayType('application/vnd.apple.mpegurl')
            ? INTRO_HLS_URL
            : INTRO_MP4_URL;
        }
      })
      .catch(() => {
        video.src = INTRO_MP4_URL;
      });

    return () => {
      cancelled = true;
    };
  }, [introPhase, skipIntro]);

  // Enough is buffered to play without stalling — the intro may now start.
  const handleIntroCanPlay = useCallback(() => {
    if (introPhaseRef.current !== 'preloading') return;
    const video = introVideoRef.current;
    if (!video || video.readyState < 3) return;
    // HLS: start once ~2s (or the rest of the clip) is buffered rather than
    // waiting for every chunk; the remainder streams in while it plays.
    if (hlsRef.current) {
      const b = video.buffered;
      if (!b.length) return;
      const duration = Number.isFinite(video.duration) ? video.duration : Infinity;
      if (b.end(b.length - 1) < Math.min(INTRO_START_BUFFER_S, duration - 0.05)) {
        return;
      }
    }
    if (introTimeoutRef.current !== null) {
      window.clearTimeout(introTimeoutRef.current);
      introTimeoutRef.current = null;
    }
    setIntro('ready');
    if (pendingHideRef.current) {
      pendingHideRef.current = false;
      releaseParkedHide();
    }
  }, [releaseParkedHide, setIntro]);

  useEffect(() => {
    handleIntroCanPlayRef.current = handleIntroCanPlay;
  }, [handleIntroCanPlay]);

  // While the opaque splash covers the viewport, stop painting the page
  // beneath it. Its animations (hero, canvas, marquees) otherwise compete with
  // the video for every frame and make the clip stutter even when fully
  // buffered. Layout is kept, so the reveal is instant.
  //
  // The page comes back as soon as the clip ends (it holds its last frame
  // while the zoom finishes), not at the reveal: repainting the whole page in
  // the same frame the circle reveal starts made the reveal stutter.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle(
      'intro-covering',
      INTRO_COVERING.includes(introPhase) && !introVideoEnded,
    );
    return () => root.classList.remove('intro-covering');
  }, [introPhase, introVideoEnded]);

  // Tear down the stream once the intro has left the DOM.
  useEffect(() => {
    if (introPhase !== 'inactive') return;
    hlsRef.current?.destroy();
    hlsRef.current = null;
  }, [introPhase]);

  // The page is ready: hide, but only at the end of a loader cycle (dot on the ı).
  const scheduleHide = useCallback(() => {
    if (scheduleTimeoutRef.current !== null || hidePendingRef.current) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      // No swing under reduced motion: hide as soon as the page is ready.
      scheduleTimeoutRef.current = window.setTimeout(hide, 0);
      return;
    }
    hidePendingRef.current = true;
    scheduleTimeoutRef.current = window.setTimeout(hide, CYCLE_FALLBACK_MS);
  }, [hide]);

  // `cycle` = how many full cycles the loader has played since it first showed
  // (from the animation clock, so cycles played before hydration count too).
  const handleCycleEnd = useCallback(
    (cycle: number) => {
      if (!hidePendingRef.current || cycle < MIN_CYCLES) return;
      hidePendingRef.current = false;
      hide();
    },
    [hide],
  );

  const markReady = useCallback(() => {
    if (readyRef.current) return;
    readyRef.current = true;
    scheduleHide();
  }, [scheduleHide]);

  const reportHomeReady = useCallback(() => {
    markReady();
  }, [markReady]);

  const initialLoadDoneRef = useRef(false);

  // Initial application load only. The overlay starts visible on the home
  // route (useState above); when there is no intro to cover it goes at once.
  // (The cleanup re-arms the guard, so React's dev double-run can't leave the
  // overlay stuck — the old "never clears on direct entry" bug.)
  useEffect(() => {
    if (initialLoadDoneRef.current) return;
    initialLoadDoneRef.current = true;
    startRef.current = Date.now();

    if (!isHome || introSkipped()) {
      hiddenRef.current = true;
      readyRef.current = true;
      const raf = requestAnimationFrame(() => setVisible(false));
      return () => {
        cancelAnimationFrame(raf);
        initialLoadDoneRef.current = false;
      };
    }
    return undefined;
  }, [isHome]);

  useEffect(() => {
    return () => {
      if (scheduleTimeoutRef.current !== null) {
        window.clearTimeout(scheduleTimeoutRef.current);
      }
      if (fadeTimeoutRef.current !== null) {
        window.clearTimeout(fadeTimeoutRef.current);
      }
      if (introFadeTimeoutRef.current !== null) {
        window.clearTimeout(introFadeTimeoutRef.current);
      }
      if (introTimeoutRef.current !== null) {
        window.clearTimeout(introTimeoutRef.current);
      }
      if (introLastFrameRafRef.current) {
        cancelAnimationFrame(introLastFrameRafRef.current);
      }
      hlsRef.current?.destroy();
    };
  }, []);

  const introOnScreen = introPhase === 'playing';

  useEffect(() => {
    if (!visible && !introOnScreen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [visible, introOnScreen]);

  const introMounted = introPhase !== 'inactive';
  const introLayerClass =
    (introCompact ? 'global-intro-layer--compact ' : '') +
    (introPhase === 'playing'
      ? 'global-intro-layer global-intro-layer--active'
      : introPhase === 'zooming'
        ? 'global-intro-layer global-intro-layer--active global-intro-layer--zooming'
        : introPhase === 'fading'
          ? 'global-intro-layer global-intro-layer--active global-intro-layer--leaving'
          : 'global-intro-layer');

  return (
    <LoadingContext.Provider value={{ reportHomeReady }}>
      {introMounted && (
        <div ref={introLayerRef} className={introLayerClass} aria-hidden="true">
          {/* Two wrappers so the slide and the zoom can keep their own
              timings while both stay plain compositor `transform`s. */}
          <div className="global-intro-layer__pan">
            <div className="global-intro-layer__zoom">
              <video
                ref={introVideoRef}
                className="global-intro-layer__video"
                muted
                playsInline
                preload="auto"
                onCanPlayThrough={handleIntroCanPlay}
                onEnded={() => setIntroVideoEnded(true)}
              />
              <span className="global-intro-layer__edge-fade" />
            </div>
          </div>
        </div>
      )}
      <InlineScript id="intro-check" html={INTRO_CHECK} />
      {visible && (
        <div
          className={`global-loading-overlay ${fading ? '' : 'global-loading-overlay--visible'}`}
          aria-hidden="true"
        >
          <KineticTextLoader text="Loading" onCycleEnd={handleCycleEnd} />
        </div>
      )}
      {children}
    </LoadingContext.Provider>
  );
}

/** @format */

'use client';

import { InlineScript } from '@/src/components/site/InlineScript';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { preconnect } from 'react-dom';
import { usePathname } from 'next/navigation';
import KineticTextLoader from '../KineticTextLoader';
import './global-loading-overlay.css';
import { COMPACT_LAYOUT_QUERY } from '@/src/lib/breakpoints';
import {
  INTRO_AV1_CODEC,
  INTRO_HLS_URL,
  INTRO_MAX_HEIGHT,
  INTRO_MP4_URL,
  INTRO_SLOW_START_HEIGHT,
  TEMP_SHOW_EVERY_REFRESH,
  type IntroStart,
} from './introStream';

type HlsModule = typeof import('hls.js/light');
type HlsInstance = import('hls.js/light').default;

/* hls.js never weighs on other routes: the homepage loads it with its own JS
   (IntroHlsPreload, so the download starts with the first batch of scripts,
   not after hydration). Anywhere else it is imported on demand. */
function loadHls(): Promise<HlsModule> {
  if (window.__introHls) return Promise.resolve({ default: window.__introHls } as HlsModule);
  return import('hls.js/light');
}

/** The start pick made by the <head> script (introStream.ts), or a safe
    default when it did not run: 480p, AV1 only if MSE says it decodes it. */
function getIntroStart(): Promise<IntroStart> {
  if (window.__introStart) return window.__introStart;
  const ms = window.MediaSource;
  return Promise.resolve({
    av1: !!ms?.isTypeSupported?.(`video/mp4; codecs="${INTRO_AV1_CODEC}"`),
    height: INTRO_SLOW_START_HEIGHT,
    maxHeight: INTRO_MAX_HEIGHT,
    downlinkMbps: null,
  });
}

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
   The intro streams as adaptive HLS via hls.js (1s fMP4 chunks, AV1 or H.264;
   config and the early <head> fetch live in introStream.ts), instead of
   downloading one big MP4 before anything can play. Chunks are immutable and
   cached for a year.
   The loader keeps cycling until the clip can play through, then the clip
   plays in full, exactly once, above the already-rendered Hero, dissolves
   into it and is removed from the DOM. It is never skipped for being slow:
   only a real failure (fatal stream/video error, offline) or the hard cap
   below gives up, and visitors can tap to skip from INTRO_SKIP_AFTER_MS on. */
/** Pick the highest quality whose whole clip downloads within the loader's
    minimum run… */
const TIER_PICK_MS = MIN_CYCLES * CYCLE_MS;
/** …and drop to a lower one if the chosen one would take longer than this. */
const TIER_GIVE_UP_MS = 2 * MIN_CYCLES * CYCLE_MS;
/** Intro phases during which the opaque splash fully covers the page. */
const INTRO_COVERING: IntroPhase[] = ['preloading', 'ready', 'playing', 'zooming'];
const INTRO_WATCHED_KEY = 'reagan-intro-watched';
/** Safety net only, so nobody is stuck: give up preloading after this long. */
const INTRO_HARD_CAP_MS = 20000;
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
  // Its resting box, from layout: the drawn one moves up to 2px as he breathes,
  // which left a thin gap under the clip's bottom edge.
  const host = target.offsetParent?.getBoundingClientRect();
  const css = getComputedStyle(target);
  const t = {
    left: (host?.left ?? 0) + parseFloat(css.left),
    top: (host?.top ?? 0) + parseFloat(css.top),
    width: parseFloat(css.width),
    height: parseFloat(css.height),
  };
  if (!host || !t.width || !t.height) return;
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
    and the page paints at once. It also keeps the decision in
    window.__introSkip (introDecision.ts), which nothing clears later. */
const INTRO_CHECK = `try{var d=document.documentElement,c=navigator.connection,q=location.search,k=location.pathname!=='/'||${TEMP_SHOW_EVERY_REFRESH ? 'false' : "sessionStorage.getItem('reagan-intro-watched')==='1'"}||matchMedia('(prefers-reduced-motion: reduce)').matches||!!(c&&(c.saveData||/2g$/.test(c.effectiveType||'')))||/[?&]quality=lite/.test(q);window.__introSkip=!!k;if(k)d.dataset.intro='skip'}catch(e){}`;

/** Set before first paint by INTRO_CHECK. */
function introSkipped(): boolean {
  return typeof document !== 'undefined' && document.documentElement.dataset.intro === 'skip';
}

interface LoadingContextValue {
  reportHomeReady: () => void;
  /** The loader and the intro clip are both gone (or never played). */
  introDone: boolean;
}

const LoadingContext = createContext<LoadingContextValue | null>(null);

/** Called by the Home page once its real data has finished loading. */
export function useReportHomeReady() {
  const ctx = useContext(LoadingContext);
  return ctx?.reportHomeReady ?? (() => {});
}

/** True once nothing covers the page any more: the loading screen has lifted
    and the intro clip has finished or been tapped away. Already true on first
    render when there is no intro (inner route, return visit, reduced motion).
    False in the server HTML of the home page. */
export function useIntroDone() {
  const ctx = useContext(LoadingContext);
  return ctx?.introDone ?? true;
}

export function GlobalLoadingProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isHome = pathname === HOME_PATH;
  // Warm up the TLS connection to Storage before hls.js asks for the playlist
  // (only when the stream comes from Storage; the local mirror is same-origin).
  if (/^https?:/.test(INTRO_HLS_URL)) preconnect(new URL(INTRO_HLS_URL).origin, { crossOrigin: 'anonymous' });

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
  const hlsRef = useRef<HlsInstance | null>(null);
  /** The visitor tapped "skip": the hint goes. */
  const [userSkipped, setUserSkipped] = useState(false);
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
    // No give-up for being slow: the loader keeps cycling until the clip can
    // play. Only a real failure skips — offline here, fatal errors below —
    // plus a generous hard cap so nobody is stuck.
    if (!navigator.onLine) {
      skipIntro();
      return;
    }
    introTimeoutRef.current = window.setTimeout(skipIntro, INTRO_HARD_CAP_MS);
    window.addEventListener('offline', skipIntro);
    return () => window.removeEventListener('offline', skipIntro);
  }, [isHome, setIntro, skipIntro]);

  // Once the <video> is mounted, attach the HLS stream to it.
  useEffect(() => {
    if (introPhase !== 'preloading' || introAttachedRef.current) return;
    const video = introVideoRef.current;
    if (!video) return;
    introAttachedRef.current = true;

    let cancelled = false;
    Promise.all([loadHls(), getIntroStart()])
      .then(([{ default: Hls }, start]) => {
        if (cancelled) return;
        if (Hls.isSupported()) {
          const hls = new Hls({
            // Levels are pruned to one codec family before loading starts.
            autoStartLoad: false,
            startFragPrefetch: true,
            // Buffer the whole clip: it only starts once all of it is here.
            maxBufferLength: 30,
            maxMaxBufferLength: 30,
            testBandwidth: false,
          });
          hlsRef.current = hls;

          /* ONE quality, downloaded whole, picked by speed. No switching
             during playback: the clip starts only once every chunk of the
             chosen quality is buffered (handleIntroCanPlay).
             - Start pick: the head script's choice (Network Information API),
               replaced by the highest quality whose whole clip downloads
               within TIER_PICK_MS at the early first-chunk fetch's measured
               throughput, when that is known.
             - Otherwise decided on the first measured chunk, the same way.
             - Then, if the chosen quality would not finish within
               TIER_GIVE_UP_MS of starting it, drop to a lower one and
               download that whole instead (only when that is faster).
             Works for any number of tiers (INTRO_MAX_HEIGHT 1080 adds one). */
          let cap = 0;
          let decided = false;
          let tierStart = 0;
          /** Requests to fetch one level whole: playlist, init and 4 chunks. */
          const LEVEL_REQUESTS = 6;
          const clipSeconds = () => {
            const d = video.duration;
            if (Number.isFinite(d) && d > 0) return d;
            return hls.levels[hls.loadLevel]?.details?.totalduration || 4;
          };
          const levelBits = (i: number, seconds: number) => {
            const l = hls.levels[i];
            return (l.averageBitrate || l.bitrate) * seconds;
          };
          type Net = { bw: number; rtt: number };
          /** Predicted time (ms) to fetch `seconds` of level `i`. */
          const fetchMs = (net: Net, i: number, seconds: number, requests: number) =>
            (levelBits(i, seconds) / net.bw) * 1000 + requests * net.rtt;
          /** Highest level (≤ cap) whose whole clip downloads within `ms`. */
          const bestWithin = (net: Net, ms: number) => {
            let best = 0;
            for (let i = 0; i <= cap; i++) {
              if (fetchMs(net, i, clipSeconds(), LEVEL_REQUESTS) <= ms) best = i;
            }
            return best;
          };
          const switchLevel = (i: number) => {
            tierStart = performance.now();
            // Manual level, no ABR. Before playback this drops whatever was
            // buffered and downloads the new level from the start.
            if (i !== hls.loadLevel) hls.currentLevel = i;
          };

          hls.on(Hls.Events.MANIFEST_PARSED, () => {
            // hls.js has already dropped renditions this browser can't
            // decode. Keep one codec family: AV1 when the start pick chose it.
            const family = start.av1 ? 'av01' : 'avc1';
            const keep = hls.levels.some((l) => l.videoCodec?.startsWith(family))
              ? family
              : 'avc1';
            for (let i = hls.levels.length - 1; i >= 0; i--) {
              if (!hls.levels[i].videoCodec?.startsWith(keep)) hls.removeLevel(i);
            }
            // Levels are sorted by bitrate, lowest first.
            const maxHeight = keep === 'av01' ? start.maxHeight : INTRO_MAX_HEIGHT;
            let first = 0;
            hls.levels.forEach((level, i) => {
              if (level.height <= maxHeight) cap = i;
              if (level.height <= Math.min(start.height, maxHeight)) first = i;
            });
            if (window.__introNet) {
              first = bestWithin(window.__introNet, TIER_PICK_MS);
              decided = true;
            }
            hls.autoLevelCapping = cap;
            hls.startLevel = first;
            hls.loadLevel = first;
            tierStart = performance.now();
            hls.startLoad(0);
          });

          hls.on(Hls.Events.FRAG_LOADED, (_e, { frag }) => {
            if (frag.sn === 'initSegment' || introPhaseRef.current !== 'preloading') return;
            const { loading, loaded } = frag.stats;
            // A chunk from the HTTP cache (the head script fetched it) says
            // nothing about the network: use the early fetch's measurement.
            const net: Net | undefined =
              loading.end - loading.start < 20
                ? window.__introNet
                : {
                    bw: (loaded * 8000) / Math.max(loading.end - loading.first, 1),
                    rtt: loading.first - loading.start,
                  };
            if (!net) return;
            const level = hls.loadLevel;
            if (!decided) {
              decided = true;
              switchLevel(bestWithin(net, TIER_PICK_MS));
              return;
            }
            if (level <= 0 || frag.level !== level) return;
            const left = Math.max(0, clipSeconds() - (frag.start + frag.duration));
            const restMs = fetchMs(net, level, left, Math.ceil(left));
            if (performance.now() - tierStart + restMs <= TIER_GIVE_UP_MS) return;
            const lower = Math.min(level - 1, bestWithin(net, TIER_PICK_MS));
            if (fetchMs(net, lower, clipSeconds(), LEVEL_REQUESTS) < restMs) switchLevel(lower);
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
          // Safari plays HLS natively (and picks AV1 or H.264 from the
          // master's CODECS); anything else gets the MP4. Both gate on
          // canplaythrough alone.
          video.src = video.canPlayType('application/vnd.apple.mpegurl')
            ? INTRO_HLS_URL
            : INTRO_MP4_URL;
        }
      })
      .catch(() => {
        if (!cancelled) video.src = INTRO_MP4_URL;
      });

    return () => {
      cancelled = true;
    };
  }, [introPhase, skipIntro]);

  // The whole clip is here — the intro may now start.
  const handleIntroCanPlay = useCallback(() => {
    if (introPhaseRef.current !== 'preloading') return;
    const video = introVideoRef.current;
    if (!video || video.readyState < 3) return;
    // HLS: only once the chosen quality's WHOLE clip is buffered, so it plays
    // start to finish without a stall or a quality switch.
    if (hlsRef.current) {
      const b = video.buffered;
      if (!b.length || !Number.isFinite(video.duration)) return;
      if (b.start(0) > 0.1 || b.end(b.length - 1) < video.duration - 0.05) return;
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

  // The visitor asked to skip (tap / click / Esc / Enter / Space from
  // INTRO_SKIP_AFTER_MS on; the head script in introStream.ts listens and
  // sends 'intro-skip' once React is up). Works while the clip is still
  // downloading — the loader lifts as soon as the page is ready — and while it
  // plays, where the clip dissolves into the Hero at once.
  const skipByUser = useCallback(() => {
    setUserSkipped(true);
    markIntroWatched();
    const phase = introPhaseRef.current;
    if (phase === 'fading') return;
    if (phase === 'inactive' || phase === 'preloading' || phase === 'ready') {
      if (introTimeoutRef.current !== null) {
        window.clearTimeout(introTimeoutRef.current);
        introTimeoutRef.current = null;
      }
      if (phase !== 'inactive') setIntro('inactive');
      // The page is ready and was only waiting for the clip (or a loader
      // cycle): lift the loader now. Otherwise it lifts once the page is ready.
      if (pendingHideRef.current || hidePendingRef.current) {
        pendingHideRef.current = false;
        hidePendingRef.current = false;
        hide();
      }
      return;
    }
    // Playing / zooming: stop the clip and dissolve into the Hero.
    introVideoRef.current?.pause();
    if (introLastFrameRafRef.current) {
      cancelAnimationFrame(introLastFrameRafRef.current);
      introLastFrameRafRef.current = 0;
    }
    if (introFadeTimeoutRef.current !== null) {
      window.clearTimeout(introFadeTimeoutRef.current);
    }
    setIntroVideoEnded(true);
    setIntro('fading');
    introFadeTimeoutRef.current = window.setTimeout(() => {
      setIntro('inactive');
    }, INTRO_FADE_OUT_MS);
  }, [hide, setIntro]);

  // From here on React handles the skip; the head script only forwards it.
  useEffect(() => {
    if (!isHome) return;
    window.__introReact = true;
    window.addEventListener('intro-skip', skipByUser);
    return () => window.removeEventListener('intro-skip', skipByUser);
  }, [isHome, skipByUser]);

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
  const showSkipHint =
    isHome &&
    !userSkipped &&
    ((visible && !fading) || introPhase === 'playing' || introPhase === 'zooming');

  useEffect(() => {
    if (!visible && !introOnScreen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [visible, introOnScreen]);

  const introMounted = introPhase !== 'inactive';
  // The loader is unmounted and no clip is on screen. While the loader shows,
  // the phase may still read 'inactive' (before preloading starts), so both
  // must hold. hide() moves to 'playing' before the loader unmounts.
  const introDone = !visible && !introMounted;
  const contextValue = useMemo(
    () => ({ reportHomeReady, introDone }),
    [reportHomeReady, introDone],
  );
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
    <LoadingContext.Provider value={contextValue}>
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
                onError={skipIntro}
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
      {/* In the server HTML with the loader, so it shows (CSS, 3s after the
          loader paints) and works (head script) even before hydration. */}
      {showSkipHint && (
        <button type="button" className="intro-skip-hint" aria-label="Skip intro">
          Tap to skip
        </button>
      )}
      {children}
    </LoadingContext.Provider>
  );
}

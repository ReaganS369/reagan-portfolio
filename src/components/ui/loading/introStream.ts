/** @format */

/* ===== Intro splash stream: config + early fetch =====
   Shared by the root layout (an inline <head> script that starts the download
   before React exists) and GlobalLoadingProvider (hls.js playback).

   The stream (scripts/encode-hls.mjs, uploaded to INTRO_HLS_DIR) is fMP4 HLS in
   1s chunks:
     h264-1080 · h264-720 · h264-480   plays everywhere
     av1-720   · av1-480               about half the bytes, same picture
   Each visitor uses ONE codec family (AV1 where the device decodes it well,
   else H.264) and ONE quality, picked from the Network Information API and
   the measured speed, downloaded whole before the clip plays (see
   GlobalLoadingProvider). */

import { getStorageUrl } from '@/src/lib/storage';

// TEMP: show every refresh for review. true = the loader and the intro splash
// play on every visit to the homepage (the once-per-session flag is ignored).
// Set to false to go back to once per session.
export const TEMP_SHOW_EVERY_REFRESH = false;

export const INTRO_HLS_DIR = 'videos/intro-hls-v2';
export const INTRO_HLS_URL = getStorageUrl(`${INTRO_HLS_DIR}/master.m3u8`);
/** Fallback for browsers with neither MSE nor native HLS. */
export const INTRO_MP4_URL = getStorageUrl('videos/introA.mp4');

/** Highest rendition the splash may pick. 1080 enables the 1080p
    rendition (encoded in H.264 only; AV1 visitors stay at 720 until an AV1
    1080p is added to the ladder). */
export const INTRO_MAX_HEIGHT: 480 | 720 | 1080 = 720;
/** Start here when the connection reports itself fast (see INTRO_START_SCRIPT). */
export const INTRO_FAST_START_HEIGHT = 720;
/** Start here otherwise, and whenever the connection is unknown. */
export const INTRO_SLOW_START_HEIGHT = 480;
/** Fast = effectiveType 4g with at least this downlink (Mbps). */
export const INTRO_FAST_DOWNLINK_MBPS = 3;
/** AV1 Main 8-bit, level 3.0 (the 720p/480p renditions). */
export const INTRO_AV1_CODEC = 'av01.0.04M.08';

/** Taps / keys skip the intro from this long after the loader first painted.
    (The hint's CSS animation-delay in global-loading-overlay.css matches.) */
export const INTRO_SKIP_AFTER_MS = 3000;

export type IntroStart = {
  av1: boolean;
  /** Start height. */
  height: number;
  /** Highest height this device may use. */
  maxHeight: number;
  downlinkMbps: number | null;
};

declare global {
  interface Window {
    /** Set by INTRO_START_SCRIPT on homepage hard loads. */
    __introStart?: Promise<IntroStart>;
    /** The early first-chunk fetch, once it lands: body throughput (bits/s)
        and time to first byte (ms), so a whole clip's download time can be
        predicted as bytes / bw + requests × rtt. */
    __introNet?: { bw: number; rtt: number };
    /** hls.js, loaded with the homepage's own JS (IntroHlsPreload). */
    __introHls?: typeof import('hls.js/light').default;
    /** Set by GlobalLoadingProvider once it handles the skip itself. */
    __introReact?: boolean;
  }
}

/* Runs in <head> on hard loads (no-op off the homepage and whenever the
   intro is skipped, mirroring INTRO_CHECK in GlobalLoadingProvider):
   1. Picks the codec family with MediaCapabilities: AV1 where the device
      decodes it in hardware (powerEfficient) or is desktop-class (software
      decoding is cheap). Phones without AV1 hardware use AV1 only at 480p,
      where software decoding is light, and H.264 when starting higher.
   2. Picks the start height from navigator.connection: fast (4g and
      downlink ≥ INTRO_FAST_DOWNLINK_MBPS, no Save-Data) → 720p, else 480p.
   3. Fetches the master playlist, then (on the now-warm connection) that
      level's playlist, init segment and first chunk, all at LOW priority, so they land in the HTTP cache while the
      loader runs without competing with CSS/JS; hls.js then reads them from
      the cache. The first chunk's measured speed (body throughput, and the
      smallest time to first byte as the round trip) picks the quality.
   4. Handles "tap to skip" until React takes over (window.__introReact): from
      the moment the "Tap to skip" hint is visibly in (its CSS fade-in, which
      can start before the first-paint entry on a slow line) or
      INTRO_SKIP_AFTER_MS after first paint, while the hint is in the page, a
      tap / click / Esc / Enter / Space skips. Before hydration that means
      html[data-intro=skip] (the overlay hides, the page shows); after it,
      an 'intro-skip' event for GlobalLoadingProvider. The tap is swallowed
      so it never also clicks the page underneath.
   The start pick is shared with the client as window.__introStart. */
const START_FN = `function(){var c=navigator.connection,fast=!!(c&&!c.saveData&&c.effectiveType==='4g'&&c.downlink>=${INTRO_FAST_DOWNLINK_MBPS}),h=Math.min(fast?${INTRO_FAST_START_HEIGHT}:${INTRO_SLOW_START_HEIGHT},${INTRO_MAX_HEIGHT}),dl=c&&typeof c.downlink==='number'?c.downlink:null,t='video/mp4; codecs="${INTRO_AV1_CODEC}"',ms=window.MediaSource||window.ManagedMediaSource,ok=!!(ms&&ms.isTypeSupported&&ms.isTypeSupported(t)),ua=navigator.userAgentData,mobile=ua&&typeof ua.mobile==='boolean'?ua.mobile:/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent),pick=function(supported,hw){var av1=supported&&(hw||!mobile||h<=480);return{av1:av1,height:h,maxHeight:av1&&mobile&&!hw?480:${INTRO_MAX_HEIGHT},downlinkMbps:dl}};if(!ok)return Promise.resolve(pick(false,false));if(!navigator.mediaCapabilities)return Promise.resolve(pick(true,false));return navigator.mediaCapabilities.decodingInfo({type:'media-source',video:{contentType:t,width:1280,height:720,bitrate:720000,framerate:24}}).then(function(r){return pick(!!r.supported,!!r.powerEfficient)},function(){return pick(false,false)})}`;

const SKIP_FN = `function(){var swallow=0,armed=function(){var h=document.querySelector('.intro-skip-hint'),p=performance.getEntriesByType('paint').filter(function(e){return e.name==='first-contentful-paint'})[0];return!!h&&d.dataset.intro!=='skip'&&(+getComputedStyle(h).opacity>=0.5||(!!p&&performance.now()-p.startTime>=${INTRO_SKIP_AFTER_MS}))},skip=function(){if(window.__introReact)dispatchEvent(new Event('intro-skip'));else d.dataset.intro='skip'};addEventListener('pointerdown',function(e){if(e.button>0||!armed())return;swallow=Date.now();skip()},true);addEventListener('click',function(e){if(Date.now()-swallow<600){e.preventDefault();e.stopPropagation()}},true);addEventListener('keydown',function(e){if((e.key==='Escape'||e.key==='Enter'||e.key===' ')&&armed()){e.preventDefault();skip()}},true)}`;

/* Fetch options for the early fetches. They must match how hls.js fetches
   the same files, or the HTTP cache keeps two copies: cross-origin
   (Storage) without credentials, same-origin (the local mirror) as normal. */
const INTRO_FETCH_OPTS = /^https?:/.test(INTRO_HLS_URL)
  ? "{priority:'low',mode:'cors',credentials:'omit'}"
  : "{priority:'low'}";

export const INTRO_START_SCRIPT = `try{var d=document.documentElement,c=navigator.connection;if(location.pathname==='/'&&${TEMP_SHOW_EVERY_REFRESH ? '' : "sessionStorage.getItem('reagan-intro-watched')!=='1'&&"}!matchMedia('(prefers-reduced-motion: reduce)').matches&&!(c&&(c.saveData||/2g$/.test(c.effectiveType||'')))&&!/[?&]quality=lite/.test(location.search)&&window.fetch){(${SKIP_FN})();var b=${JSON.stringify(getStorageUrl(INTRO_HLS_DIR))},o=${INTRO_FETCH_OPTS},rtt=1e9,g=function(p){var t0=performance.now(),t1;return fetch(b+'/'+p,o).then(function(r){t1=performance.now();return r.blob()}).then(function(x){if(p!=='master.m3u8')rtt=Math.min(rtt,t1-t0);if(/seg_000/.test(p))window.__introNet={bw:x.size*8000/Math.max(performance.now()-t1,1),rtt:rtt}}).catch(function(){})};window.__introStart=(${START_FN})();Promise.all([g('master.m3u8'),window.__introStart]).then(function(a){var s=a[1],l=(s.av1?'av1-':'h264-')+s.height;g(l+'/index.m3u8');g(l+'/init.mp4');g(l+'/seg_000.m4s')})}}catch(e){}`;

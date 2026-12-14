/** @format */

'use client';

/* Homepage only (src/app/page.tsx). Bundling hls.js with the homepage's own
   JS starts its download with the first batch of scripts, instead of as a
   dynamic import once the page has hydrated, which on slow links landed
   seconds later and behind the page's images. GlobalLoadingProvider picks it
   up from window.__introHls; other routes never load it. */
import Hls from 'hls.js/light';

if (typeof window !== 'undefined') window.__introHls = Hls;

export function IntroHlsPreload() {
  return null;
}

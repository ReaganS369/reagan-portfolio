/** @format */

import { preload } from 'react-dom';
import { InlineScript } from '@/src/components/site/InlineScript';
import { MAIN_FORMAL, OUTFIT_FILES } from '@/src/config/outfits';

/**
 * The compact hero's first paint (perf, Dec 2026): the main formal still,
 * straight from the server HTML, so the page's largest image (its LCP) no
 * longer waits for hydration (~8 s on a throttled phone) and the 2x upgrade
 * after it (~16 s).
 *
 * Only on the load that plays the intro (the first visit): that load always
 * shows the main formal with its own curled mustache (outfitSplit.ts), so the
 * still is exactly what the split draws. Later loads pick a random formal and
 * mustache on the client, so they keep the old path (art after hydration).
 *
 * Same markup and classes as StillCharacterArt (LQIP under the frame, the
 * `.ch-art--outfit` placement and the compact hero's reveal), so it sits
 * pixel for pixel where the split's formal draws. It is a layer of its own
 * under the split (no seam clip); HomeHero hides it once the split's formal
 * has painted the same file over it. StillCharacterArt starts from the file
 * this still already shows (fetched once, no second LCP), and the formal's
 * copy lands on it without the compact reveal (avatar.css), so nothing
 * ghosts or moves.
 *
 * The inline script runs as the parser reaches it: it bails out unless this
 * load plays the intro (INTRO_CHECK's window.__introSkip, set before it) and
 * the compact hero is displayed, then picks the 1x or, by the same rule as
 * useMediaQuality (high tier and DPR >= 1.5), LCP_SRC, and sets the sources,
 * so the download starts during parsing. StillCharacterArt later upgrades
 * LCP_SRC to the 2x at idle, as it does its 1x. The server HTML has no src (desktop and
 * later visits fetch nothing); the attributes the script adds are covered by
 * suppressHydrationWarning.
 */
const FILES = OUTFIT_FILES[MAIN_FORMAL];
/** Dense screens' first paint: the 2x frame at 75% (492 px wide, 40 KB vs
    93 KB, WebP q78; made with sharp from formal-open-2x.webp, no visible
    difference at 100%). It is at least as wide as the art is drawn on phones
    (447-485 CSS px), so Chrome counts it at full size and the later idle
    upgrade to the 2x is not a new, later LCP. */
const LCP_SRC = '/v2-assets/character/outfits-v3/formal-open-492w.webp?v=3';

const SCRIPT = `(function(){try{
if(window.__introSkip!==false)return;
var s=document.currentScript,w=s&&s.parentElement;if(!w||!w.parentElement||getComputedStyle(w.parentElement).display==='none')return;
var c=navigator.connection,q=new URLSearchParams(location.search).get('quality');
var t=q==='lite'||q==='standard'||q==='high'?q:!c?'high':c.saveData?'lite':/2g$/.test(c.effectiveType||'')?'lite':c.effectiveType==='3g'?'standard':'high';
var d=Math.round((window.devicePixelRatio||1)*4)/4;
var a=w.querySelector('[data-first="art"]'),l=w.querySelector('[data-first="lqip"]');if(!a||!l)return;
l.src=${JSON.stringify(FILES.lqip)};a.src=t==='high'&&d>=1.5?${JSON.stringify(LCP_SRC)}:${JSON.stringify(FILES['1x'])};
}catch(e){}})()`;

/** The compact hero's layouts (avatar.css): only there is the still shown. */
const COMPACT_MEDIA = '(max-width: 900px), (max-width: 1199px) and (orientation: portrait)';

export function FirstStill({ hidden = false }: { hidden?: boolean }) {
  // A head hint, so the download starts with the fonts instead of queueing
  // behind the JS chunks (compact layouts only; the srcset picks the file the
  // script will, by pixel density).
  preload(LCP_SRC, {
    as: 'image',
    fetchPriority: 'high',
    imageSrcSet: `${FILES['1x']} 1x, ${LCP_SRC} 1.5x`,
    media: COMPACT_MEDIA,
  });
  return (
    <div className="character character--first" aria-hidden="true" hidden={hidden}>
      <div className="ch-art ch-art--outfit">
        {/* eslint-disable-next-line @next/next/no-img-element -- src set by the inline script */}
        <img className="ch-art__lqip" data-first="lqip" alt="" draggable={false} suppressHydrationWarning />
        <div className="ch-frame">
          {/* eslint-disable-next-line @next/next/no-img-element -- src set by the inline script */}
          <img
            className="ch-frame__img"
            data-first="art"
            alt=""
            draggable={false}
            decoding="sync"
            fetchPriority="high"
            suppressHydrationWarning
          />
        </div>
      </div>
      <InlineScript html={SCRIPT} />
    </div>
  );
}

/** The file the first still shows (loaded or still on its way), and whether
    it has loaded: StillCharacterArt starts from it instead of its 1x, so the
    file is fetched once and nothing swaps or re-paints. */
export function firstStillSrc(files: { '1x': string; '2x': string }): { src: string; loaded: boolean } | null {
  if (typeof document === 'undefined') return null;
  const img = document.querySelector<HTMLImageElement>('img[data-first="art"]');
  const src = img?.getAttribute('src');
  if (!img || !src || (src !== files['1x'] && src !== files['2x'] && !(src === LCP_SRC && files === FILES))) return null;
  return { src, loaded: img.complete && img.naturalWidth > 0 };
}

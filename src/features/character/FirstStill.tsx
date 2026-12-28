/** @format */

import { preload } from 'react-dom';
import { InlineScript } from '@/src/components/site/InlineScript';
import {
  FORMAL_IDS,
  HERO_MUSTACHE,
  HERO_MUSTACHE_POOL,
  HERO_MUSTACHE_RANDOM,
  MAIN_FORMAL,
  OUTFIT_FILES,
  mustacheSrc,
  type MustacheId,
} from '@/src/config/outfits';
import { detectTier } from '@/src/lib/media/quality';
import { FIRST_LQIP } from './firstStillLqip';

declare global {
  interface Window {
    /** The formal and mustache FirstStill's script picked for this load
        (compact hero, no intro); outfitSplit.ts starts from them. */
    __heroPick?: { formal: string; mustache: MustacheId };
  }
}

/**
 * The compact hero's first paint: the whole formal, straight from the server
 * HTML, before hydration (perf: the largest image no longer waits ~8 s for the
 * scripts on a throttled phone).
 *
 * The reveal (boss, 2026-12-27): he shows whole and blurred, in his final
 * place and together with the text (the placeholder is inline, no request);
 * once the picture AND its mustache patch have decoded (data-ready) the sharp
 * layer fades in over it (avatar.css, opacity only). HomeHero then lays the
 * split's formal, the same files, over it and hides this layer; only after
 * that may the split slide in.
 *
 * The outfit: the load that plays the intro always shows the main formal,
 * curled. Later loads pick a random formal and mustache in the script
 * (window.__heroPick), which outfitSplit.ts then starts from. A client-side
 * navigation to the homepage runs no inline script: HomeHero calls
 * fillFirstStill instead.
 *
 * It uses the `.ch-art--outfit` placement, so it sits pixel for pixel where
 * the split's formal draws; StillCharacterArt starts from the same file (one
 * download, no second LCP). The script runs as the parser reaches it. It also
 * fixes --hero-h (see lockHeroHeight), and does nothing more where the compact
 * hero is not displayed (desktop picks and loads as before). The server HTML
 * has no src; suppressHydrationWarning covers what the script adds.
 */
const FILES = OUTFIT_FILES[MAIN_FORMAL];
/** Dense screens' first paint of the main formal: the 2x frame at 75% (492 px
    wide, WebP q78; made with sharp from formal-open-2x.webp, no visible
    difference at 100%). It is at least as wide as the art is drawn on normal
    phones, so Chrome counts it at full size and the later idle upgrade to the
    2x is not a new, later LCP. The other formals use their 2x. */
const LCP_SRC = '/v2-assets/character/outfits-v3/formal-open-492w.webp?v=3';

/** Per formal: [placeholder, 1x, dense, mustache patches { id: [1x, 2x] }]. */
type Row = [string, string, string, Partial<Record<MustacheId, [string, string]>>];
const TABLE: Record<string, Row> = Object.fromEntries(
  FORMAL_IDS.map((id) => {
    const patches: Row[3] = {};
    for (const m of new Set([HERO_MUSTACHE, ...HERO_MUSTACHE_POOL])) {
      const p = mustacheSrc(m, id);
      if (p) patches[m] = [p['1x'], p['2x']];
    }
    const f = OUTFIT_FILES[id];
    return [id, [FIRST_LQIP[id] ?? f.lqip, f['1x'], id === MAIN_FORMAL ? LCP_SRC : f['2x'], patches]];
  }),
);

const SCRIPT = `(function(){try{
var s=document.currentScript,w=s&&s.parentElement,W=w&&w.parentElement;if(!W)return;
var p=document.createElement('div');p.style.cssText='position:absolute;visibility:hidden;width:0;height:100vh';W.appendChild(p);var H=p.offsetHeight;W.removeChild(p);
if(H)W.style.setProperty('--hero-h',H+'px');
if(getComputedStyle(W).display==='none')return;
var T=${JSON.stringify(TABLE)},f=${JSON.stringify(MAIN_FORMAL)},m=${JSON.stringify(HERO_MUSTACHE)},r=function(a){return a[Math.floor(Math.random()*a.length)]};
if(window.__introSkip!==false){f=r(Object.keys(T));${HERO_MUSTACHE_RANDOM ? `m=r(${JSON.stringify(HERO_MUSTACHE_POOL)});` : ''}window.__heroPick={formal:f,mustache:m}}
var c=navigator.connection,q=new URLSearchParams(location.search).get('quality');
var t=q==='lite'||q==='standard'||q==='high'?q:!c?'high':c.saveData?'lite':/2g$/.test(c.effectiveType||'')?'lite':c.effectiveType==='3g'?'standard':'high';
var d=t==='high'&&Math.round((window.devicePixelRatio||1)*4)/4>=1.5?1:0;
var g=function(k){return w.querySelector('[data-first="'+k+'"]')},R=T[f],P=R[3][m],a=g('art'),I=[a];
g('lqip').src=R[0];a.src=R[1+d];if(P){var M=g('mustache');M.src=P[d];I.push(M)}
Promise.all(I.map(function(i){return i.decode()})).then(function(){w.setAttribute('data-ready','')},function(){})
}catch(e){}})()`;

/**
 * The phone's address bar must not move him: his size and place are worked out
 * from the screen's height once per visit (--hero-h, px) instead of live vh.
 * The first paint uses the same 100vh, so locking it shifts nothing. HomeHero
 * calls this again only when the width or the layout changes (a rotation).
 */
export function lockHeroHeight(wrapper: HTMLElement) {
  const probe = document.createElement('div');
  probe.style.cssText = 'position:absolute;visibility:hidden;width:0;height:100vh';
  document.body.appendChild(probe);
  const h = probe.offsetHeight;
  probe.remove();
  if (h) wrapper.style.setProperty('--hero-h', `${h}px`);
}

/** The same fill as the script's, for a client-side navigation to the
    homepage, and the retry when a picture failed there. */
export function fillFirstStill(root: HTMLElement, formal: string, mustache: MustacheId) {
  const row = TABLE[formal];
  const get = (k: string) => root.querySelector<HTMLImageElement>(`[data-first="${k}"]`);
  const art = get('art');
  const lqip = get('lqip');
  if (!row || !art || !lqip) return;
  const dense = detectTier() === 'high' && window.devicePixelRatio >= 1.375 ? 1 : 0;
  lqip.src = row[0];
  if (!art.getAttribute('src')) art.src = dense ? row[2] : row[1];
  const imgs = [art];
  const patch = row[3][mustache];
  const patchImg = get('mustache');
  if (patch && patchImg) {
    if (!patchImg.getAttribute('src')) patchImg.src = patch[dense];
    imgs.push(patchImg);
  }
  Promise.all(imgs.map((i) => i.decode())).then(
    () => root.setAttribute('data-ready', ''),
    () => {},
  );
}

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
    <div className="character character--first" aria-hidden="true" hidden={hidden} suppressHydrationWarning>
      <div className="ch-art ch-art--outfit">
        {/* eslint-disable-next-line @next/next/no-img-element -- src set by the inline script */}
        <img className="ch-art__lqip" data-first="lqip" alt="" draggable={false} suppressHydrationWarning />
        {/* the picture and its mustache patch fade in as one */}
        <div className="ch-first__sharp">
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
          {/* eslint-disable-next-line @next/next/no-img-element -- src set by the inline script */}
          <img
            className="ch-art__mustache"
            data-first="mustache"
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

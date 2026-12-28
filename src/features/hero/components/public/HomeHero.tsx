/** @format */

'use client';

import { RefObject, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useHeroData } from '../../hooks/useHeroData';
import { useIntroDone, useReportHomeReady } from '@/src/components/ui/loading/GlobalLoadingProvider';
import { HeroContent } from './HeroContent';
import { optimizedSrc } from '@/src/lib/optimizedImage';
import { CharacterArt, OutfitArt, SeamHandle, StillCharacterArt } from '@/src/features/character/CharacterArt';
import { FirstStill, fillFirstStill, lockHeroHeight } from '@/src/features/character/FirstStill';
import { rotateOutfit, useCharacterState } from '@/src/features/character/store';
import { seam, useOutfitDirector, useSplitState } from '@/src/features/character/outfitSplit';
import { runClothSeam } from '@/src/features/character/clothSeam';
import { useBlinkClock } from '@/src/features/character/blink';
import { Wardrobe } from '@/src/features/character/Wardrobe';
import { useLiveCharacter } from '@/src/features/character/live';
import { HERO_FORMAL_STILL, HERO_WARDROBE } from '@/src/config/character';
import { HERO_OUTFITS_V3 } from '@/src/config/outfits';
import { COMPACT_LAYOUT_QUERY } from '@/src/lib/breakpoints';
import { useMediaQuality } from '@/src/lib/media/quality';
import '../../styles/base.css';
import '../../styles/avatar.css';

interface HomeHeroProps {
  sectionRef?: RefObject<HTMLElement | null>;
}

export default function HomeHero({ sectionRef }: HomeHeroProps) {
  const { roles, socialLinks, isLoading } = useHeroData();
  const reportHomeReady = useReportHomeReady();
  const { look, defaultOutfit, split, config, fallback } = useCharacterState();
  const quality = useMediaQuality();
  // v3 (HERO_OUTFITS_V3): the outfits-v3 split runs from outfitSplit.ts (picks,
  // the 2 s slide-in, pulls). The old kit rotation only runs with the flag off.
  const v3 = HERO_OUTFITS_V3;
  const outfits = useSplitState();
  const introDone = useIntroDone();
  // Compact layouts: the first still (FirstStill) shows him blurred, then
  // sharp. `settled`: the split's formal, the same pictures, is painted over
  // it. `firstGone`: the still is hidden. Only then may the split come in.
  const [settled, setSettled] = useState(false);
  const [firstGone, setFirstGone] = useState(false);
  useOutfitDirector(v3, introDone && firstGone);
  useEffect(() => {
    if (!v3) rotateOutfit();
  }, [v3]);
  const wholeLook = look ?? defaultOutfit?.look;
  const primaryLook = wholeLook ?? split?.formal;
  const fallbackSide = defaultOutfit?.side ?? 'formal';
  // The split's formal half is the final still image when one is set (its own eyes-closed frame blinks on the shared clock).
  const formalStill = !wholeLook && split ? HERO_FORMAL_STILL : null;
  const blink =
    config.blink && quality.known && quality.tier !== 'lite' && (v3 || !formalStill || !!formalStill.blink);
  // One clock for every copy of the character (this one and the fixed
  // desktop avatar); it runs only while the hero is on screen.
  const ownRef = useRef<HTMLElement | null>(null);
  useBlinkClock(blink, ownRef);
  // Phones and portrait tablets: he follows the finger (or the phone's tilt),
  // breathes, and starts when tapped. Desktop runs the same on ScrollAvatar.
  const liveRef = useRef<HTMLDivElement | null>(null);
  useLiveCharacter(liveRef, ownRef);

  // His size and place are fixed for the visit (--hero-h, first set by
  // FirstStill's script): the address bar showing or hiding changes the height
  // only, so only a new width or layout measures it again.
  useLayoutEffect(() => {
    const el = liveRef.current;
    if (!el) return;
    if (!el.style.getPropertyValue('--hero-h')) lockHeroHeight(el);
    let width = document.documentElement.clientWidth;
    const relock = () => {
      width = document.documentElement.clientWidth;
      lockHeroHeight(el);
    };
    const onResize = () => {
      if (document.documentElement.clientWidth !== width) relock();
    };
    const compact = window.matchMedia(COMPACT_LAYOUT_QUERY);
    window.addEventListener('resize', onResize);
    compact.addEventListener('change', relock);
    return () => {
      window.removeEventListener('resize', onResize);
      compact.removeEventListener('change', relock);
    };
  }, []);

  // v3 compact layouts (phones, portrait tablets): the same curtain seam as the
  // desktop avatar (clothSeam.ts), resting on the shared seam value.
  const casualRef = useRef<HTMLDivElement | null>(null);
  const formalRef = useRef<HTMLDivElement | null>(null);
  const lineRef = useRef<SVGPathElement | null>(null);
  const casualShown = !!outfits?.casualShown;
  useEffect(() => {
    if (!v3) return;
    return runClothSeam({
      casual: () => casualRef.current,
      formal: () => formalRef.current,
      line: () => lineRef.current,
      ends: () => ({ top: seam.get(), bottom: seam.get() }),
      onScreen: () => window.scrollY < (ownRef.current?.offsetHeight ?? 0),
      wake: [],
    });
  }, [v3, casualShown]);

  // Hand over from the first still to the split's formal: once the still has
  // finished sharpening and the formal's own pictures (outfit and mustache)
  // are painted, the formal shows over it, and the still goes a beat later.
  const formalId = outfits?.formal;
  const formalMustache = outfits?.mustacheFormal;
  useEffect(() => {
    if (!v3 || !formalId || !formalMustache || firstGone) return;
    let live = true;
    let timer = 0;
    const later = (fn: () => void, ms: number) => {
      timer = window.setTimeout(() => {
        if (live) fn();
      }, ms);
    };
    const wrapper = liveRef.current;
    const still = wrapper?.querySelector<HTMLElement>('.character--first');
    const sharp = still?.querySelector<HTMLElement>('.ch-first__sharp');
    const poll = () => {
      // Desktop: nothing of this shows, so nothing waits on it.
      if (!wrapper || !still || !sharp || !wrapper.getClientRects().length) {
        setSettled(true);
        setFirstGone(true);
        return;
      }
      // No inline script ran (client-side navigation, or the layout changed).
      if (!still.querySelector('[data-first="art"][src]')) fillFirstStill(still, formalId, formalMustache);
      const imgs = [
        ...(formalRef.current?.querySelectorAll<HTMLImageElement>('.ch-frame__img, .ch-art__mustache') ?? []),
      ];
      const shown =
        getComputedStyle(sharp).opacity === '1' && getComputedStyle(wrapper).opacity === '1';
      if (!shown || !imgs.length || !imgs.every((i) => i.complete && i.naturalWidth > 0)) {
        later(poll, 80);
        return;
      }
      void Promise.all(imgs.map((i) => i.decode().catch(() => {}))).then(() => {
        if (!live) return;
        setSettled(true);
        later(() => setFirstGone(true), 200);
      });
    };
    later(poll, 0);
    return () => {
      live = false;
      window.clearTimeout(timer);
    };
  }, [v3, formalId, formalMustache, firstGone]);

  useEffect(() => {
    if (!isLoading) reportHomeReady();
  }, [isLoading, reportHomeReady]);

  return (
    <section
      className="home-hero"
      ref={(el) => {
        ownRef.current = el;
        if (sectionRef) sectionRef.current = el;
      }}
    >
      <div className="hero-background" />

      {/* The two nav ribbons that unfurl over this hero are mounted by
          SiteNav in the root layout — they are pinned on every route and find
          this section by class to know how far they have to travel. */}

      <div className="hero-grid">
        <HeroContent roles={roles} socialLinks={socialLinks} />
        <div className="hero-right">
          {v3 ? (
            <div className="character-wrapper ch-live" ref={liveRef} aria-hidden="true" suppressHydrationWarning>
              <FirstStill hidden={firstGone} />
              {outfits && (
                <>
                  <div className="character character--formal" ref={formalRef} style={settled ? undefined : { opacity: 0 }}>
                    <OutfitArt id={outfits.formal} mustache={outfits.mustacheFormal} hiRes={quality.hiDpi} blink={blink} priority lazy />
                  </div>
                  {outfits.casualShown && (
                    <div className="character character--casual" ref={casualRef} style={{ clipPath: 'inset(0 100% 0 0)' }}>
                      <OutfitArt id={outfits.casual} mustache={outfits.mustacheCasual} hiRes={quality.hiDpi} blink={blink} lazy />
                    </div>
                  )}
                  <svg className="ch-seam-line" preserveAspectRatio="none" aria-hidden="true">
                    <path ref={lineRef} />
                  </svg>
                  <SeamHandle enabled={outfits.phase === 'split' || outfits.phase === 'dragging'} />
                </>
              )}
            </div>
          ) : (
            <div className="character-wrapper ch-live" ref={liveRef} aria-hidden="true">
              <div className={wholeLook ? 'character' : 'character character--formal character--half'}>
                {formalStill ? <StillCharacterArt files={formalStill} hiRes={quality.hiDpi} blink={blink} priority lazy /> : primaryLook && <CharacterArt look={primaryLook} stacked={!look} hiRes={quality.hiDpi} blink={blink} priority lazy fallbackSrc={look ? null : optimizedSrc(fallback[fallbackSide] ?? '', 1080)} />}
              </div>
              {!wholeLook && split && (
                <div className="character character--casual character--half">
                  <CharacterArt look={split.casual} stacked hiRes={quality.hiDpi} blink={blink} priority lazy fallbackSrc={optimizedSrc(fallback.casual ?? '', 1080)} />
                </div>
              )}
            </div>
          )}
          {HERO_WARDROBE && !v3 && <Wardrobe />}
        </div>
      </div>
    </section>
  );
}

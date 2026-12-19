/** @format */

'use client';

import { RefObject, useEffect, useRef, useState } from 'react';
import { useHeroData } from '../../hooks/useHeroData';
import { useIntroDone, useReportHomeReady } from '@/src/components/ui/loading/GlobalLoadingProvider';
import { HeroContent } from './HeroContent';
import { optimizedSrc } from '@/src/lib/optimizedImage';
import { CharacterArt, OutfitArt, SeamHandle, StillCharacterArt } from '@/src/features/character/CharacterArt';
import { FirstStill } from '@/src/features/character/FirstStill';
import { rotateOutfit, useCharacterState } from '@/src/features/character/store';
import { seam, useOutfitDirector, useSplitState } from '@/src/features/character/outfitSplit';
import { runClothSeam } from '@/src/features/character/clothSeam';
import { useBlinkClock } from '@/src/features/character/blink';
import { Wardrobe } from '@/src/features/character/Wardrobe';
import { useLiveCharacter } from '@/src/features/character/live';
import { HERO_FORMAL_STILL, HERO_WARDROBE } from '@/src/config/character';
import { HERO_OUTFITS_V3 } from '@/src/config/outfits';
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
  useOutfitDirector(v3, introDone);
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

  // The first-paint still (FirstStill, server HTML) is hidden once the split's
  // formal has decoded and drawn over it (it stays in the DOM, so the CSS
  // that keeps the formal's reveal off while it shows never flips back).
  const [firstGone, setFirstGone] = useState(false);
  const formalId = outfits?.formal;
  useEffect(() => {
    if (!v3 || !formalId || firstGone) return;
    let live = true;
    let timer = 0;
    const done = () => {
      if (live) timer = window.setTimeout(() => setFirstGone(true), 400);
    };
    const img = formalRef.current?.querySelector<HTMLImageElement>('.ch-frame__img');
    if (img) img.decode().then(done, done);
    else done();
    return () => {
      live = false;
      window.clearTimeout(timer);
    };
  }, [v3, formalId, firstGone]);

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
            <div className="character-wrapper ch-live" ref={liveRef} aria-hidden="true">
              <FirstStill hidden={firstGone} />
              {outfits && (
                <>
                  <div className="character character--formal" ref={formalRef}>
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
              <div className={wholeLook ? 'character' : 'character character--formal'}>
                {formalStill ? <StillCharacterArt files={formalStill} hiRes={quality.hiDpi} blink={blink} priority lazy /> : primaryLook && <CharacterArt look={primaryLook} stacked={!look} hiRes={quality.hiDpi} blink={blink} priority lazy fallbackSrc={look ? null : optimizedSrc(fallback[fallbackSide] ?? '', 1080)} />}
              </div>
              {!wholeLook && split && (
                <div className="character character--casual">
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

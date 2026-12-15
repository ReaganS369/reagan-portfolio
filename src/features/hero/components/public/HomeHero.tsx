/** @format */

'use client';

import { RefObject, useEffect, useRef } from 'react';
import { useHeroData } from '../../hooks/useHeroData';
import { useReportHomeReady } from '@/src/components/ui/loading/GlobalLoadingProvider';
import { HeroContent } from './HeroContent';
import { optimizedSrc } from '@/src/lib/optimizedImage';
import { CharacterArt } from '@/src/features/character/CharacterArt';
import { rotateOutfit, useCharacterState } from '@/src/features/character/store';
import { useBlinkClock } from '@/src/features/character/blink';
import { Wardrobe } from '@/src/features/character/Wardrobe';
import { useLiveCharacter } from '@/src/features/character/live';
import { HERO_WARDROBE } from '@/src/config/character';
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
  useEffect(() => rotateOutfit(), []);
  const wholeLook = look ?? defaultOutfit?.look;
  const primaryLook = wholeLook ?? split?.formal;
  const fallbackSide = defaultOutfit?.side ?? 'formal';
  const blink = config.blink && quality.known && quality.tier !== 'lite';
  // One clock for every copy of the character (this one and the fixed
  // desktop avatar); it runs only while the hero is on screen.
  const ownRef = useRef<HTMLElement | null>(null);
  useBlinkClock(blink, ownRef);
  // Phones and portrait tablets: he follows the finger (or the phone's tilt),
  // breathes, and starts when tapped. Desktop runs the same on ScrollAvatar.
  const liveRef = useRef<HTMLDivElement | null>(null);
  useLiveCharacter(liveRef, ownRef);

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
          <div className="character-wrapper ch-live" ref={liveRef} aria-hidden="true">
            <div className={wholeLook ? 'character' : 'character character--formal'}>
              {primaryLook && <CharacterArt look={primaryLook} stacked={!look} hiRes={quality.hiDpi} blink={blink} priority lazy fallbackSrc={look ? null : optimizedSrc(fallback[fallbackSide] ?? '', 1080)} />}
            </div>
            {!wholeLook && split && (
              <div className="character character--casual">
                <CharacterArt look={split.casual} stacked hiRes={quality.hiDpi} blink={blink} priority lazy fallbackSrc={optimizedSrc(fallback.casual ?? '', 1080)} />
              </div>
            )}
          </div>
          {HERO_WARDROBE && <Wardrobe />}
        </div>
      </div>
    </section>
  );
}

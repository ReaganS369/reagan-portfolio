/** @format */

'use client';

import { RefObject, useEffect, useRef } from 'react';
import { useHeroData } from '../../hooks/useHeroData';
import { useReportHomeReady } from '@/src/components/ui/loading/GlobalLoadingProvider';
import { HeroContent } from './HeroContent';
import { presetLook } from '@/src/config/character';
import { optimizedSrc } from '@/src/lib/optimizedImage';
import { CharacterArt } from '@/src/features/character/CharacterArt';
import { useCharacterState } from '@/src/features/character/store';
import { useBlinkClock } from '@/src/features/character/blink';
import { Wardrobe } from '@/src/features/character/Wardrobe';
import { useMediaQuality } from '@/src/lib/media/quality';
import '../../styles/base.css';
import '../../styles/avatar.css';

interface HomeHeroProps {
  sectionRef?: RefObject<HTMLElement | null>;
}

export default function HomeHero({ sectionRef }: HomeHeroProps) {
  const { roles, socialLinks, isLoading } = useHeroData();
  const reportHomeReady = useReportHomeReady();
  const { look, config, fallback } = useCharacterState();
  const quality = useMediaQuality();
  const casualLook = look ?? presetLook(config.split.casual)!;
  const formalLook = look ?? presetLook(config.split.formal)!;
  const blink = config.blink && quality.known && quality.tier !== 'lite';
  // One clock for every copy of the character (this one and the fixed
  // desktop avatar); it runs only while the hero is on screen.
  const ownRef = useRef<HTMLElement | null>(null);
  useBlinkClock(blink, ownRef);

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
          {/* Tablet / phone avatar (≤900px). Above that the fixed
              ScrollAvatar takes over. Same casual|formal split as desktop. */}
          <div className="character-wrapper" aria-hidden="true">
            <div className="character character--formal">
              <CharacterArt look={formalLook} hiRes={quality.hiDpi} blink={blink} priority fallbackSrc={look ? null : optimizedSrc(fallback.formal ?? '', 1080)} />
            </div>
            <div className={`character${look ? '' : ' character--casual'}`}>
              <CharacterArt look={casualLook} hiRes={quality.hiDpi} blink={blink} priority fallbackSrc={look ? null : optimizedSrc(fallback.casual ?? '', 1080)} />
            </div>
          </div>
          <Wardrobe />
        </div>
      </div>
    </section>
  );
}

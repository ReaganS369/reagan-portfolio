/** @format */

'use client';

import { RefObject, useEffect, useRef } from 'react';
import { useHeroData } from '../../hooks/useHeroData';
import { useReportHomeReady } from '@/src/components/ui/loading/GlobalLoadingProvider';
import { HeroContent } from './HeroContent';
import { PHONE_PRESET, presetLook } from '@/src/config/character';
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
  const phoneLook = look ?? presetLook(PHONE_PRESET) ?? formalLook;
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
          {/* Tablet (601–900px): the same casual|formal split as desktop.
              Phone (≤600px): one whole character (PHONE_PRESET). Above 900px
              the fixed ScrollAvatar takes over. Every copy is lazy, so the
              ones hidden at the current width are never downloaded. */}
          <div className="character-wrapper" aria-hidden="true">
            <div className="character character--formal">
              <CharacterArt look={formalLook} hiRes={quality.hiDpi} blink={blink} priority lazy fallbackSrc={look ? null : optimizedSrc(fallback.formal ?? '', 1080)} />
            </div>
            <div className={`character character--second${look ? '' : ' character--casual'}`}>
              <CharacterArt look={casualLook} hiRes={quality.hiDpi} blink={blink} priority lazy fallbackSrc={look ? null : optimizedSrc(fallback.casual ?? '', 1080)} />
            </div>
            <div className="character character--phone">
              <CharacterArt look={phoneLook} hiRes={quality.hiDpi} blink={blink} priority lazy fallbackSrc={look ? null : optimizedSrc(fallback.formal ?? '', 1080)} />
            </div>
          </div>
          <Wardrobe />
        </div>
      </div>
    </section>
  );
}

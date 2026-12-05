/** @format */

'use client';

import { RefObject, useEffect } from 'react';
import Image from 'next/image';
import { useHeroData } from '../../hooks/useHeroData';
import { useReportHomeReady } from '@/src/components/ui/loading/GlobalLoadingProvider';
import { HeroContent } from './HeroContent';
import '../../styles/base.css';
import '../../styles/avatar.css';

interface HomeHeroProps {
  sectionRef?: RefObject<HTMLElement | null>;
}

export default function HomeHero({ sectionRef }: HomeHeroProps) {
  const { profile, roles, socialLinks, isLoading } = useHeroData();
  const reportHomeReady = useReportHomeReady();

  useEffect(() => {
    if (!isLoading) reportHomeReady();
  }, [isLoading, reportHomeReady]);

  return (
    <section className="home-hero" ref={sectionRef}>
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
            {/* Through the image optimiser: the source PNGs are 0.5–1.2 MB */}
            {profile?.formal_avatar && (
              <Image
                src={profile.formal_avatar}
                className="character character--formal"
                alt=""
                fill
                sizes="(max-width: 900px) 80vw, 60vw"
                fetchPriority="high"
                draggable={false}
              />
            )}
            {profile?.casual_avatar && (
              <Image
                src={profile.casual_avatar}
                className={`character${profile?.formal_avatar ? ' character--casual' : ''}`}
                alt=""
                fill
                sizes="(max-width: 900px) 80vw, 60vw"
                fetchPriority="high"
                draggable={false}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/** @format */

'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { getProfile } from '@/src/features/profile/api/profile';
import HomeHero from '@/src/features/hero/components/public/HomeHero';
import { useMagneticSnap } from '@/src/features/hero/hooks/useMagneticSnap';
import {
  ScrollAvatar,
  type AvatarProfile,
} from '@/src/components/home/ScrollAvatar';
import { FeaturedWork } from '@/src/features/featured-work/components/public/FeaturedWork';
import { AboutJourney } from '@/src/features/about/components/public/AboutJourney';
import { BrainSkills } from '@/src/features/brain-skills/components/public/BrainSkills';
import { Testimonials } from '@/src/features/testimonials/components/public/Testimonials';
import { ContactCTA } from '@/src/features/contact/components/public/ContactCTA';
import { HomeFooter } from '@/src/components/home/HomeFooter';
import { HomeCharacter } from '@/src/components/home/HomeCharacter';
import { useSectionSnap } from '@/src/components/home/useSectionSnap';

const SNAP_SECTIONS = ['.brain-section', '.testimonials-section'];

export default function Home() {
  const heroRef = useRef<HTMLElement | null>(null);
  const [avatarProfile, setAvatarProfile] = useState<AvatarProfile | null>(
    null,
  );
  // While a cinematic hero video plays, the static scroll-avatar yields.
  const [videoStageActive, setVideoStageActive] = useState(false);

  // Always start at the hero: stop the browser from restoring the previous
  // scroll position on reload — the scroll-driven avatar/section choreography
  // is designed to begin from the top.
  useLayoutEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);
    return () => {
      if ('scrollRestoration' in window.history) {
        window.history.scrollRestoration = 'auto';
      }
    };
  }, []);

  // Magnetic scroll: glide from Hero to the next section once the hero title
  // has left the viewport and the user's downward scroll comes to rest.
  useMagneticSnap(heroRef);
  // Full-screen sections settle into place instead of resting half-way.
  useSectionSnap(SNAP_SECTIONS);

  useEffect(() => {
    getProfile()
      .then((data) => {
        if (data) setAvatarProfile(data as AvatarProfile);
      })
      .catch(console.error);
  }, []);

  return (
    <>
      {/* Fixed avatar: 50/50 split in hero → formal-only down to How I Think */}
      <ScrollAvatar
        heroRef={heroRef}
        profile={avatarProfile}
        suppressed={videoStageActive}
      />
      {/* From How I Think to the footer the paper-cut character takes over */}
      <HomeCharacter />

      <HomeHero sectionRef={heroRef} onVideoActiveChange={setVideoStageActive} />
      <FeaturedWork formalAvatar={avatarProfile?.formal_avatar} />
      <AboutJourney />
      <BrainSkills />
      <Testimonials />
      <ContactCTA />
      <HomeFooter />
    </>
  );
}

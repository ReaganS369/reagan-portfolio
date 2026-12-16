/** @format */

'use client';

import { useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import VariableProximity from '@/src/components/effects/VariableProximity';
import type { HeroRole } from '../../types';
import type { SocialLink } from '@/src/features/social-links/api/social-links';
import { HeroButtons } from './HeroButtons';
import { HeroSocials } from './HeroSocials';
import { HeroMorphRoles } from './HeroMorphRoles';
import { HeroRoleLinks } from './HeroRoleLinks';
import { useIntroDone } from '@/src/components/ui/loading/GlobalLoadingProvider';

interface HeroContentProps {
  roles: HeroRole[];
  socialLinks: SocialLink[];
}

const HERO_TITLE_ENTRANCE = {
  letterDuration: 0.5,
  staggerDelay: 0.08,
  wordGap: 0.2,
} as const;

// Reduced motion: zero duration and delay, final state at once.
const HERO_TITLE_ENTRANCE_REDUCED = {
  letterDuration: 0,
  staggerDelay: 0,
  wordGap: 0,
} as const;

export function HeroContent({ roles, socialLinks }: HeroContentProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  // Reduced motion: same markup, zero duration and delay, so the name lands in
  // its final state at once.
  const entrance = useReducedMotion() ? HERO_TITLE_ENTRANCE_REDUCED : HERO_TITLE_ENTRANCE;
  // The rotating roles wait until the loading screen and intro clip are gone.
  const introDone = useIntroDone();

  return (
    <div className="hero-left">
      <h1 ref={containerRef} className="hero-name">
        <VariableProximity
          label="REAGAN"
          className="hero-first-name"
          containerRef={containerRef}
          entrance={entrance}
          style={{
            display: 'block',
            lineHeight: 0.9375,
            letterSpacing: 0,
          }}
        />
        {/* A real space between the two block lines, so the h1's text is
            "REAGAN SAGOLSEM", not one word, in raw HTML (docs/SEO_RULES.md §6). */}
        {' '}
        <VariableProximity
          label="SAGOLSEM"
          className="hero-last-name"
          containerRef={containerRef}
          entrance={entrance}
          style={{
            display: 'block',
            lineHeight: 0.9375,
            letterSpacing: 0,
            marginTop: 0,
          }}
        />
      </h1>

      <HeroMorphRoles roles={roles} active={introDone} />

      <p className="hero-description">
        Games, real-time 3D, apps and the pipelines that ship them.
      </p>

      <HeroRoleLinks />
      <HeroButtons />
      <HeroSocials socialLinks={socialLinks} />
    </div>
  );
}

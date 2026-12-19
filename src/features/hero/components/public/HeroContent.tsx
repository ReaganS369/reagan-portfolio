/** @format */

'use client';

import { useRef } from 'react';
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

export function HeroContent({ roles, socialLinks }: HeroContentProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  // The rotating roles wait until the loading screen and intro clip are gone.
  const introDone = useIntroDone();

  // The entrance (name, role line, tagline, role chips, the two buttons) is
  // CSS (base.css `hero-enter`), so it never waits on the scripts: it plays
  // from the first paint when there is no intro (html[data-intro=skip]), and
  // when the intro ends (data-enter, set here).
  return (
    <div className="hero-left" data-enter={introDone ? '' : undefined}>
      <h1 ref={containerRef} className="hero-name">
        <VariableProximity
          label="REAGAN"
          className="hero-first-name"
          containerRef={containerRef}
          entrance={null}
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
          entrance={null}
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

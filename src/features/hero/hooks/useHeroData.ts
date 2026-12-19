/** @format */

'use client';

import { useState, useEffect } from 'react';
import { getProfile } from '@/src/features/profile/api/profile';
import { getHeroRoles } from '../api/heroRoles';
import {
  getSocialLinks,
  type SocialLink,
} from '@/src/features/social-links/api/social-links';
import type { HeroRole, UserProfile } from '../types';

/**
 * The first hero role (Supabase `hero_roles`, display_order 1, Dec 2026), in
 * the server HTML so the role line is never empty while the roles load (slow
 * phones waited ~10 s on a bare line). The live list replaces it when it
 * arrives (the same id, so nothing changes on screen) and the rotation
 * starts. Update it if the first role changes in the admin.
 */
export const DEFAULT_HERO_ROLES: HeroRole[] = [
  {
    id: '84979a02-5cd3-44ef-b2c8-9b1bc0a6cd61',
    title: 'Game Designer',
    icon_url: 'icons/portfolio-roles/1b0e1e0b-14bf-491c-ac9f-2de046eec8d8.svg',
    display_order: 1,
    is_active: true,
  },
];

interface HeroData {
  profile: UserProfile | null;
  roles: HeroRole[];
  socialLinks: SocialLink[];
  isLoading: boolean;
}

export function useHeroData(): HeroData {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [roles, setRoles] = useState<HeroRole[]>(DEFAULT_HERO_ROLES);
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        const data = await getProfile();
        if (active) setProfile(data);
      } catch (err) {
        console.error(err);
      }
    }

    async function loadRoles() {
      try {
        const data = await getHeroRoles();
        // an empty or failed answer keeps the default role
        if (active && data?.length) setRoles(data);
      } catch (err) {
        console.error(err);
      }
    }

    async function loadSocialLinks() {
      try {
        const data = await getSocialLinks();
        if (active) setSocialLinks(data ?? []);
      } catch (err) {
        console.error(err);
      }
    }

    Promise.allSettled([loadProfile(), loadRoles(), loadSocialLinks()]).then(
      () => {
        if (active) setIsLoading(false);
      },
    );

    return () => {
      active = false;
    };
  }, []);

  return { profile, roles, socialLinks, isLoading };
}

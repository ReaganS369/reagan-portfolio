/** @format */

'use client';

import type { ComponentType } from 'react';
import type { ProjectItem } from '../../data/projectsData';
import { ScreenSetHero } from '../screens/DeviceShowcase';
import { getScreenSet } from '../../data/screens';

/**
 * Hero media slot for web/app builds.
 *
 * By default AppHero draws its own frames (live site in a browser frame,
 * real screens in phones). A build listed here gets this component in the
 * product spot instead — e.g. a DeviceMockup with captured screens — while
 * the stacked layout around it (title, summary, tags, links, "Built with",
 * the caption / "Try it here" bar) stays the same.
 *
 * The component fills the hero's stage area: give it width 100% and let it
 * set its own height (keep it inside ~100svh − 400px on desktop so the
 * title and product share the first view).
 */
const SCREEN_SET_HEROES = ['aeimate', 'richingness', 'sanaease'];

export const APP_HERO_MEDIA: Partial<Record<string, ComponentType<{ project: ProjectItem }>>> = Object.fromEntries(
  // Device mockups from the build's screen set (data/screens), only once it
  // holds real captures; until then AppHero shows the live site / real shots.
  SCREEN_SET_HEROES.filter((slug) => getScreenSet(slug)).map((slug) => [slug, ScreenSetHero]),
);

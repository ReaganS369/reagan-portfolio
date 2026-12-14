/** @format */

/* =========================================================
   Screen sets — product screens for the device mockups.

   Each set is a manifest (JSON). A screen with no `src` is a placeholder:
   the mockup draws a labelled empty screen at the same size, so the layout
   is final before any screenshot exists. The capture script
   (scripts/capture-screens/<slug>.mjs --publish) fills in `src` and
   overwrites the images; nothing else changes. To add a build: write its
   manifest (or capture script) and register it below.
========================================================= */

import aeimate from './aeimate.json';
import richingness from './richingness.json';
import sanaease from './sanaease.json';

export type ScreenDevice = 'phone' | 'desktop';

export interface ScreenShot {
  /** Stable screen id, e.g. "dashboard". One per device. */
  name: string;
  device: ScreenDevice;
  /** The screenshot under /public. Absent = placeholder. */
  src?: string;
  /** Pixel size of the screenshot (or of the slot, for a placeholder). */
  width: number;
  height: number;
  /** The screen's own top-edge colour (sampled at capture). */
  bg?: string;
  tone?: 'dark' | 'light';
  /** "Title — description". The title doubles as the placeholder label. */
  caption: string;
  alt: string;
  /** The pair the build's hero opens on. */
  hero?: boolean;
  /** "capture", "fallback:<file>" or "placeholder". */
  source?: string;
}

export interface ScreenSet {
  slug: string;
  product: string;
  /** Shown in the browser frame's address bar. */
  host?: string;
  /** Which frame leads the hero. Mobile-first products lead with the phone. */
  lead?: ScreenDevice;
  /** The product's real logo, shown on placeholder screens. */
  logo?: { src: string; width: number; height: number };
  /** ISO date of the last capture; absent while every screen is a placeholder. */
  captured?: string;
  screens: ScreenShot[];
}

const SETS: Record<string, ScreenSet> = {
  aeimate: aeimate as ScreenSet,
  richingness: richingness as ScreenSet,
  sanaease: sanaease as ScreenSet,
};

export function getScreenSet(slug: string): ScreenSet | undefined {
  const set = SETS[slug];
  // A set that is still all placeholders is not shown: empty "screenshot to
  // come" frames read as unfinished work. The page falls back to the build's
  // real screenshots / live capture until the capture script fills `src`.
  return set && set.screens.some((s) => s.src) ? set : undefined;
}

/** "Home — balances…" → ["Home", "Balances…"] */
export function splitCaption(caption: string): [string, string] {
  const i = caption.indexOf(' — ');
  if (i <= 0) return [caption, ''];
  const rest = caption.slice(i + 3);
  return [caption.slice(0, i), rest.charAt(0).toUpperCase() + rest.slice(1)];
}

/** The hero pair: the screen marked `hero` (else the first), per device. */
export function getHeroScreens(set: ScreenSet) {
  const lead = set.screens.find((s) => s.hero)?.name ?? set.screens[0]?.name;
  const of = (d: ScreenDevice) => set.screens.find((s) => s.name === lead && s.device === d);
  return { desktop: of('desktop'), phone: of('phone') };
}

/** Everything but the hero screen, for one device, in manifest order. */
export function getGalleryScreens(set: ScreenSet, device: ScreenDevice) {
  const lead = set.screens.find((s) => s.hero)?.name;
  return set.screens.filter((s) => s.device === device && s.name !== lead);
}

/** True while no screen in the set has a real screenshot yet. */
export function isAllPlaceholders(set: ScreenSet) {
  return set.screens.every((s) => !s.src);
}

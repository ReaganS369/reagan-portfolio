/** @format */

/**
 * The long-form part of a game page: core loop, characters, levels, what
 * changed, and the design document, as typed blocks drawn in order by
 * GameDeepDive (components/project/GameDeepDive.tsx). Facts come from each
 * game's own design documents; plans are always marked as plans.
 */

type BlockBase = {
  /** Anchor id, e.g. "pj-loop" (listed in the "On this page" row). */
  id: string;
  title: string;
  kicker: string;
  /** One or two sentences under the heading. */
  lede?: string;
};

export type GameCard = {
  title: string;
  body: string;
  /** A short state or fact above the title, e.g. "In the prototype". */
  tag?: string;
  image?: { src: string; alt: string };
};

export type GddSection = {
  title: string;
  body?: string;
  bullets?: string[];
  table?: { head: string[]; rows: string[][] };
};

export type GameBlock =
  | (BlockBase & { kind: 'steps'; items: { title: string; body: string }[] })
  | (BlockBase & {
      kind: 'cards';
      columns?: 2 | 3 | 4;
      /** Frame shape of the card pictures. */
      ratio?: '16/9' | '2/1' | '9/16' | '3/1';
      items: GameCard[];
    })
  | (BlockBase & { kind: 'changes'; labels: [string, string]; items: { topic: string; from: string; to: string }[] })
  | (BlockBase & { kind: 'gallery'; frame?: 'none' | 'phone'; items: { src: string; alt: string; label: string; w: number; h: number }[] })
  | (BlockBase & { kind: 'gdd'; sections: GddSection[] })
  | (BlockBase & { kind: 'next'; items: { title: string; body: string; state: 'built' | 'testing' | 'planned' }[] });

/** A trailer hosted with the site (public/media/videos/games). Plays only on a click. */
export type ProjectTrailer = {
  src: string;
  poster: string;
  aspect: '16/9' | '9/16';
  /** Human-readable, e.g. "56 s". */
  length: string;
  /** ISO 8601, for the page's JSON-LD, e.g. "PT56S". */
  duration: string;
  /** ISO date it was published here. */
  uploadDate: string;
  /** What is real footage and what is not, sound, language. */
  note?: string;
};

/** A playable web demo (public/play/<slug>), loaded only after Play is pressed. */
export type ProjectDemo = {
  src: string;
  /** Download size, measured from the build. */
  size: string;
  poster: string;
  posterAlt: string;
  /** What the demo contains, in one line. */
  body: string;
  keys: { key: string; does: string }[];
  /** Shown to touch visitors. */
  phoneNote?: string;
};

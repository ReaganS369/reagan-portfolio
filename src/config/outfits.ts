/** @format */

/**
 * v3 outfits (Gemini P1-v2) for the hero split. The admin (nngtw-admin
 * /portfolio/avatar-gallery) shows the same files read-only.
 *
 * Every outfit has an eyes-open and an eyes-closed set of 1x / 2x / LQIP WebPs
 * in public/v2-assets/character/outfits-v3/, all cropped to one shared box
 * (656 x 2422 at 2x), so any two stack pixel for pixel. The eyes-closed sets
 * are the formal's closed eyelids feathered over each outfit.
 */

/** true: the hero split uses these outfits (casual left | formal right, slide-in,
    pull-to-swap). false: the old kit split (HERO_FORMAL_STILL + kit casual). */
export const HERO_OUTFITS_V3 = true;

export type OutfitTab = 'formal' | 'casual';
export type EyeState = 'open' | 'closed';

export interface Outfit {
  id: string;
  label: string;
  tab: OutfitTab;
}

export const OUTFITS: readonly Outfit[] = [
  { id: 'formal', label: 'Final formal', tab: 'formal' },
  { id: 'f1-camel-suit', label: 'F1 · Camel suit', tab: 'formal' },
  { id: 'f2-trench', label: 'F2 · Trench', tab: 'formal' },
  { id: 'f3-military', label: 'F3 · Military', tab: 'formal' },
  { id: 'c0-hawaiian', label: 'C0 · Hawaiian', tab: 'casual' },
  { id: 'c1-denim', label: 'C1 · Denim', tab: 'casual' },
  { id: 'c2-fur-coat', label: 'C2 · Fur coat', tab: 'casual' },
  { id: 'c3-cow', label: 'C3 · Cow print', tab: 'casual' },
];

/** The main final formal: always the first outfit on the first visit (the one with the intro). */
export const MAIN_FORMAL = 'formal';

export const FORMAL_IDS = OUTFITS.filter((o) => o.tab === 'formal').map((o) => o.id);
export const CASUAL_IDS = OUTFITS.filter((o) => o.tab === 'casual').map((o) => o.id);

/** Intrinsic size of the 1x files (2x is double). */
export const OUTFIT_SIZE = { width: 328, height: 1211 } as const;

const DIR = '/v2-assets/character/outfits-v3';
/** Cache version of the outfits-v3 files (production keeps /v2-assets a day
    plus a week): 2 = 2026-12-21 retouch (cheek mole out, shorter patches);
    3 = 2026-12-22 jaw/neck edge clean-up (keying rim and fringe). */
const V = '?v=3';

export function outfitSrc(id: string, eyes: EyeState) {
  const base = `${DIR}/${id}-${eyes}`;
  return { x1: `${base}-1x.webp${V}`, x2: `${base}-2x.webp${V}`, lqip: `${base}-lqip.webp${V}` };
}

type StillSet = { '1x': string; '2x': string; lqip: string };

/** Each outfit as a StillCharacterArt file set (open frame + its blink frame).
    One stable object per id, so effects keyed on it don't re-run. */
export const OUTFIT_FILES: Readonly<Record<string, StillSet & { blink: StillSet }>> = Object.fromEntries(
  OUTFITS.map((o) => {
    const open = outfitSrc(o.id, 'open');
    const closed = outfitSrc(o.id, 'closed');
    return [
      o.id,
      {
        '1x': open.x1,
        '2x': open.x2,
        lqip: open.lqip,
        blink: { '1x': closed.x1, '2x': closed.x2, lqip: closed.lqip },
      },
    ];
  }),
);

/* ---------------------------------------------------------------------------
   Mustache variants. Every variant except `curled` (the outfits' own drawn
   mustache) is a small patch per outfit, laid over the outfit's open and
   blink frames (OutfitArt in src/features/character/CharacterArt.tsx), so one
   patch covers both eye states. Patches only cover the under-nose to chin
   area; the eyes are never touched.

   Files: outfits-v3/mustache/{variant}-{outfit}-{1x,2x}.webp, all cut to the
   same MUSTACHE_BOX of the outfit frame. Built from the Gemini P1-v2 mustache
   sources (Assests/3D/avatar/gemini/P1-v2/mustache/), fitted to the formal.
--------------------------------------------------------------------------- */
export type MustacheId = 'curled' | 'short-trim' | 'stubble' | 'clean-shave';

export interface MustacheVariant {
  id: MustacheId;
  label: string;
  /** false: the outfit's own drawn mustache (no patch). */
  patched: boolean;
}

export const MUSTACHE_VARIANTS: readonly MustacheVariant[] = [
  { id: 'curled', label: 'Curled', patched: false },
  { id: 'short-trim', label: 'Short trim', patched: true },
  { id: 'stubble', label: 'Stubble', patched: true },
  { id: 'clean-shave', label: 'Clean shave', patched: true },
];

export const MUSTACHE_IDS = MUSTACHE_VARIANTS.map((m) => m.id);

/** Mustaches the hero may pick at random on later loads. Stubble is left out
    until it has better art: at hero size it reads the same as short-trim.
    Its files stay; add it back here when the art is redrawn. */
export const HERO_MUSTACHE_POOL: readonly MustacheId[] = ['curled', 'short-trim', 'clean-shave'];

/** The patch's box on the 656 x 2422 (2x) outfit frame, in px. character.css
    (`.ch-art__mustache`) places it from these numbers. Since 2026-12-21 it
    covers only under the nose to just below the lower lip (the mustache and
    both lips; its top and bottom 6-7 px fade out), so the chin and goatee
    always come from the outfit picture (with clean-shave the goatee stays). */
export const MUSTACHE_BOX = { left: 174, top: 406, width: 274, height: 52 } as const;

export function mustacheSrc(variant: MustacheId, outfit: string): { '1x': string; '2x': string } | null {
  if (!MUSTACHE_VARIANTS.find((m) => m.id === variant)?.patched) return null;
  const base = `${DIR}/mustache/${variant}-${outfit}`;
  return { '1x': `${base}-1x.webp${V}`, '2x': `${base}-2x.webp${V}` };
}

/** The hero's mustache on the first visit (the one with the intro). */
export const HERO_MUSTACHE: MustacheId = 'curled';
/** true: every later load picks a random mustache from HERO_MUSTACHE_POOL,
    a different one on each half of the split. false: always HERO_MUSTACHE. */
export const HERO_MUSTACHE_RANDOM = true;

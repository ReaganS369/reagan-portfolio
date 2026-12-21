/** @format */

/**
 * The hero character — single source of truth.
 *
 * Art: the Round 5 modular kit, public/v2-assets/character/kit/index.json
 * (one registered neutral base + exclusive layer groups, 535 × 1809 at 1×,
 * 1070 × 3618 at 2×, origin 0,0 — the same canvas and registration as the old
 * Supabase avatar PNGs, so every position the site computes still lines up).
 *
 * - Default hero: a split — casual half = preset `casual-signature-v2`,
 *   formal half = preset `formal-suit-tie-v2` (ChatGPT Round 7: `base-v2`
 *   without the collar smudge, `mustache-medium-v3`, and split-fitted tops
 *   whose collar and tie sit clear of the seam at 46.7%; the two heads are
 *   pixel-identical so the seam is invisible above the shoulders).
 * - The wardrobe picker (src/features/character) offers outfits, facial hair
 *   and eyewear (round sunglasses = "Cool mode").
 * - Hidden on purpose: the Round 5 `smart-casual` preset and its tucked Oxford
 *   (`top-dress-shirt`) — that tuck shows a visible seam at the waistband.
 *   ChatGPT's refit (`top-dress-shirt-v2`, belted, and preset
 *   `smart-casual-v2`) replaces them in the picker.
 * - Split-only tops (`top-hawaiian-hero-v2`, `top-suit-tie-hero-v2`) read
 *   off-centre on a whole character, so the picker maps them back to the
 *   regular tops (`pickerLook`) and never offers them.
 * - Superseded and hidden: `mustache-medium` (R5) and `mustache-medium-v2`
 *   (ragged tip) -> `mustache-medium-v3`; `top-turtleneck-blazer` ->
 *   `top-turtleneck-blazer-collar-v2`. Layered looks stack on `base-v2`.
 *
 * Admin override: if the Supabase `profile` row has a `character_config`
 * JSON column, `resolveCharacterConfig` merges it over these defaults. Shape:
 *
 *   {
 *     "split": { "casual": "<preset id>", "formal": "<preset id>" },
 *     "wardrobe": true,          // show the "Change outfit" control
 *     "blink": true              // idle blink on the hero
 *   }
 *
 * Unknown or hidden preset ids are ignored (the default stays).
 */
import kit from '@/public/v2-assets/character/kit/index.json';

export const KIT_DIR = '/v2-assets/character/kit/';
export const KIT_VERSION = (kit as { version?: number }).version ?? 1;

/** Canvas at 1× (the 2× files are exactly double). */
export const CHAR_W = 535;
export const CHAR_H = 1809;
export const CHAR_RATIO = CHAR_H / CHAR_W;

/** The closed-eye content sits in this rectangle, from the canvas top-left
    (BLINK.md / KIT.md). The kit ships it as a full-canvas transparent layer,
    so it stacks without offsets; the rect is kept for QA crops. */
export const BLINK_RECT = {
  x1: { x: 186, y: 239, w: 159, h: 55 },
  x2: { x: 372, y: 478, w: 318, h: 110 },
} as const;

export const BLINK_TIMING = {
  /** random gap between blinks, ms */
  minGap: 3500,
  maxGap: 7000,
  /** chance that a blink is followed by a quick second one */
  doubleChance: 0.18,
  doubleGap: 140,
  fadeIn: 28,
  hold: 60,
  fadeOut: 30,
} as const;

type KitFiles = { png: string; '1x': string; '2x': string; lqip?: string };
interface KitLayer {
  id: string;
  files: KitFiles;
  group: string;
  zIndex: number;
  label: string;
}
interface KitPreset {
  id: string;
  label: string;
  files: KitFiles;
  layers: string[];
}

const LAYERS = (kit as { layers: KitLayer[] }).layers;
const PRESETS = (kit as { presets: KitPreset[] }).presets;
const LAYER_BY_ID = new Map(LAYERS.map((l) => [l.id, l]));

export const HIDDEN_PRESETS = ['smart-casual'] as const;
export const HIDDEN_LAYERS = [
  'top-dress-shirt',
  'top-turtleneck-blazer',
  'top-hawaiian-hero-v2',
  'top-suit-tie-hero-v2',
  // Round 8 split-only tops (the picker maps them back via HERO_TOPS)
  'top-hawaiian-hero-v3',
  'top-hawaiian-hero-v4',
  'top-suit-tie-hero-v3',
  'top-suit-tie-hero-v4',
  'top-suit-tie-hero-v5',
  'top-leather-jacket-hero-v2',
  'top-leather-jacket-hero-v3',
  'top-hoodie-hero-v2',
  'top-hoodie-hero-v3',
  'top-studio-tee-hero-v2',
  'top-studio-tee-hero-v3',
  'top-dress-shirt-hero-v2',
  'top-dress-shirt-hero-v3',
  'top-suit-open-hero-v2',
  'top-suit-open-hero-v3',
  'top-turtleneck-blazer-hero-v2',
  'top-turtleneck-blazer-hero-v3',
  'top-blazer-hero-v2',
  'top-blazer-hero-v3',
  'mustache-medium',
  'mustache-medium-v2',
] as const;

/** Split-fitted tops -> the regular top the picker uses for a whole character. */
const HERO_TOPS: Record<string, string> = {
  'top-hawaiian-hero-v2': 'top-hawaiian',
  'top-suit-tie-hero-v2': 'top-suit-tie-v3',
  'top-hawaiian-hero-v3': 'top-hawaiian',
  'top-hawaiian-hero-v4': 'top-hawaiian',
  'top-suit-tie-hero-v3': 'top-suit-tie-v3',
  'top-suit-tie-hero-v4': 'top-suit-tie-v3',
  'top-suit-tie-hero-v5': 'top-suit-tie-v3',
  'top-leather-jacket-hero-v2': 'top-leather-jacket-v3',
  'top-leather-jacket-hero-v3': 'top-leather-jacket-v3',
  'top-hoodie-hero-v2': 'top-hoodie-v3',
  'top-hoodie-hero-v3': 'top-hoodie-v3',
  'top-studio-tee-hero-v2': 'top-studio-tee-v3',
  'top-studio-tee-hero-v3': 'top-studio-tee-v3',
  'top-dress-shirt-hero-v2': 'top-dress-shirt-v2',
  'top-dress-shirt-hero-v3': 'top-dress-shirt-v2',
  'top-suit-open-hero-v2': 'top-suit-open-v3',
  'top-suit-open-hero-v3': 'top-suit-open-v3',
  'top-turtleneck-blazer-hero-v2': 'top-turtleneck-blazer-collar-v3',
  'top-turtleneck-blazer-hero-v3': 'top-turtleneck-blazer-collar-v3',
  'top-blazer-hero-v2': 'top-blazer-v3',
  'top-blazer-hero-v3': 'top-blazer-v3',
};

/** Registered bare torso with the cleaned head and the original pocket pose. */
const BASE_LAYER = kit.groups.base.default;

export type Resolution = '1x' | '2x';

export function kitUrl(file: string): string {
  return `${KIT_DIR}${file}?v=${KIT_VERSION}`;
}

/** The kit's 1x / 2x files are lossless WebP; the site serves the lossy
    copies beside them (same canvas and registration, ~4-5x smaller, made by
    scripts/encode-character-kit-lossy.mjs). The originals stay as masters. */
function kitFile(file: string): string {
  return file.replace(/-(1x|2x)\.webp$/, '-$1-lossy.webp');
}

export function layerUrl(id: string, res: Resolution): string | null {
  const l = LAYER_BY_ID.get(id);
  return l ? kitUrl(kitFile(l.files[res])) : null;
}

export function layerZ(id: string): number {
  return LAYER_BY_ID.get(id)?.zIndex ?? 0;
}

/* ------------------------------------------------------------------ */
/* Looks                                                               */
/* ------------------------------------------------------------------ */

/** One full character: a layer id per group. */
export interface Look {
  top: string;
  bottom: string;
  shoes: string;
  hair: string;
  mustache: string;
  beard: string;
  eyewear: string;
}

export const LOOK_KEYS: (keyof Look)[] = ['top', 'bottom', 'shoes', 'hair', 'mustache', 'beard', 'eyewear'];

function lookFromLayers(ids: string[]): Look {
  const pick = (group: string, fallback: string) =>
    ids.find((id) => LAYER_BY_ID.get(id)?.group === group) ?? fallback;
  return {
    top: pick('top', 'top-hawaiian'),
    bottom: pick('bottom', 'bottom-shorts'),
    shoes: pick('shoes', 'shoes-sandals'),
    hair: pick('hair', 'hair-current'),
    mustache: pick('mustache', 'mustache-medium-v3'),
    beard: pick('beard', 'beard-goatee'),
    eyewear: pick('eyewear', 'eyewear-round-clear'),
  };
}

export function isVisiblePreset(id: string): boolean {
  return PRESETS.some((p) => p.id === id) && !(HIDDEN_PRESETS as readonly string[]).includes(id);
}

export function presetLook(id: string): Look | null {
  const p = PRESETS.find((x) => x.id === id);
  return p ? lookFromLayers(p.layers) : null;
}

export function sameLook(a: Look, b: Look): boolean {
  return LOOK_KEYS.every((k) => a[k] === b[k]);
}

/** The visible preset whose flattened file is exactly this look, if any. */
export function presetFor(look: Look): string | null {
  for (const p of PRESETS) {
    if ((HIDDEN_PRESETS as readonly string[]).includes(p.id)) continue;
    if (sameLook(lookFromLayers(p.layers), look)) return p.id;
  }
  return null;
}

/** Image files for a preset at a resolution (+ its 27 × 90 placeholder). */
export function presetFiles(id: string, res: Resolution): { src: string; lqip: string | null } | null {
  const p = PRESETS.find((x) => x.id === id);
  if (!p) return null;
  return { src: kitUrl(kitFile(p.files[res])), lqip: p.files.lqip ? kitUrl(p.files.lqip) : null };
}

/** Bottom-to-top layer ids for a look (z order from index.json). */
export function layersFor(look: Look): string[] {
  return [BASE_LAYER, look.shoes, look.bottom, look.top, look.hair, look.mustache, look.beard, look.eyewear]
    .filter((id) => LAYER_BY_ID.has(id))
    .sort((a, b) => layerZ(a) - layerZ(b));
}

/** A look the picker can hold: split-only tops swapped for the regular ones. */
export function pickerLook(look: Look): Look {
  const top = HERO_TOPS[look.top];
  return top ? { ...look, top } : look;
}

export function isValidLook(x: unknown): x is Look {
  if (!x || typeof x !== 'object') return false;
  const o = x as Record<string, unknown>;
  return LOOK_KEYS.every((k) => {
    const id = o[k];
    if (typeof id !== 'string') return false;
    const l = LAYER_BY_ID.get(id);
    return !!l && l.group === k && !(HIDDEN_LAYERS as readonly string[]).includes(id);
  });
}

/* ------------------------------------------------------------------ */
/* Picker options                                                      */
/* ------------------------------------------------------------------ */

export interface OutfitOption {
  id: string;
  label: string;
  top: string;
  bottom: string;
  shoes: string;
  /** The preset whose flattened file shows this outfit with the default face. */
  preset?: string;
}

/** Each top comes with the bottoms and shoes it was fitted for (KIT.md). */
export const OUTFITS: OutfitOption[] = [
  // Round 8: the -v3 tops are refitted to cover base-v3's bare torso.
  { id: 'hawaiian', label: 'Hawaiian', top: 'top-hawaiian', bottom: 'bottom-shorts', shoes: 'shoes-sandals' },
  { id: 'suit-tie', label: 'Suit & tie', top: 'top-suit-tie-v3', bottom: 'bottom-suit-trousers', shoes: 'shoes-formal' },
  { id: 'suit-open', label: 'Open collar', top: 'top-suit-open-v3', bottom: 'bottom-suit-trousers', shoes: 'shoes-formal' },
  { id: 'leather', label: 'Leather', top: 'top-leather-jacket-v3', bottom: 'bottom-jeans', shoes: 'shoes-sneakers' },
  { id: 'turtleneck', label: 'Turtleneck', top: 'top-turtleneck-blazer-collar-v3', bottom: 'bottom-suit-trousers', shoes: 'shoes-formal' },
  { id: 'smart-casual', label: 'Smart casual', top: 'top-dress-shirt-v2', bottom: 'bottom-chinos', shoes: 'shoes-sneakers' },
  { id: 'blazer', label: 'Blazer', top: 'top-blazer-v3', bottom: 'bottom-chinos', shoes: 'shoes-sneakers' },
  { id: 'hoodie', label: 'Hoodie', top: 'top-hoodie-v3', bottom: 'bottom-jeans', shoes: 'shoes-sneakers' },
  { id: 'studio-tee', label: 'Studio tee', top: 'top-studio-tee-v3', bottom: 'bottom-jeans', shoes: 'shoes-sneakers' },
];

export interface ChoiceOption {
  id: string;
  label: string;
}

export const MUSTACHES: ChoiceOption[] = [
  { id: 'mustache-medium-v3', label: 'Medium' },
  { id: 'mustache-current', label: 'Original' },
  { id: 'mustache-short', label: 'Short' },
  { id: 'mustache-none', label: 'None' },
];

export const BEARDS: ChoiceOption[] = [
  { id: 'beard-goatee', label: 'Goatee' },
  { id: 'beard-stubble', label: 'Stubble' },
  { id: 'beard-none', label: 'None' },
];

export const EYEWEAR: ChoiceOption[] = [
  { id: 'eyewear-round-clear', label: 'Glasses' },
  { id: 'eyewear-round-sun', label: 'Cool mode' },
  { id: 'eyewear-none', label: 'None' },
];

/** On the lite tier only flattened presets are offered (no layer stack). */
export const LITE_PRESETS: ChoiceOption[] = [
  // The split-fitted v2 Hawaiian / suit-and-tie read off-centre alone, so
  // the whole-character lite picks keep the Round 5 files for those two.
  { id: 'casual-signature', label: 'Hawaiian' },
  { id: 'formal-suit-tie', label: 'Suit & tie' },
  { id: 'formal-suit-open-v2', label: 'Open collar' },
  { id: 'cool-v2', label: 'Cool mode' },
  { id: 'creative-director-v2', label: 'Turtleneck' },
  { id: 'smart-casual-v2', label: 'Smart casual' },
  { id: 'casual-original', label: 'Original curl' },
];

/** Bust thumbnails generated by scripts/build-character-thumbs.mjs. */
export function outfitThumb(outfitId: string): string {
  return `/v2-assets/_opt/character/outfit-${outfitId}.webp?v=${KIT_VERSION}`;
}

export function presetThumb(presetId: string): string {
  return `/v2-assets/_opt/character/preset-${presetId}.webp?v=${KIT_VERSION}`;
}

export function outfitOf(look: Look): OutfitOption | undefined {
  return OUTFITS.find((o) => o.top === look.top);
}

/* ------------------------------------------------------------------ */
/* Defaults + admin override                                           */
/* ------------------------------------------------------------------ */

export interface CharacterConfig {
  split: { casual: string; formal: string };
  wardrobe: boolean;
  blink: boolean;
}

export const DEFAULT_CHARACTER: CharacterConfig = {
  split: { casual: 'casual-signature-v2', formal: 'formal-suit-tie-v2' },
  wardrobe: true,
  blink: true,
};

/**
 * Phones (<=600px) show one whole character, not the split (it matches the
 * intro clip's opening frame). The split-fitted `formal-suit-tie-v2` reads
 * off-centre alone, so phones use the open-collar suit from the same Round 7
 * set (same face, base and mustache).
 */
export const PHONE_PRESET = 'formal-suit-open-v2';

/**
 * Hero rotation: every visit (refresh, or coming back to the home page) shows
 * the next casual | formal pair. Both sides share one face (the registered base, medium-v3
 * mustache, goatee, clear glasses) so the head stays identical across the
 * seam. Each side rotates through its own fitted tops.
 */
const SPLIT_FACE = {
  hair: 'hair-current',
  // v3 (2026-12-15, Reagan's phone review): the clean Round 7 mustache. The
  // curled `mustache-current` read as pasted on (hard tips past the cheeks).
  mustache: 'mustache-medium-v3',
  beard: 'beard-goatee',
  eyewear: 'eyewear-round-clear',
} as const;

/**
 * The signature split (v3, 2026-12-15): Hawaiian shirt | open-collar suit.
 *
 * Reagan's phone review: the leather half (`top-leather-jacket-v3`) read as a
 * flat black block, and its black tee started in a hard step right at the
 * seam. The plain Hawaiian | open-collar suit pair meets cleanly: the neck
 * runs through unbroken and the white shirt opens just right of the seam.
 * The paper-cut figure still wears the long leather coat; the R9 prompts
 * (docs/v2/PROMPT_CHATGPT_R9_SIGNATURE.md) ask for a clean coat that would
 * bring the leather back.
 */
export const SIGNATURE_SPLIT: { casual: Look; formal: Look } = {
  casual: { top: 'top-hawaiian', bottom: 'bottom-shorts', shoes: 'shoes-sandals', ...SPLIT_FACE },
  formal: { top: 'top-suit-open-v3', bottom: 'bottom-suit-trousers', shoes: 'shoes-formal', ...SPLIT_FACE },
};

/**
 * FINAL FORMAL (v3, 2026-12-17, boss: "final hero main"). The formal half of
 * the hero (desktop, phone and the fixed scroll avatar) is this one still
 * image instead of the kit stack `SIGNATURE_SPLIT.formal`: the Gemini P1-v2
 * cut-out (Assests/3D/avatar/gemini/P1-v2/cutout/p1a-formal-full.png, master
 * outside the repo), scaled 1.45x and placed on the kit canvas so its glasses
 * and eyes sit on the kit's (its boots land ~30 px lower at 2x). Lossy WebP
 * q90 like the kit. Set to null to go back to the kit.
 *
 * `blink` (2026-12-18): the eyes-closed frame, from the Gemini eyes-closed
 * twin (P1-v2/cutout/p1a-formal-full-eyes-closed.png, same key + crop). Only
 * the eye area is taken from it (feathered into the open cut-out), so the two
 * frames are pixel-identical everywhere else and nothing shifts on a blink.
 * The casual half keeps its kit blink on the same shared clock.
 */
type StillSet = { '1x': string; '2x': string; lqip: string };
export const HERO_FORMAL_STILL: (StillSet & { blink?: StillSet }) | null = {
  '1x': '/v2-assets/character/final-v3/formal-p1a-1x.webp?v=2',
  '2x': '/v2-assets/character/final-v3/formal-p1a-2x.webp?v=2',
  lqip: '/v2-assets/character/final-v3/formal-p1a-lqip.webp?v=2',
  blink: {
    '1x': '/v2-assets/character/final-v3/formal-p1a-blink-1x.webp?v=2',
    '2x': '/v2-assets/character/final-v3/formal-p1a-blink-2x.webp?v=2',
    lqip: '/v2-assets/character/final-v3/formal-p1a-blink-lqip.webp?v=2',
  },
};

/** The hero's "Change outfit" picker. Off since v3 (Reagan: the hero is the
    signature split, not a dressing room). The component and the admin
    `character_config.wardrobe` flag stay; flip this to bring it back. */
export const HERO_WARDROBE = false;

export const CASUAL_ROTATION: Look[] = [
  { top: 'top-hawaiian-hero-v4', bottom: 'bottom-shorts', shoes: 'shoes-sandals', ...SPLIT_FACE },
  { top: 'top-leather-jacket-hero-v3', bottom: 'bottom-jeans', shoes: 'shoes-sneakers', ...SPLIT_FACE },
  { top: 'top-hoodie-hero-v3', bottom: 'bottom-jeans', shoes: 'shoes-sneakers', ...SPLIT_FACE },
  { top: 'top-studio-tee-hero-v3', bottom: 'bottom-jeans', shoes: 'shoes-sneakers', ...SPLIT_FACE },
  { top: 'top-dress-shirt-hero-v3', bottom: 'bottom-chinos', shoes: 'shoes-sneakers', ...SPLIT_FACE },
];

export const FORMAL_ROTATION: Look[] = [
  { top: 'top-suit-tie-hero-v5', bottom: 'bottom-suit-trousers', shoes: 'shoes-formal', ...SPLIT_FACE },
  { top: 'top-suit-open-hero-v3', bottom: 'bottom-suit-trousers', shoes: 'shoes-formal', ...SPLIT_FACE },
  { top: 'top-turtleneck-blazer-hero-v3', bottom: 'bottom-suit-trousers', shoes: 'shoes-formal', ...SPLIT_FACE },
  { top: 'top-blazer-hero-v3', bottom: 'bottom-chinos', shoes: 'shoes-sneakers', ...SPLIT_FACE },
];

/** Merge an admin `character_config` (any JSON) over the defaults. */
export function resolveCharacterConfig(raw: unknown): CharacterConfig {
  const out: CharacterConfig = { ...DEFAULT_CHARACTER, split: { ...DEFAULT_CHARACTER.split } };
  if (!raw || typeof raw !== 'object') return out;
  const o = raw as Record<string, unknown>;
  const split = o.split as Record<string, unknown> | undefined;
  if (split && typeof split === 'object') {
    if (typeof split.casual === 'string' && isVisiblePreset(split.casual)) out.split.casual = split.casual;
    if (typeof split.formal === 'string' && isVisiblePreset(split.formal)) out.split.formal = split.formal;
  }
  if (typeof o.wardrobe === 'boolean') out.wardrobe = o.wardrobe;
  if (typeof o.blink === 'boolean') out.blink = o.blink;
  return out;
}

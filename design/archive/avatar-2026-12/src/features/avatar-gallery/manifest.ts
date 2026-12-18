/** @format */

/**
 * Dev-only avatar review (/avatar-gallery). Server-side file lists.
 *
 * Every image the gallery shows comes from this explicit allow-list: a fixed
 * set of folders, each with a filename filter. The image route
 * (/api/avatar-gallery) only serves a file whose id appears in the list built
 * here, so no request path ever reaches the file system. Nothing is copied,
 * written or uploaded; the folder outside the repo (Assests) is only read.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const CHAR = path.join(ROOT, 'design', 'v2-lab', 'character');
const KIT_LAB = path.join(CHAR, 'kit');
const KIT_PUBLIC = path.join(ROOT, 'public', 'v2-assets', 'character', 'kit');
const HAWAIIAN = path.join(ROOT, 'design', 'v2-lab', 'kit-hawaiian');
const ASSESTS_BASE = path.join(ROOT, '..', 'Assests', '3D', 'avatar', 'base');
/** Final v3 avatar cut-outs (Gemini P1-v2), outside the repo: read-only, never uploaded. */
const GEMINI_FINAL = path.join(ROOT, '..', 'Assests', '3D', 'avatar', 'gemini', 'P1-v2', 'cutout');
/** The v3 outfits on the same figure (Gemini P1-v2), same key + crop box as the formal. */
const GEMINI_OUTFITS = path.join(ROOT, '..', 'Assests', '3D', 'avatar', 'gemini', 'P1-v2', 'outfits', 'cutout');
/**
 * ARCHIVE (Dec 2026): every gallery file outside the KEEP set that no site
 * code uses was `git mv`-ed here, under its old repo-relative path (e.g.
 * design/v2-lab/character/kit/cool.png ->
 * design/archive/avatar-2026-12/design/v2-lab/character/kit/cool.png). Ids
 * are unchanged: each source folder is read from its live path AND its archive
 * twin. Archived files may be deleted at any time; never use them on the site.
 */
const ARCHIVE_ROOT = path.join(ROOT, 'design', 'archive', 'avatar-2026-12');

type Filter = (name: string) => boolean;

interface Source {
  /** short folder key, part of every image id */
  key: string;
  dir: string;
  filter: Filter;
}

interface GroupDef {
  id: string;
  title: string;
  note: string;
  sources: Source[];
}

const isPng: Filter = (n) => n.toLowerCase().endsWith('.png');
const only = (names: string[]): Filter => {
  const set = new Set(names);
  return (n) => set.has(n);
};

const FULL_LOOKS = [
  'casual-original',
  'casual-signature',
  'casual-signature-v2',
  'cool',
  'cool-v2',
  'creative-director',
  'creative-director-v2',
  'smart-casual',
  'formal-suit-open',
  'formal-suit-open-v2',
  'formal-suit-tie',
  'formal-suit-tie-v2',
].map((n) => `${n}.png`);

const GROUPS: GroupDef[] = [
  {
    id: 'final-v3',
    title: 'Final avatar (v3)',
    note: 'Assests/3D/avatar/gemini/P1-v2/cutout: the final Gemini cut-outs. p1a-formal-full is the hero formal; p1a-formal-full-eyes-closed is its blink frame; p1a-base-body and p1a-base-body-pockets are the bare bases (Overlay test). The low-res pockets chat copy is kept in the archive.',
    sources: [{ key: 'gemini-final', dir: GEMINI_FINAL, filter: isPng }],
  },
  {
    id: 'outfits-v3',
    title: 'Outfits (v3)',
    note: 'Assests/3D/avatar/gemini/P1-v2/outfits/cutout: 3 formal (f1-f3) and 4 casual (c0-c3) outfits on the final figure, same key and crop box as the formal, so they stack on the bases in the Overlay test.',
    sources: [{ key: 'gemini-outfits', dir: GEMINI_OUTFITS, filter: isPng }],
  },
  {
    id: 'originals',
    title: 'Originals',
    note: 'Turnaround sheets from Assests/3D/avatar/base, the face reference and the anchor source.',
    sources: [
      { key: 'assests-base', dir: ASSESTS_BASE, filter: isPng },
      { key: 'char', dir: CHAR, filter: only(['reference-face.png']) },
      { key: 'hawaiian', dir: HAWAIIAN, filter: only(['anchor-source.png']) },
    ],
  },
  {
    id: 'hero-masters',
    title: 'Hero masters',
    note: 'design/v2-lab/character: clean masters and the face variants.',
    sources: [
      { key: 'char', dir: CHAR, filter: (n) => /^hero-.*-clean-master.*\.png$/i.test(n) },
      { key: 'char-variants', dir: path.join(CHAR, 'variants'), filter: isPng },
    ],
  },
  {
    id: 'bald-bases',
    title: 'Bald bases',
    note: 'design/v2-lab/character/kit: base-* (proofs skipped) and the small-ears casual.',
    sources: [
      {
        key: 'kit-lab',
        dir: KIT_LAB,
        filter: (n) =>
          (/^base-.*\.png$/i.test(n) && !n.includes('-proof')) || n === 'casual-original-small-ears-generated.png',
      },
    ],
  },
  {
    id: 'full-looks',
    title: 'Full outfit looks',
    note: 'Kit presets (flattened) and the older layer composites.',
    sources: [
      { key: 'kit-lab', dir: KIT_LAB, filter: only(FULL_LOOKS) },
      { key: 'char-layers', dir: path.join(CHAR, 'layers'), filter: (n) => /^composite-.*\.png$/i.test(n) },
    ],
  },
  {
    id: 'site-layers',
    title: 'Current site layers',
    note: 'public/v2-assets/character/kit: every layer and preset PNG the site ships.',
    sources: [{ key: 'kit-public', dir: KIT_PUBLIC, filter: isPng }],
  },
  {
    id: 'failed-kit',
    title: 'Failed 9 Dec kit',
    note: 'design/v2-lab/kit-hawaiian/old-attempt-1: the 17-layer attempt, its anchor and the stacked result.',
    sources: [
      {
        key: 'hawaiian-old',
        dir: path.join(HAWAIIAN, 'old-attempt-1'),
        filter: (n) => n === 'anchor.png' || n === 'stacked.png' || /^\d\d-.*\.png$/.test(n),
      },
    ],
  },
];

export interface GalleryItem {
  /** stable id: `<source key>/<file name>` */
  id: string;
  /** 1-based number across the whole gallery */
  n: number;
  name: string;
  /** modified time, used to bust the browser cache */
  v: number;
  bytes: number;
  /** byte-identical copies hidden from the gallery, as `<folder>/<file>` */
  also: string[];
  /** filter tag; null = shown under All only (turnarounds, hair, face pieces) */
  tag: Tag;
  /** a separate piece (one layer of a kit), not a whole figure */
  part: boolean;
  /** same outfit as the filter's reference (Casual / Formal only) */
  match: boolean;
  /** mustache style; null = no face to judge (clothes, hair, eyewear...) */
  mustache: Mustache;
  /** not in the KEEP set: shown only in the collapsed Archive section */
  archived: boolean;
  /** archived, but the live site still loads it (public kit layer); not moved */
  liveUse: boolean;
  /** display name from ITEM_LABELS (the file name stays under it) */
  label?: string;
}

export interface GalleryGroup {
  id: string;
  title: string;
  note: string;
  items: GalleryItem[];
  /** exact duplicates of an image shown earlier, hidden in this group */
  hidden: number;
}

export type Tag = 'casual' | 'formal' | 'bald' | null;

export type Mustache = 'none' | 'curled' | 'kit-original' | 'medium' | 'medium-v2' | 'medium-v3' | 'short' | null;
export type MustacheStyle = Exclude<Mustache, null>;

/*
 * MUSTACHE MAP (2026-12-16). From the file name where it says the style
 * (mustache-*.png, the kit presets' recipes in kit/index.json, the
 * no-mustache / light-stubble variants); every other face was checked by eye.
 *
 * curled: the original thick curled handlebar from the source art: the
 *   Assests turnarounds (not back.png), reference-face, anchor-source,
 *   hero-hawaiian / hero-jacket masters, the -smile and -mustache-only
 *   variants, composite-*, casual-original-small-ears-generated, the failed
 *   kit's 15-mustache and stacked.png.
 * kit-original: mustache-current and the casual-original preset.
 * medium: mustache-medium and the round-5 presets casual-signature,
 *   formal-suit-tie / -open, cool, creative-director.
 * medium-v2: mustache-medium-v2 (no preset uses it).
 * medium-v3: mustache-medium-v3 and the -v2 presets of the five above.
 * short: mustache-short and smart-casual(-v2).
 * none: every bald base (base-*), the -no-mustache and -light-stubble
 *   variants (stubble only), the failed kit's 04-body-head.
 * null (no face, never under a mustache option): clothes, shoes, hair,
 *   beard, eyewear, eyes-closed, the failed kit's body / hand / arm pieces,
 *   back.png (back of the head) and base-lineup-v7 (a sheet mixing bald and
 *   styled heads).
 */
const PRESETS = '(casual-signature|formal-suit-tie|formal-suit-open|cool|creative-director)';
const MUSTACHE_RULES: [RegExp, Mustache][] = [
  [/^mustache-current\.png$/, 'kit-original'],
  [/^mustache-medium\.png$/, 'medium'],
  [/^mustache-medium-v2\.png$/, 'medium-v2'],
  [/^mustache-medium-v3\.png$/, 'medium-v3'],
  [/^mustache-short\.png$/, 'short'],
  [/^casual-original\.png$/, 'kit-original'],
  [new RegExp('^' + PRESETS + '-v2\\.png$'), 'medium-v3'],
  [new RegExp('^' + PRESETS + '\\.png$'), 'medium'],
  [/^smart-casual(-v2)?\.png$/, 'short'],
  [/^base-lineup/, null],
  [/^base-/, 'none'],
  [/(no-mustache|light-stubble)/, 'none'],
  [/^(hero-|composite-|reference-face|anchor|casual-original-small-ears|stacked|15-mustache)/, 'curled'],
  [/^04-body-head/, 'none'],
];

function mustacheOf(sourceKey: string, name: string): Mustache {
  const n = name.toLowerCase();
  if (sourceKey === 'assests-base') return n === 'back.png' ? null : 'curled';
  if (sourceKey === 'gemini-final' || sourceKey === 'gemini-outfits') return 'curled';
  for (const [re, m] of MUSTACHE_RULES) if (re.test(n)) return m;
  return null;
}

/*
 * TAG MAP (checked against the images on 2026-12-15).
 *
 * Bald (truly bald, no hair): every bald base, design/v2-lab/character/kit
 *   base-*.png and public kit base-v5/v7-bare/-hero. NOT base-lineup-v7 (that
 *   sheet includes a head with hair) -> untagged.
 *
 * Casual, MATCHING the casual reference (pink Hawaiian shirt + yellow shorts):
 *   anchor-source, hero-hawaiian-* masters and variants, casual-original,
 *   casual-original-small-ears-generated (has hair, so it is not Bald),
 *   casual-signature(-v2), composite-hawaiian, the failed 9 Dec kit's
 *   stacked.png and its clothing pieces (01/02/09/10/11/12/13), and the kit
 *   parts top-hawaiian*, bottom-shorts, shoes-sandals.
 * Casual, NOT matching: smart-casual(-v2) (cream shirt + chinos + sneakers),
 *   composite-hoodie, composite-studio-tee, top-hoodie*, top-studio-tee*,
 *   bottom-jeans, bottom-chinos, shoes-sneakers.
 *
 * Formal, MATCHING the formal reference (long black leather coat):
 *   hero-jacket-* masters and variants.
 * Formal, NOT matching: cool(-v2) (short leather jacket + jeans),
 *   creative-director(-v2) (turtleneck blazer + suit trousers),
 *   formal-suit-open/-tie(-v2), composite-blazer (brown blazer),
 *   composite-jacket (short leather jacket over shorts), top-leather-jacket*,
 *   top-suit-*, top-blazer*, top-turtleneck-blazer*, top-dress-shirt*,
 *   bottom-suit-trousers, shoes-formal.
 *
 * Untagged (All only): the Assests turnarounds, reference-face,
 *   base-lineup-v7, hair, mustache, beard, eyewear, eyes-closed, and the
 *   failed kit's body / hand / arm / face pieces.
 *
 * Parts (hidden by "Hide separate parts"): every public kit layer except the
 *   bases (top-, bottom-, shoes-, hair-, mustache-, beard-, eyewear-,
 *   eyes-closed) and the failed kit's NN-*.png pieces. Whole figures (bases,
 *   presets, composites, masters, stacked.png, anchors) are never parts.
 */
const PART_RE = /^(top|bottom|shoes|hair|mustache|beard|eyewear|eyes)-/;
const CASUAL_MATCH_RE =
  /^(anchor|hero-hawaiian|casual-original|casual-signature|composite-hawaiian|stacked|top-hawaiian|bottom-shorts|shoes-sandals|\d\d-(top|bottom|shoes))/;
const CASUAL_OTHER_RE = /^(smart-casual|composite-hoodie|composite-studio-tee|top-hoodie|top-studio-tee|bottom-jeans|bottom-chinos|shoes-sneakers)/;
const FORMAL_MATCH_RE = /^hero-jacket/;
const FORMAL_OTHER_RE =
  /^(cool|creative-director|formal-suit|composite-blazer|composite-jacket|top-leather-jacket|top-suit|top-blazer|top-turtleneck-blazer|top-dress-shirt|bottom-suit-trousers|shoes-formal)/;

function classify(sourceKey: string, name: string): { tag: Tag; part: boolean; match: boolean } {
  const n = name.toLowerCase();
  const part =
    (sourceKey === 'kit-public' && PART_RE.test(n)) || (sourceKey === 'hawaiian-old' && /^\d\d-/.test(n));
  if (sourceKey === 'assests-base') return { tag: null, part, match: false };
  if (sourceKey === 'gemini-outfits') return { tag: n.startsWith('f') ? 'formal' : n.startsWith('c') ? 'casual' : null, part, match: true };
  if (sourceKey === 'gemini-final') return { tag: n.includes('formal') ? 'formal' : n.includes('casual') ? 'casual' : null, part, match: true };
  if (n.startsWith('base-')) return { tag: n.startsWith('base-lineup') ? null : 'bald', part, match: false };
  if (sourceKey === 'hawaiian-old' && /^\d\d-(body|hand|arm|beard|mustache|hair|glasses)/.test(n)) {
    return { tag: null, part, match: false };
  }
  if (CASUAL_MATCH_RE.test(n)) return { tag: 'casual', part, match: true };
  if (CASUAL_OTHER_RE.test(n)) return { tag: 'casual', part, match: false };
  if (FORMAL_MATCH_RE.test(n)) return { tag: 'formal', part, match: true };
  if (FORMAL_OTHER_RE.test(n)) return { tag: 'formal', part, match: false };
  return { tag: null, part, match: false };
}

/** The overlay's default references (transparent, 1070 x 3618 canvas). */
/**
 * FINAL SELECTION: boss's picks, shown in this order by the "Final selection"
 * toggle. Add one line per pick. `file` is the gallery id: `<folder key>/<file
 * name>` (keys: assests-base, char, char-variants, char-layers, kit-lab,
 * kit-public, hawaiian, hawaiian-old). `label` is a display name only; no
 * file is renamed.
 */
/**
 * KEEP: the images the main gallery shows (Reagan, 2026-12-16). Everything
 * else is Archive. The final picks are added from FINAL_SELECTION below.
 */
const KEEP_EXTRA = [
  // the two bald bases (lab full-res + the kit copies the site ships)
  'kit-lab/base-v7-bare.png',
  'kit-lab/base-v7-hero.png',
  'kit-public/base-v7-bare.png',
  'kit-public/base-v7-hero.png',
  // base references with backgrounds, and the August turnaround
  'hawaiian/anchor-source.png',
  'char/reference-face.png',
  'assests-base/ChatGPT Image Aug 19, 2026, 02_04_43 AM.png',
  // the old originals (local twins of Supabase avatars/3d-casual + 3d-formal)
  'char/hero-hawaiian-clean-master.png',
  'char/hero-jacket-clean-master.png',
  // the final v3 avatar (the hero formal since 2026-12-17)
  'gemini-final/p1a-formal-full.png',
  'gemini-final/p1a-formal-full-eyes-closed.png',
  'gemini-final/p1a-base-body.png',
  'gemini-final/p1a-base-body-pockets.png',
  // the v3 outfits
  'gemini-outfits/f1-camel-suit.png',
  'gemini-outfits/f2-trench.png',
  'gemini-outfits/f3-military.png',
  'gemini-outfits/c0-hawaiian.png',
  'gemini-outfits/c1-denim.png',
  'gemini-outfits/c2-fur-coat.png',
  'gemini-outfits/c3-cow.png',
];

/** Display names for single gallery tiles (not the final selection). */
export const ITEM_LABELS: Record<string, string> = {
  'gemini-final/p1a-base-body-pockets-chat.png': 'Base body, pockets (chat copy, low-res)',
  'gemini-final/p1a-base-body-pockets.png': 'Base body, pockets',
  'gemini-final/p1a-base-body.png': 'Base body, hands visible',
  'gemini-outfits/f1-camel-suit.png': 'F1 · Camel suit',
  'gemini-outfits/f2-trench.png': 'F2 · Trench',
  'gemini-outfits/f3-military.png': 'F3 · Military',
  'gemini-outfits/c0-hawaiian.png': 'C0 · Hawaiian',
  'gemini-outfits/c1-denim.png': 'C1 · Denim',
  'gemini-outfits/c2-fur-coat.png': 'C2 · Fur coat',
  'gemini-outfits/c3-cow.png': 'C3 · Cow print',
};

export const FINAL_SELECTION: { file: string; label: string }[] = [
  { file: 'char-variants/hero-hawaiian-light-stubble-v3.png', label: 'Mustache 1 · Casual' },
  { file: 'char-variants/hero-hawaiian-no-mustache-v3.png', label: 'Mustache 0 · Casual' },
  { file: 'char/hero-hawaiian-clean-master-v2.png', label: 'Mustache Ori · Casual' },
  { file: 'char-variants/hero-hawaiian-smile-v3.png', label: 'Mustache Ori · Casual · Smile' },
  { file: 'char-variants/hero-jacket-light-stubble-v3.png', label: 'Mustache 1 · Formal' },
  { file: 'char-variants/hero-jacket-no-mustache-v3.png', label: 'Mustache 0 · Formal' },
  { file: 'char/hero-jacket-clean-master-v3.png', label: 'Mustache Ori · Formal' },
  { file: 'char-variants/hero-jacket-smile-v3.png', label: 'Mustache Ori · Formal · Smile' },
];

/**
 * BASE FIT: default viewer Scale for the bald bases, so they line up with the
 * formal reference (hero-jacket-clean-master-v3) out of the box. Display only,
 * anchored at the feet; no file is touched. `scale` is the overall size (the
 * slider's default, so the eyes sit in the reference's glasses); `width` is an
 * extra horizontal-only squeeze so the arms and shoulders stay inside the
 * coat. Picked by eye from overlays on 2026-12-16. base-v3-ref-upper is left
 * out: it has no feet to anchor on.
 */
const FIT_94 = { scale: 0.94, width: 0.9 };
const FIT_95 = { scale: 0.95, width: 0.9 };
export const BASE_FIT: Record<string, { scale: number; width: number }> = {
  'kit-lab/base-from-casual-reference-v1.png': FIT_94,
  'kit-lab/base-from-original-turnaround-v1.png': FIT_94,
  'kit-lab/base-from-original-turnaround-v2.png': FIT_94,
  'kit-lab/base-generated-v1.png': FIT_94,
  'kit-lab/base-v2.png': FIT_95,
  'kit-lab/base-v3.png': FIT_95,
  'kit-lab/base-v3-ref-full.png': FIT_95,
  'kit-lab/base-v4.png': FIT_95,
  'kit-lab/base-v5-bare.png': FIT_94,
  'kit-lab/base-v5-hero.png': FIT_94,
  'kit-lab/base-v7-bare.png': FIT_94,
  'kit-lab/base-v7-hero.png': FIT_94,
  'kit-public/base-v5-bare.png': FIT_94,
  'kit-public/base-v5-hero.png': FIT_94,
  'kit-public/base-v7-bare.png': FIT_94,
  'kit-public/base-v7-hero.png': FIT_94,
};

export const REFERENCE_IDS = {
  // kit-hawaiian/anchor.png is anchor-source.png with its matte rebuilt
  // transparent (FILES.txt), same canvas and pixels; reference-only, it is
  // not a gallery tile.
  casual: 'hawaiian/anchor.png',
  // the black leather coat original
  formal: 'char/hero-jacket-clean-master-v3.png',
} as const;

/** Folder labels for the "also at" note. */
const SOURCE_LABEL: Record<string, string> = {
  'assests-base': 'Assests/3D/avatar/base',
  'gemini-final': 'Assests/3D/avatar/gemini/P1-v2/cutout',
  'gemini-outfits': 'Assests/3D/avatar/gemini/P1-v2/outfits/cutout',
  char: 'design/v2-lab/character',
  'char-variants': 'design/v2-lab/character/variants',
  'char-layers': 'design/v2-lab/character/layers',
  'kit-lab': 'design/v2-lab/character/kit',
  'kit-public': 'public/v2-assets/character/kit',
  hawaiian: 'design/v2-lab/kit-hawaiian',
  'hawaiian-old': 'design/v2-lab/kit-hawaiian/old-attempt-1',
};

/** sha1 of the file bytes, cached by path + mtime + size. */
const hashCache = new Map<string, string>();
function fileHash(abs: string, v: number, bytes: number): string {
  const key = `${abs}|${v}|${bytes}`;
  let h = hashCache.get(key);
  if (!h) {
    h = crypto.createHash('sha1').update(fs.readFileSync(abs)).digest('hex');
    hashCache.set(key, h);
  }
  return h;
}

const collator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });

/** A source folder's archive twin, or null for folders outside the repo. */
function archiveTwin(dir: string): string | null {
  const rel = path.relative(ROOT, dir);
  return rel.startsWith('..') ? null : path.join(ARCHIVE_ROOT, rel);
}

function readNames(dir: string | null): string[] {
  if (!dir) return [];
  try {
    return fs.readdirSync(dir);
  } catch {
    return [];
  }
}

function listDir(src: Source): { name: string; abs: string; v: number; bytes: number }[] {
  const twin = archiveTwin(src.dir);
  const live = new Set(readNames(src.dir));
  const names = [...new Set([...live, ...readNames(twin)])];
  return names
    .filter((n) => src.filter(n))
    .sort(collator.compare)
    .flatMap((name) => {
      const abs = live.has(name) || !twin ? path.join(src.dir, name) : path.join(twin, name);
      try {
        const st = fs.statSync(abs);
        if (!st.isFile()) return [];
        return [{ name, abs, v: Math.round(st.mtimeMs), bytes: st.size }];
      } catch {
        return [];
      }
    });
}

/**
 * The gallery, plus the id -> absolute path allow-list the image route uses.
 * A file whose bytes match one already listed (any name, folder or group) is
 * shown once, at its first occurrence; the copies go in that tile's `also`.
 * Distinct versions (v1/v2/v3...) differ in bytes, so they all stay.
 */
export function buildGallery(): {
  groups: GalleryGroup[];
  files: Map<string, string>;
  refs: { casual: GalleryItem | null; formal: GalleryItem | null };
} {
  const files = new Map<string, string>();
  const keep = new Set([...KEEP_EXTRA, ...FINAL_SELECTION.map((f) => f.file)]);
  const firstByHash = new Map<string, GalleryItem>();
  let n = 0;
  const groups = GROUPS.map((g) => {
    const items: GalleryItem[] = [];
    let hidden = 0;
    for (const src of g.sources) {
      for (const f of listDir(src)) {
        const id = `${src.key}/${f.name}`;
        const hash = fileHash(f.abs, f.v, f.bytes);
        const first = firstByHash.get(hash);
        if (first) {
          first.also.push(`${SOURCE_LABEL[src.key] ?? src.key}/${f.name}`);
          hidden += 1;
          continue;
        }
        files.set(id, f.abs);
        n += 1;
        const item: GalleryItem = {
          id,
          n,
          name: f.name,
          v: f.v,
          bytes: f.bytes,
          also: [],
          ...classify(src.key, f.name),
          mustache: mustacheOf(src.key, f.name),
          archived: !keep.has(id),
          liveUse: !keep.has(id) && src.dir === KIT_PUBLIC && !f.abs.startsWith(ARCHIVE_ROOT),
          ...(ITEM_LABELS[id] ? { label: ITEM_LABELS[id] } : {}),
        };
        firstByHash.set(hash, item);
        items.push(item);
      }
    }
    return { id: g.id, title: g.title, note: g.note, items, hidden };
  });

  // reference-only file (allowed for the overlay, never a tile)
  const refItem = (id: string): GalleryItem | null => {
    for (const g of groups) for (const it of g.items) if (it.id === id) return it;
    const abs = path.join(HAWAIIAN, id.split('/')[1] ?? '');
    if (id !== REFERENCE_IDS.casual) return null;
    try {
      const st = fs.statSync(abs);
      files.set(id, abs);
      return {
        id,
        n: 0,
        name: 'anchor.png (transparent anchor-source)',
        v: Math.round(st.mtimeMs),
        bytes: st.size,
        also: [],
        tag: 'casual',
        part: false,
        match: true,
        mustache: 'curled',
        archived: false,
        liveUse: false,
      };
    } catch {
      return null;
    }
  };
  const refs = { casual: refItem(REFERENCE_IDS.casual), formal: refItem(REFERENCE_IDS.formal) };
  return { groups, files, refs };
}

/* ---------------------------------------------------------- figure box -- */

/** The person's bounding box in an image, in its own pixels. */
export interface FigureBox {
  /** canvas size */
  w: number;
  h: number;
  /** figure box */
  x: number;
  y: number;
  bw: number;
  bh: number;
  /** how the box was found */
  by: 'alpha' | 'white' | 'canvas';
}

const boxCache = new Map<string, FigureBox>();
const BOX_MAX_H = 4000; // measure at full size (every image here is shorter)

/**
 * Figure bounding box. Transparent images: trim alpha <= 10. Images with no
 * real transparency (an opaque white sheet, alpha that covers the whole
 * canvas, or an opaque white box padded with transparency, like
 * anchor-source.png): trim near-white (all channels >= 240) instead. A row / column only counts
 * when it holds a few figure pixels, so stray specks at the border are
 * ignored. Cached by path + mtime + size.
 */
export async function figureBox(abs: string): Promise<FigureBox> {
  const st = fs.statSync(abs);
  const key = `${abs}|${st.mtimeMs}|${st.size}`;
  const hit = boxCache.get(key);
  if (hit) return hit;

  const sharp = (await import('sharp')).default;
  const meta = await sharp(abs).metadata();
  const W = meta.width ?? 1;
  const H = meta.height ?? 1;
  const f = H > BOX_MAX_H ? BOX_MAX_H / H : 1;
  const { data, info } = await sharp(abs)
    .resize(f < 1 ? { height: Math.round(H * f) } : undefined)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const w = info.width;
  const h = info.height;

  const colA = new Uint32Array(w);
  const rowA = new Uint32Array(h);
  const colW = new Uint32Array(w);
  const rowW = new Uint32Array(h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const a = data[i + 3];
      if (a > 10) {
        colA[x]++;
        rowA[y]++;
        if (!(data[i] >= 240 && data[i + 1] >= 240 && data[i + 2] >= 240)) {
          colW[x]++;
          rowW[y]++;
        }
      }
    }
  }
  const span = (counts: Uint32Array, min: number): [number, number] | null => {
    let lo = -1;
    let hi = -1;
    for (let i = 0; i < counts.length; i++) {
      if (counts[i] >= min) {
        if (lo < 0) lo = i;
        hi = i;
      }
    }
    return lo < 0 ? null : [lo, hi];
  };
  const box = (col: Uint32Array, row: Uint32Array) => {
    const sx = span(col, Math.max(2, Math.round(h * 0.002)));
    const sy = span(row, Math.max(2, Math.round(w * 0.004)));
    return sx && sy ? { x0: sx[0], x1: sx[1], y0: sy[0], y1: sy[1] } : null;
  };
  const alphaBox = box(colA, rowA);
  const fullCanvas = (b: { x0: number; x1: number; y0: number; y1: number }) =>
    (b.x1 - b.x0 + 1) * (b.y1 - b.y0 + 1) > w * h * 0.97;
  /** the alpha box's edge is mostly opaque near-white: a white sheet */
  const whiteEdge = (b: { x0: number; x1: number; y0: number; y1: number }) => {
    let white = 0;
    let n = 0;
    const at = (x: number, y: number) => {
      const i = (y * w + x) * 4;
      n++;
      if (data[i + 3] > 10 && data[i] >= 240 && data[i + 1] >= 240 && data[i + 2] >= 240) white++;
    };
    for (let x = b.x0; x <= b.x1; x++) {
      at(x, b.y0);
      at(x, b.y1);
    }
    for (let y = b.y0; y <= b.y1; y++) {
      at(b.x0, y);
      at(b.x1, y);
    }
    return white > n * 0.8;
  };
  let pick = alphaBox;
  let by: FigureBox['by'] = 'alpha';
  if (!alphaBox || fullCanvas(alphaBox) || whiteEdge(alphaBox)) {
    pick = box(colW, rowW);
    by = 'white';
  }
  const out: FigureBox = pick
    ? {
        w: W,
        h: H,
        x: Math.round(pick.x0 / f),
        y: Math.round(pick.y0 / f),
        bw: Math.round((pick.x1 - pick.x0 + 1) / f),
        bh: Math.round((pick.y1 - pick.y0 + 1) / f),
        by,
      }
    : { w: W, h: H, x: 0, y: 0, bw: W, bh: H, by: 'canvas' };
  boxCache.set(key, out);
  return out;
}

/** Absolute path for an allowed id, or null. */
export function resolveGalleryFile(id: string): string | null {
  return buildGallery().files.get(id) ?? null;
}

/* ---------------------------------------------------------------- mixer -- */

/** Group order and z-index, from public/v2-assets/character/kit/index.json. */
export const MIXER_GROUPS = [
  { id: 'base', label: 'Base', z: 10, allowEmpty: false },
  { id: 'shoes', label: 'Shoes', z: 12, allowEmpty: false },
  { id: 'bottom', label: 'Bottom', z: 14, allowEmpty: false },
  { id: 'top', label: 'Top', z: 16, allowEmpty: false },
  { id: 'hair', label: 'Hair', z: 20, allowEmpty: true },
  { id: 'mustache', label: 'Mustache', z: 24, allowEmpty: false },
  { id: 'beard', label: 'Beard', z: 25, allowEmpty: false },
  { id: 'eyewear', label: 'Eyewear', z: 30, allowEmpty: false },
] as const;

export type MixerGroupId = (typeof MIXER_GROUPS)[number]['id'];

export interface MixerLayer {
  id: string;
  /** 535 x 1809 */
  x1: string;
  /** 1070 x 3618 */
  x2: string;
}

const KIT_URL = '/v2-assets/character/kit/';
// base-v5 moved to the archive (Dec 2026); the mixer shows the kept v7 pair
const MIXER_BASES = ['base-v7-bare', 'base-v7-hero'];

/** Kit layers in public/, grouped by file-name prefix. Read-only. */
export function buildMixer(presetIds: string[]): {
  layers: Record<MixerGroupId, MixerLayer[]>;
  blink: MixerLayer | null;
} {
  let names: string[] = [];
  try {
    names = fs.readdirSync(KIT_PUBLIC);
  } catch {
    /* empty */
  }
  const have = new Set(names);
  const presets = new Set(presetIds);
  const layer = (id: string): MixerLayer => {
    const png = `${KIT_URL}${id}.png`;
    const x1 = have.has(`${id}-1x.webp`) ? `${KIT_URL}${id}-1x.webp` : png;
    const x2 = have.has(`${id}-2x.webp`) ? `${KIT_URL}${id}-2x.webp` : png;
    return { id, x1, x2 };
  };
  const ids = names
    .filter((n) => n.endsWith('.png'))
    .map((n) => n.slice(0, -4))
    .filter((id) => !presets.has(id))
    .sort(collator.compare);

  const layers = Object.fromEntries(MIXER_GROUPS.map((g) => [g.id, [] as MixerLayer[]])) as Record<
    MixerGroupId,
    MixerLayer[]
  >;
  for (const id of ids) {
    const g = MIXER_GROUPS.find((x) => id.startsWith(`${x.id}-`));
    if (!g) continue;
    if (g.id === 'base' && !MIXER_BASES.includes(id)) continue;
    layers[g.id].push(layer(id));
  }
  return { layers, blink: have.has('eyes-closed.png') ? layer('eyes-closed') : null };
}

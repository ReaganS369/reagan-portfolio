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
  /** what the figure wears; null = bases, hair and face pieces (All only) */
  tag: Tag;
}

export type Tag = 'casual' | 'formal' | null;

/**
 * Casual / formal by what is worn (file names checked against the images,
 * 2026-12-15). Formal: leather jacket or coat, suits, blazers, turtleneck
 * blazer, dress shirt, suit trousers, formal shoes, and the looks built on
 * them (creative-director = turtleneck blazer + suit trousers; cool = leather
 * jacket). Casual: Hawaiian, hoodie, studio tee, shorts, jeans, chinos,
 * sandals, sneakers, smart-casual (chinos + sneakers) and the failed
 * Hawaiian kit's clothing. Untagged: bare bases and turnarounds, hair, facial
 * hair, eyewear, blink, body / hand / arm parts.
 */
function tagFor(sourceKey: string, name: string): Tag {
  const n = name.toLowerCase();
  if (sourceKey === 'assests-base') return null;
  if (/^(base|hair|mustache|beard|eyewear|eyes|reference-face)/.test(n)) return null;
  if (/^\d\d-(body|hand|arm|beard|mustache|hair|glasses)/.test(n)) return null;
  if (n.includes('smart-casual')) return 'casual';
  if (/leather|jacket|coat|suit|blazer|turtleneck|dress-shirt|creative-director|formal|^cool/.test(n)) return 'formal';
  if (/hawaiian|hoodie|studio-tee|shorts|sandals|sneakers|jeans|chinos|casual/.test(n)) return 'casual';
  if (sourceKey === 'hawaiian-old' && /^(\d\d-(top|bottom|shoes)|stacked|anchor)/.test(n)) return 'casual';
  if (sourceKey === 'hawaiian' && n.startsWith('anchor')) return 'casual';
  return null;
}

export interface GalleryGroup {
  id: string;
  title: string;
  note: string;
  items: GalleryItem[];
  /** exact duplicates of an image shown earlier, hidden in this group */
  hidden: number;
}

/** Folder labels for the "also at" note. */
const SOURCE_LABEL: Record<string, string> = {
  'assests-base': 'Assests/3D/avatar/base',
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

function listDir(src: Source): { name: string; abs: string; v: number; bytes: number }[] {
  let names: string[];
  try {
    names = fs.readdirSync(src.dir);
  } catch {
    return [];
  }
  return names
    .filter((n) => src.filter(n))
    .sort(collator.compare)
    .flatMap((name) => {
      const abs = path.join(src.dir, name);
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
export function buildGallery(): { groups: GalleryGroup[]; files: Map<string, string> } {
  const files = new Map<string, string>();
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
          tag: tagFor(src.key, f.name),
        };
        firstByHash.set(hash, item);
        items.push(item);
      }
    }
    return { id: g.id, title: g.title, note: g.note, items, hidden };
  });
  return { groups, files };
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
const MIXER_BASES = ['base-v5-bare', 'base-v5-hero', 'base-v7-bare', 'base-v7-hero'];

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

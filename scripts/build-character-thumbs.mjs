/**
 * Bust thumbnails for the hero wardrobe picker → public/v2-assets/_opt/character/.
 *
 *   node scripts/build-character-thumbs.mjs        (needs sharp; SHARP_PATH works too)
 *
 * One per picker outfit (src/config/character.ts OUTFITS — kept in sync below)
 * stacked from the Round 5 kit layers with the default face, and one per
 * visible preset (flattened files). 160 × 200 webp, head and chest crop.
 * Re-run when the kit changes.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
let sharp;
try {
  sharp = require(process.env.SHARP_PATH || 'sharp');
} catch {
  console.error('sharp is not installed: npm i --no-save sharp  (or set SHARP_PATH)');
  process.exit(1);
}

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const KIT = path.join(ROOT, 'public', 'v2-assets', 'character', 'kit');
const OUT = path.join(ROOT, 'public', 'v2-assets', '_opt', 'character');
const index = JSON.parse(fs.readFileSync(path.join(KIT, 'index.json'), 'utf8'));
const z = new Map(index.layers.map((l) => [l.id, l.zIndex]));

const FACE = ['hair-current', 'mustache-medium-v3', 'beard-goatee', 'eyewear-round-clear'];
const OUTFITS = {
  hawaiian: ['top-hawaiian', 'bottom-shorts', 'shoes-sandals'],
  'suit-tie': ['top-suit-tie', 'bottom-suit-trousers', 'shoes-formal'],
  'suit-open': ['top-suit-open', 'bottom-suit-trousers', 'shoes-formal'],
  leather: ['top-leather-jacket', 'bottom-jeans', 'shoes-sneakers'],
  turtleneck: ['top-turtleneck-blazer-collar-v2', 'bottom-suit-trousers', 'shoes-formal'],
  'smart-casual': ['top-dress-shirt-v2', 'bottom-chinos', 'shoes-sneakers'],
  blazer: ['top-blazer', 'bottom-chinos', 'shoes-sneakers'],
  hoodie: ['top-hoodie', 'bottom-jeans', 'shoes-sneakers'],
  'studio-tee': ['top-studio-tee', 'bottom-jeans', 'shoes-sneakers'],
};
const HIDDEN = new Set(['smart-casual', 'formal-suit-open', 'cool', 'creative-director']);
// Face + chest (2× files): x 42..492, y 180..742 of the 535 × 1809 canvas.
const CROP = { left: 85, top: 360, width: 900, height: 1125 };

fs.mkdirSync(OUT, { recursive: true });
const thumb = (buf) => sharp(buf).extract(CROP).resize(160, 200).webp({ quality: 78, effort: 6 });

for (const [id, parts] of Object.entries(OUTFITS)) {
  const ids = ['base-v2', ...parts, ...FACE].sort((a, b) => z.get(a) - z.get(b));
  const file = (lid) => path.join(KIT, `${lid}-2x.webp`);
  const flat = await sharp(file(ids[0])).composite(ids.slice(1).map((lid) => ({ input: file(lid) }))).png().toBuffer();
  await thumb(flat).toFile(path.join(OUT, `outfit-${id}.webp`));
}
for (const p of index.presets) {
  if (HIDDEN.has(p.id)) continue;
  await thumb(await sharp(path.join(KIT, p.files['2x'])).png().toBuffer()).toFile(path.join(OUT, `preset-${p.id}.webp`));
}
console.log(fs.readdirSync(OUT).length, 'thumbnails in', path.relative(ROOT, OUT));

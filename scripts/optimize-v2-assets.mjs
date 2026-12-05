/**
 * Optimised copies of delivered v2 asset slots → public/v2-assets/_opt/.
 *
 *   npm i --no-save sharp
 *   node scripts/optimize-v2-assets.mjs
 *
 * For every image slot in public/v2-assets/manifest.json (+ manifest-v2/v3.json) (not videos, not the
 * OG cards or icons, which must keep their exact format and size) it writes a
 * webp no wider than 2000px at quality 80, and records it in
 * _opt/index.json — src/config/v2Assets.ts serves the copy when it exists. A
 * copy is only kept when it is meaningfully smaller than the original.
 * Re-run after the asset worker delivers or revises slots.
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
const DIR = path.join(ROOT, 'public', 'v2-assets');
const OUT = path.join(DIR, '_opt');
const SKIP = /^(og-|icon-|apple-touch-icon)/;
const MAX_W = 2000;

const read = (f) => (fs.existsSync(path.join(DIR, f)) ? JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')) : { slots: {} });
// manifest-v2.json (round 2) and manifest-v3.json (round 3) are merged over manifest.json, as in src/config/v2Assets.ts.
const manifest = { slots: { ...read('manifest.json').slots, ...read('manifest-v2.json').slots, ...(fs.existsSync(path.join(DIR, 'manifest-v3.json')) ? read('manifest-v3.json').slots : {}) } };
const SKIP_SLOT = /^hero-/; // the hero character ships its own 1x/2x/lqip set
fs.mkdirSync(OUT, { recursive: true });
const index = { files: {} };
let saved = 0;

for (const [slot, entry] of Object.entries(manifest.slots ?? {})) {
  if (SKIP.test(slot) || SKIP_SLOT.test(slot) || !/\.(png|jpe?g|webp)$/i.test(entry.file)) continue;
  const src = path.join(DIR, entry.file);
  if (!fs.existsSync(src)) continue;
  const outName = `${slot}.webp`;
  const dest = path.join(OUT, outName);
  const img = sharp(src);
  const meta = await img.metadata();
  const width = Math.min(meta.width ?? MAX_W, MAX_W);
  const info = await img.resize({ width, withoutEnlargement: true }).webp({ quality: 80, effort: 5 }).toFile(dest);
  const before = fs.statSync(src).size;
  if (info.size < before * 0.9) {
    index.files[slot] = { file: outName, w: info.width, h: info.height, source: entry.file };
    saved += before - info.size;
  } else {
    fs.rmSync(dest); // the original is already as small; serve it
  }
}

fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(index, null, 2) + '\n');
console.log(`${Object.keys(index.files).length} optimised copies, ${(saved / 1024 / 1024).toFixed(2)} MB saved.`);

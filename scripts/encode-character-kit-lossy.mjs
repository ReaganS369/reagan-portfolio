/**
 * Lossy copies of the hero character kit (perf pass 2, Dec 2026).
 *
 *   node scripts/encode-character-kit-lossy.mjs
 *
 * The kit's `-1x.webp` / `-2x.webp` files (public/v2-assets/character/kit,
 * listed in index.json) are LOSSLESS WebP: the base layer alone is 947 KB at
 * 2x. This writes a lossy copy next to each one, `-1x-lossy.webp` and
 * `-2x-lossy.webp`, at the same size and registration (same canvas, same
 * alpha box), and never touches the originals. src/config/character.ts serves
 * the lossy copies (kitFile()).
 *
 * Quality 90 + sharp YUV (smartSubsample), alpha quality 90: compared with
 * the lossless files at 100% and 200% on the face, mustache, glasses, collar
 * and hand edges, the difference is barely visible (faint skin texture at
 * 200%); PSNR over the page colour #1d1010 is >= 50 dB on every tested layer.
 * Phones draw the hero face large (cover fit, ~1500 device px at 3x DPR), so
 * the resolution stays as is: only the encoding changes.
 *
 * A copy that would not be at least 10% smaller is the source's own bytes
 * (some kit files were already lossy).
 *
 * Re-run after the kit gains or revises files (existing copies are skipped
 * unless their source is newer).
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const KIT = path.join(ROOT, 'public', 'v2-assets', 'character', 'kit');
const kit = JSON.parse(fs.readFileSync(path.join(KIT, 'index.json'), 'utf8'));
const OPTS = { quality: 90, alphaQuality: 90, effort: 6, smartSubsample: true };

const entries = [...kit.layers, ...kit.presets];
let before = 0;
let after = 0;
let written = 0;
for (const e of entries) {
  for (const res of ['1x', '2x']) {
    const src = e.files?.[res];
    if (!src) continue;
    if (!src.endsWith(`-${res}.webp`)) throw new Error(`unexpected kit file name: ${src}`);
    const dst = src.replace(/\.webp$/, '-lossy.webp');
    const s = path.join(KIT, src);
    const d = path.join(KIT, dst);
    if (!fs.existsSync(s)) throw new Error(`missing ${src}`);
    if (!fs.existsSync(d) || fs.statSync(d).mtimeMs < fs.statSync(s).mtimeMs) {
      const buf = await sharp(s).webp(OPTS).toBuffer();
      // Already-lossy sources barely shrink: keep their exact bytes instead
      // (a second lossy pass would only add loss).
      fs.writeFileSync(d, buf.length < fs.statSync(s).size * 0.9 ? buf : fs.readFileSync(s));
      written++;
    }
    before += fs.statSync(s).size;
    after += fs.statSync(d).size;
  }
}
console.log(`${written} written · ${(before / 1048576).toFixed(1)} MB lossless -> ${(after / 1048576).toFixed(1)} MB lossy`);

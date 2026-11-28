/**
 * Upload an HLS folder (from scripts/encode-hls.mjs) to Supabase Storage.
 *
 *   node scripts/upload-hls.mjs <localDir> <bucketPrefix>
 *   e.g. node scripts/upload-hls.mjs ./out/intro-hls videos/intro-hls
 *
 * Segments are uploaded with a 1-year cache lifetime so the browser/CDN never
 * re-downloads them. Re-encodes should go to a NEW prefix (e.g. intro-hls-v2)
 * rather than overwriting, or returning visitors may see stale chunks.
 *
 * Reads NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY from env
 * (run with `node --env-file=.env.local ...`).
 */
import { createClient } from '@supabase/supabase-js';
import fs from 'node:fs';
import path from 'node:path';

const BUCKET = 'nngtw-assets';
const [localDir, prefix] = process.argv.slice(2);
if (!localDir || !prefix) {
  console.error('usage: node --env-file=.env.local scripts/upload-hls.mjs <localDir> <bucketPrefix>');
  process.exit(1);
}

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    return d.isDirectory() ? walk(p) : [p];
  });
}

const TYPES = { '.m3u8': 'application/vnd.apple.mpegurl', '.ts': 'video/mp2t' };

for (const file of walk(localDir)) {
  const rel = path.relative(localDir, file).replace(/\\/g, '/');
  const key = `${prefix}/${rel}`;
  const { error } = await supabase.storage.from(BUCKET).upload(key, fs.readFileSync(file), {
    contentType: TYPES[path.extname(file)] ?? 'application/octet-stream',
    cacheControl: '31536000',
    upsert: true,
  });
  console.log(error ? `FAIL ${key}: ${error.message}` : `ok   ${key}`);
  if (error) process.exitCode = 1;
}

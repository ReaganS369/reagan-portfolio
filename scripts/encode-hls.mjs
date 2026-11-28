/**
 * Chunk a video into an adaptive HLS ladder (1080p / 720p / 480p) for hls.js.
 *
 *   node scripts/encode-hls.mjs <input.mp4> <outDir>
 *
 * Output: <outDir>/master.m3u8 + <outDir>/v{0,1,2}/{index.m3u8, seg_XXX.ts}
 * Upload the whole folder with scripts/upload-hls.mjs.
 *
 * Why: instead of downloading one big MP4 before anything can play, the player
 * fetches ~1s chunks and starts after the first one, picking a quality that
 * suits the visitor's connection (ABR). Audio is dropped — every site video
 * plays muted.
 *
 * Needs ffmpeg on PATH, or set FFMPEG=<path to ffmpeg.exe>.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const [input, outDir] = process.argv.slice(2);
if (!input || !outDir) {
  console.error('usage: node scripts/encode-hls.mjs <input.mp4> <outDir>');
  process.exit(1);
}

const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const FPS = Number(process.env.FPS || 24);
const SEGMENT_SECONDS = 1;

/** height, video bitrate, max rate, buffer */
const LADDER = [
  { h: 1080, b: '3000k', max: '3600k', buf: '6000k' },
  { h: 720, b: '1600k', max: '1900k', buf: '3200k' },
  { h: 480, b: '750k', max: '900k', buf: '1500k' },
];

fs.mkdirSync(outDir, { recursive: true });

const split = `[0:v]split=${LADDER.length}${LADDER.map((_, i) => `[s${i}]`).join('')}`;
const scales = LADDER.map((r, i) => `[s${i}]scale=-2:${r.h}:flags=lanczos[o${i}]`);

const args = [
  '-y',
  '-i', input,
  '-filter_complex', [split, ...scales].join(';'),
];

LADDER.forEach((r, i) => {
  args.push(
    '-map', `[o${i}]`,
    `-c:v:${i}`, 'libx264',
    `-b:v:${i}`, r.b,
    `-maxrate:v:${i}`, r.max,
    `-bufsize:v:${i}`, r.buf,
  );
});

args.push(
  '-an',
  '-preset', 'slow',
  '-profile:v', 'high',
  '-pix_fmt', 'yuv420p',
  // Keyframe at every segment boundary so chunks are independently decodable
  // and quality switches are seamless.
  '-g', String(FPS * SEGMENT_SECONDS),
  '-keyint_min', String(FPS * SEGMENT_SECONDS),
  '-sc_threshold', '0',
  '-f', 'hls',
  '-hls_time', String(SEGMENT_SECONDS),
  '-hls_playlist_type', 'vod',
  '-hls_flags', 'independent_segments',
  '-hls_segment_filename', path.join(outDir, 'v%v', 'seg_%03d.ts'),
  '-master_pl_name', 'master.m3u8',
  '-var_stream_map', LADDER.map((_, i) => `v:${i}`).join(' '),
  path.join(outDir, 'v%v', 'index.m3u8'),
);

const res = spawnSync(FFMPEG, args, { stdio: 'inherit' });
if (res.status !== 0) process.exit(res.status ?? 1);

// On Windows ffmpeg writes "v0\index.m3u8" into the master playlist; URLs
// need forward slashes.
const master = path.join(outDir, 'master.m3u8');
fs.writeFileSync(master, fs.readFileSync(master, 'utf8').replace(/\\/g, '/'));
console.log(`HLS ladder written to ${outDir}`);

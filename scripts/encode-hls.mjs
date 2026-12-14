/**
 * Chunk a video into an adaptive HLS ladder for hls.js / native HLS.
 *
 *   node scripts/encode-hls.mjs <input.mp4> <outDir>
 *
 * Output (fMP4 / CMAF, 1s segments, keyframe at every segment start):
 *   <outDir>/master.m3u8
 *   <outDir>/<rendition>/{index.m3u8, init.mp4, seg_XXX.m4s}
 *
 * Renditions: H.264 1080p / 720p / 480p (plays everywhere) plus AV1 720p /
 * 480p (about half the bytes for the same picture). The master playlist lists
 * every rendition with its CODECS, so players keep only what the browser can
 * decode (MediaSource.isTypeSupported / Safari's own check) and fall back to
 * H.264 otherwise. Upload the folder with scripts/upload-hls.mjs, to a NEW
 * prefix each time (segments are cached for a year).
 *
 * Audio is dropped: every site video plays muted.
 *
 * Needs an ffmpeg with libx264 + libaom (e.g. a gyan.dev "full" build). Set
 * FFMPEG=<path to ffmpeg.exe> if it is not on PATH.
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
const GOP = FPS * SEGMENT_SECONDS;

/**
 * Ordered best first. `bandwidth` is the peak bitrate advertised in the master
 * playlist (what hls.js's ABR compares the measured bandwidth against).
 * AV1 bitrates were tuned to match the H.264 rung's VMAF against the source.
 */
const LADDER = [
  { id: 'h264-1080', codec: 'h264', h: 1080, w: 1920, b: '3000k', max: '3600k', buf: '6000k', level: '4.0', codecs: 'avc1.640028' },
  { id: 'av1-720', codec: 'av1', h: 720, w: 1280, b: '800k', max: '1000k', codecs: 'av01.0.04M.08' },
  { id: 'h264-720', codec: 'h264', h: 720, w: 1280, b: '1600k', max: '1900k', buf: '3200k', level: '3.1', codecs: 'avc1.64001f' },
  { id: 'av1-480', codec: 'av1', h: 480, w: 854, b: '380k', max: '480k', codecs: 'av01.0.04M.08' },
  { id: 'h264-480', codec: 'h264', h: 480, w: 854, b: '750k', max: '900k', buf: '1500k', level: '3.0', codecs: 'avc1.64001e' },
];

const only = process.env.ONLY?.split(',');

// Runs inside the rendition's folder: older ffmpeg builds write the fMP4 init
// segment to the working directory, not next to the playlist.
function run(args, cwd) {
  const res = spawnSync(FFMPEG, ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: 'inherit', cwd });
  if (res.status !== 0) process.exit(res.status ?? 1);
}

function hlsOut() {
  return [
    '-f', 'hls',
    '-hls_time', String(SEGMENT_SECONDS),
    '-hls_playlist_type', 'vod',
    '-hls_segment_type', 'fmp4',
    '-hls_fmp4_init_filename', 'init.mp4',
    '-hls_flags', 'independent_segments',
    '-hls_segment_filename', 'seg_%03d.m4s',
    'index.m3u8',
  ];
}

fs.mkdirSync(outDir, { recursive: true });

for (const r of LADDER) {
  if (only && !only.includes(r.id)) continue;
  const dir = path.join(outDir, r.id);
  fs.mkdirSync(dir, { recursive: true });
  const common = [
    '-i', path.resolve(input),
    '-an',
    '-vf', `scale=${r.w}:${r.h}:flags=lanczos,format=yuv420p`,
    // Keyframe at every segment boundary so each chunk decodes on its own and
    // quality switches are seamless.
    '-g', String(GOP),
    '-keyint_min', String(GOP),
  ];
  console.log(`encoding ${r.id}…`);
  if (r.codec === 'h264') {
    run([
      ...common,
      '-c:v', 'libx264', '-preset', 'slow', '-profile:v', 'high', '-level', r.level,
      '-b:v', r.b, '-maxrate', r.max, '-bufsize', r.buf,
      '-sc_threshold', '0',
      ...hlsOut(),
    ], dir);
  } else {
    // Two-pass libaom: slow, but the clip is a few seconds long and the
    // result is cached for a year.
    const log = '2pass';
    const av1 = [
      '-c:v', 'libaom-av1', '-cpu-used', '3', '-row-mt', '1', '-tiles', '2x1',
      '-b:v', r.b, '-maxrate', r.max,
      '-passlogfile', log,
    ];
    run([...common, ...av1, '-pass', '1', '-f', 'null', process.platform === 'win32' ? 'NUL' : '/dev/null'], dir);
    run([...common, ...av1, '-pass', '2', ...hlsOut()], dir);
    for (const f of fs.readdirSync(dir)) {
      if (f.startsWith('2pass')) fs.rmSync(path.join(dir, f));
    }
  }
}

// Master playlist, written by hand so every rendition carries CODECS and the
// real peak bitrate of its chunks.
const lines = ['#EXTM3U', '#EXT-X-VERSION:7', '#EXT-X-INDEPENDENT-SEGMENTS', ''];
for (const r of LADDER) {
  const dir = path.join(outDir, r.id);
  if (!fs.existsSync(path.join(dir, 'index.m3u8'))) continue;
  const playlist = fs.readFileSync(path.join(dir, 'index.m3u8'), 'utf8');
  const durations = [...playlist.matchAll(/#EXTINF:([\d.]+)/g)].map((m) => Number(m[1]));
  const sizes = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.m4s'))
    .sort()
    .map((f) => fs.statSync(path.join(dir, f)).size);
  const total = sizes.reduce((a, b) => a + b, 0) + fs.statSync(path.join(dir, 'init.mp4')).size;
  const seconds = durations.reduce((a, b) => a + b, 0);
  const peak = Math.max(...sizes.map((s, i) => (s * 8) / (durations[i] || SEGMENT_SECONDS)));
  const avg = (total * 8) / seconds;
  lines.push(
    `#EXT-X-STREAM-INF:BANDWIDTH=${Math.round(peak)},AVERAGE-BANDWIDTH=${Math.round(avg)},RESOLUTION=${r.w}x${r.h},FRAME-RATE=${FPS.toFixed(3)},CODECS="${r.codecs}"`,
    `${r.id}/index.m3u8`,
    '',
  );
  console.log(`${r.id}: ${(total / 1024).toFixed(0)} KB total, first chunk ${((sizes[0] ?? 0) / 1024).toFixed(0)} KB, peak ${(peak / 1000).toFixed(0)} kbps`);
}
fs.writeFileSync(path.join(outDir, 'master.m3u8'), lines.join('\n'));
console.log(`HLS ladder written to ${outDir}`);

/** @format */

/**
 * Dev-only image route for /avatar-gallery.
 *
 *   GET /api/avatar-gallery?f=<id>          the original file, streamed
 *   GET /api/avatar-gallery?f=<id>&w=320    a WebP thumbnail (320 or 640 wide)
 *   GET /api/avatar-gallery?f=<id>&box=1    JSON: canvas size + the figure's
 *                                           bounding box (reference overlay)
 *
 * `f` must be an id from the gallery's allow-list (src/features/avatar-gallery
 * /manifest.ts); anything else, and every request in production, is a 404.
 * The path never comes from the request, so there is no traversal to guard.
 */
import fs from 'node:fs';
import { Readable } from 'node:stream';
import { figureBox, resolveGalleryFile } from '@/design/archive/avatar-2026-12/src/features/avatar-gallery/manifest';

const THUMB_WIDTHS = new Set([320, 640]);
const thumbCache = new Map<string, Buffer>();
const THUMB_CACHE_MAX = 400;

function notFound() {
  return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
}

export async function GET(request: Request) {
  if (process.env.NODE_ENV === 'production') return notFound();

  const url = new URL(request.url);
  const id = url.searchParams.get('f') ?? '';
  const abs = id ? resolveGalleryFile(id) : null;
  if (!abs) return notFound();

  let stat: fs.Stats;
  try {
    stat = fs.statSync(abs);
  } catch {
    return notFound();
  }
  const cache = 'private, max-age=3600';
  const w = Number(url.searchParams.get('w'));

  if (url.searchParams.get('box') === '1') {
    return Response.json(await figureBox(abs), { headers: { 'Cache-Control': cache } });
  }

  if (THUMB_WIDTHS.has(w)) {
    const key = `${abs}|${stat.mtimeMs}|${w}`;
    let buf = thumbCache.get(key);
    if (!buf) {
      const sharp = (await import('sharp')).default;
      buf = await sharp(abs).resize({ width: w, withoutEnlargement: true }).webp({ quality: 78 }).toBuffer();
      if (thumbCache.size >= THUMB_CACHE_MAX) {
        const first = thumbCache.keys().next().value;
        if (first) thumbCache.delete(first);
      }
      thumbCache.set(key, buf);
    }
    return new Response(new Uint8Array(buf), {
      headers: { 'Content-Type': 'image/webp', 'Content-Length': String(buf.length), 'Cache-Control': cache },
    });
  }

  const stream = Readable.toWeb(fs.createReadStream(abs)) as ReadableStream<Uint8Array>;
  return new Response(stream, {
    headers: { 'Content-Type': 'image/png', 'Content-Length': String(stat.size), 'Cache-Control': cache },
  });
}

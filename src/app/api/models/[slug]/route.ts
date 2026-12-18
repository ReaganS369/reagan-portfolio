/** @format */

import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import { getRemoteStorageUrl, USE_LOCAL_MEDIA } from '@/src/lib/storage';

/**
 * The allow-list: only these slugs are ever proxied. Add new models here.
 * human-heart-opt-v2.glb is the compressed copy (Dec 2026, 2.9 MB): 2K WebP
 * textures (colour q90, roughness as greyscale q90, normal map near-lossless,
 * which keeps the close-up surface detail) + quantized geometry. The 9 MB
 * original `models/human-heart.glb` stays in the bucket as the backup. To
 * swap a model, upload a NEW object name and change it here (the cache below
 * is keyed by path, so the new file is fetched at once).
 */
const MODEL_PATHS: Readonly<Record<string, string>> = Object.freeze({
  // The fixed bake (Dec 2026) in three texture tiers, quantized, no decoder:
  // the page picks one at load by connection and device (textureUpgrade.ts),
  // and the -1k / -2k maps upgrade it in place later. human-heart-opt-v2.glb
  // stays in _files, unused.
  'human-heart': 'models/human-heart-fixed-1k-v1.glb',
  'human-heart-512': 'models/human-heart-fixed-512-v1.glb',
  'human-heart-2k': 'models/human-heart-fixed-2k-v1.glb',
  'human-heart-1k-color': 'models/human-heart-fixed-1k-color-v1.webp',
  'human-heart-1k-mr': 'models/human-heart-fixed-1k-mr-v1.webp',
  'human-heart-1k-normal': 'models/human-heart-fixed-1k-normal-v1.webp',
  'human-heart-2k-color': 'models/human-heart-fixed-2k-color-v1.webp',
  'human-heart-2k-mr': 'models/human-heart-fixed-2k-mr-v1.webp',
  'human-heart-2k-normal': 'models/human-heart-fixed-2k-normal-v1.webp',
  // Light web versions for the lazy viewers on 3D build pages (Dec 2026):
  // quantized geometry only (KHR_mesh_quantization), so the loader needs no
  // decoder or WASM. Local copies in _files/ only: not in Storage (no uploads).
  'kangla-sha': 'models/kangla-sha-light-v1.glb',
  nongin: 'models/nongin-v1.glb',
  'rat-anatomy': 'models/rat-anatomy-v1.glb',
  'electro-cycle': 'models/electro-cycle-v1.glb',
});

/**
 * Local copies (v3): the GLB is read from ./_files/<file name> next to this
 * route (a private folder: never served as a page or a public file), so a
 * model view costs no Supabase egress. next.config.ts traces _files/ into the
 * route's server bundle (outputFileTracingIncludes). With
 * NEXT_PUBLIC_MEDIA_SOURCE=supabase, or if the local file is missing, the
 * route fetches Storage as before.
 */
const LOCAL_DIR = path.join(process.cwd(), 'src', 'app', 'api', 'models', '_files');

const SLUG_RE = /^[a-z0-9-]{1,64}$/;

// Simple XOR mask so any file saved from DevTools Network is unreadable by
// Blender / 3D viewers without the client-side unmask step.
const XOR_KEY = [0x52, 0x45, 0x41, 0x47, 0x41, 0x4e, 0x33, 0x44];

/* ---------------------------------------------------------
   Server-side cache: the scrambled bytes, per storage path, in memory
--------------------------------------------------------- */

/** How long a cached model is served before it is read again. */
const REVALIDATE_MS = 24 * 60 * 60 * 1000;
/** A single file bigger than this is streamed through but never kept. */
const MAX_ENTRY_BYTES = 32 * 1024 * 1024;
/** Chunk size when streaming a cached model out. */
const CHUNK = 64 * 1024;

type Entry = { bytes: Uint8Array; at: number; source: 'local' | 'storage' };
const cache = new Map<string, Entry>();
/** One upstream fetch per file at a time; later requests wait for it. */
const inflight = new Map<string, Promise<Entry | null>>();

/** XOR-masks `chunk` in place; `offset` is its position in the whole file. */
function mask(chunk: Uint8Array, offset: number) {
  for (let i = 0; i < chunk.length; i++) chunk[i] ^= XOR_KEY[(offset + i) % XOR_KEY.length];
  return chunk;
}

/** The raw model: the local copy, else Storage. */
async function readRaw(storagePath: string): Promise<{ raw: Uint8Array; source: Entry['source'] } | null> {
  if (USE_LOCAL_MEDIA) {
    try {
      return { raw: new Uint8Array(await readFile(path.join(LOCAL_DIR, path.basename(storagePath)))), source: 'local' };
    } catch {
      // No local copy: fall through to Storage.
    }
  }
  // The app's own Map is the cache: Next's fetch Data Cache won't keep items
  // over 2 MB, so the upstream fetch itself is left uncached.
  const upstream = await fetch(getRemoteStorageUrl(storagePath), { cache: 'no-store' });
  if (!upstream.ok) return null;
  return { raw: new Uint8Array(await upstream.arrayBuffer()), source: 'storage' };
}

/** Reads the model, masks it, and caches it (if small enough). */
async function load(storagePath: string): Promise<Entry | null> {
  const read = await readRaw(storagePath);
  if (!read) return null;
  const bytes = mask(read.raw, 0);
  const entry: Entry = { bytes, at: Date.now(), source: read.source };
  if (bytes.byteLength <= MAX_ENTRY_BYTES) cache.set(storagePath, entry);
  return entry;
}

async function getModel(storagePath: string): Promise<Entry | null> {
  const hit = cache.get(storagePath);
  if (hit && Date.now() - hit.at < REVALIDATE_MS) return hit;

  let pending = inflight.get(storagePath);
  if (!pending) {
    pending = load(storagePath)
      .catch(() => null)
      .finally(() => inflight.delete(storagePath));
    inflight.set(storagePath, pending);
  }
  // A failed refresh keeps serving the stale copy rather than erroring.
  return (await pending) ?? hit ?? null;
}

/** Streams a cached buffer out in small chunks, so bytes start flowing at once. */
function streamOf(bytes: Uint8Array) {
  let pos = 0;
  return new ReadableStream<Uint8Array>({
    pull(controller) {
      if (pos >= bytes.byteLength) {
        controller.close();
        return;
      }
      const end = Math.min(bytes.byteLength, pos + CHUNK);
      // A copy, so nothing downstream can touch the cached buffer.
      controller.enqueue(bytes.slice(pos, end));
      pos = end;
    },
  });
}

/**
 * Same-origin obfuscated proxy for 3D model binaries so raw Supabase Storage
 * URLs are hidden, direct opens return 403, and saved responses are scrambled.
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const storagePath = SLUG_RE.test(slug) && Object.hasOwn(MODEL_PATHS, slug) ? MODEL_PATHS[slug] : undefined;
  if (!storagePath) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const fetchSite = request.headers.get('sec-fetch-site');
  const fetchDest = request.headers.get('sec-fetch-dest');
  const referer = request.headers.get('referer');
  const host = request.headers.get('host');

  const isSameOriginReferer =
    referer && host ? new URL(referer).host === host : false;
  const isDirectDocumentNav = fetchDest === 'document';

  if (
    isDirectDocumentNav ||
    (fetchSite && fetchSite !== 'same-origin') ||
    (!fetchSite && !isSameOriginReferer)
  ) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const model = await getModel(storagePath);
  if (!model) {
    return NextResponse.json({ error: 'Upstream unavailable' }, { status: 502 });
  }

  return new NextResponse(streamOf(model.bytes), {
    status: 200,
    headers: {
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': 'inline',
      // Lets the viewer show real download progress.
      'Content-Length': String(model.bytes.byteLength),
      // The browser may keep its (scrambled) copy for 30 days (HEART_MODEL_URL's
      // ?v= changes when the file does); shared caches and CDNs may not, so
      // the same-site check runs on every fresh fetch.
      'Cache-Control': 'private, max-age=2592000, immutable',
      Vary: 'Sec-Fetch-Site, Referer',
      'X-Content-Type-Options': 'nosniff',
      // Where the bytes came from (local copy or Storage), for checking.
      'X-Model-Source': model.source,
    },
  });
}

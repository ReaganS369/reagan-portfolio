/** @format */

import { NextRequest, NextResponse } from 'next/server';
import { getStorageUrl } from '@/src/lib/storage';

/** The allow-list: only these slugs are ever proxied. Add new models here. */
const MODEL_PATHS: Readonly<Record<string, string>> = Object.freeze({
  'human-heart': 'models/human-heart.glb',
});

const SLUG_RE = /^[a-z0-9-]{1,64}$/;

// Simple XOR mask so any file saved from DevTools Network is unreadable by
// Blender / 3D viewers without the client-side unmask step.
const XOR_KEY = [0x52, 0x45, 0x41, 0x47, 0x41, 0x4e, 0x33, 0x44];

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

  const upstream = await fetch(getStorageUrl(storagePath), {
    cache: 'no-store',
  });

  if (!upstream.ok) {
    return NextResponse.json({ error: 'Upstream unavailable' }, { status: 502 });
  }

  const raw = new Uint8Array(await upstream.arrayBuffer());
  for (let i = 0; i < raw.length; i++) {
    raw[i] ^= XOR_KEY[i % XOR_KEY.length];
  }

  return new NextResponse(raw, {
    status: 200,
    headers: {
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': 'inline',
      // The browser may keep its (scrambled) copy for a week; shared caches
      // and CDNs may not, so the same-site check runs on every fresh fetch.
      'Cache-Control': 'private, max-age=604800',
      Vary: 'Sec-Fetch-Site, Referer',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

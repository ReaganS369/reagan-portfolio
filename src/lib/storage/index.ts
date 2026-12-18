/** @format */

import { LOCAL_MEDIA_FILES } from './localMedia.generated';

const STORAGE_BUCKET = 'nngtw-assets';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;

/* ---------------------------------------------------------
   Local mirror (v3, Dec 2026)
   The heavy files every visit used to pull from Supabase Storage (intro
   splash HLS, Journey scrub video, project screenshots, portrait, role
   icons) are mirrored in public/media/ under the same bucket paths, so
   visits and test loads stop eating the free plan's 5 GB egress. Any path
   in LOCAL_MEDIA_FILES (or a folder holding such files) resolves to /media;
   everything else (CV, APKs, CMS uploads) still comes from Storage.

   THE SWITCH: set NEXT_PUBLIC_MEDIA_SOURCE=supabase (env, then rebuild /
   restart dev) to serve every file from Supabase again, exactly as before.
   The heart model proxy (src/app/api/models) follows the same switch.
--------------------------------------------------------- */

/** false when NEXT_PUBLIC_MEDIA_SOURCE=supabase. */
export const USE_LOCAL_MEDIA = process.env.NEXT_PUBLIC_MEDIA_SOURCE !== 'supabase';

export const LOCAL_MEDIA_BASE = '/media';

const LOCAL_FILES = new Set(LOCAL_MEDIA_FILES);
const LOCAL_DIRS = new Set(
  LOCAL_MEDIA_FILES.flatMap((f) => {
    const parts = f.split('/');
    return parts.slice(1).map((_, i) => parts.slice(0, i + 1).join('/'));
  }),
);

function decodePath(p: string) {
  try {
    return decodeURIComponent(p);
  } catch {
    return p;
  }
}

/** True when `path` (a bucket path, raw or URL-encoded) is mirrored locally. */
export function isLocalMedia(path: string) {
  if (!USE_LOCAL_MEDIA) return false;
  const p = decodePath(path).replace(/\/+$/, '');
  return LOCAL_FILES.has(p) || LOCAL_DIRS.has(p);
}

/**
 * URL for a bucket object: /media/<path> when mirrored locally (see above),
 * else the public Supabase Storage URL. The upload/delete helpers that used
 * to live here moved to the nngtw-admin app (src/modules/portfolio/services/
 * assets.service.ts there).
 */
export function getStorageUrl(path: string) {
  if (isLocalMedia(path)) return `${LOCAL_MEDIA_BASE}/${path.replace(/\/+$/, '')}`;
  return `${SUPABASE_URL}/storage/v1/object/public/${STORAGE_BUCKET}/${path}`;
}

/** Always the Supabase Storage URL, ignoring the local mirror. */
export function getRemoteStorageUrl(path: string) {
  return `${SUPABASE_URL}/storage/v1/object/public/${STORAGE_BUCKET}/${path}`;
}

/**
 * A project asset (screenshots, logos, thumbnails, APKs) — stored in the
 * bucket under `projects/` with the same folder layout the repo's old
 * `public/Projects/` used, e.g. projectAssetUrl('KS/Menu.png'). Segments are
 * URL-encoded because many filenames contain spaces.
 */
export function projectAssetUrl(relativePath: string) {
  const encoded = relativePath.split('/').map(encodeURIComponent).join('/');
  return getStorageUrl(`projects/${encoded}`);
}

/**
 * The CV/resume PDF — the single file every CV link on the site opens (hero
 * CV ribbon, Origin page, contact "Resume" button, footer). To update the CV,
 * re-upload this object in Supabase Storage; no code change needed. It is
 * served with a short (5 min) cache so a re-upload shows up quickly. Not
 * mirrored locally (opened on click only).
 */
export const RESUME_STORAGE_PATH = 'resume/reagan_sagolsem_cv.pdf';
export const RESUME_URL = getStorageUrl(RESUME_STORAGE_PATH);

/**
 * Interactive 3D models. The GLB itself is never public: the same-origin
 * proxy at /api/models/<slug> serves it XOR-masked, reading the local copy in
 * src/app/api/models/_files/ (or Storage `models/` with the switch above).
 */
export const HEART_MODEL_PATH = 'models/human-heart-opt-v2.glb';
// ?v= busts the browser's week-long cache when the served file changes
// (the route ignores the query); bump it with the route's allow-list.
export const HEART_MODEL_URL = '/api/models/human-heart?v=3';
/**
 * The heart in three texture tiers (textureUpgrade.ts picks one at load; the
 * maps upgrade it in place later). 1024 is HEART_MODEL_URL, the default.
 */
export const HEART_TIERS = {
  512: { model: '/api/models/human-heart-512?v=1' },
  1024: {
    model: HEART_MODEL_URL,
    maps: {
      baseColor: '/api/models/human-heart-1k-color?v=1',
      metallicRoughness: '/api/models/human-heart-1k-mr?v=1',
      normal: '/api/models/human-heart-1k-normal?v=1',
    },
  },
  2048: {
    model: '/api/models/human-heart-2k?v=1',
    maps: {
      baseColor: '/api/models/human-heart-2k-color?v=1',
      metallicRoughness: '/api/models/human-heart-2k-mr?v=1',
      normal: '/api/models/human-heart-2k-normal?v=1',
    },
  },
} as const;
export const HEART_MODEL_THUMB_URL = getStorageUrl('models/human-heart-thumb.jpg');

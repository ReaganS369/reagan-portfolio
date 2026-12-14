/** @format */

const STORAGE_BUCKET = 'nngtw-assets';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;

/**
 * URL resolution only. The upload/delete helpers that used to live here
 * (hero role and social link SVG icons) moved to the nngtw-admin app,
 * where they run server-side after a permission check — see
 * `src/modules/portfolio/services/assets.service.ts` there. This file no
 * longer needs a Supabase client at all.
 */
export function getStorageUrl(path: string) {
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
 * served with a short (5 min) cache so a re-upload shows up quickly.
 */
export const RESUME_STORAGE_PATH = 'resume/reagan_sagolsem_cv.pdf';
export const RESUME_URL = getStorageUrl(RESUME_STORAGE_PATH);

/**
 * Interactive 3D models hosted in Supabase Storage (`models/`).
 */
export const HEART_MODEL_PATH = 'models/human-heart-opt-v2.glb';
// ?v= busts the browser's week-long cache when the served file changes
// (the route ignores the query); bump it with the route's allow-list.
export const HEART_MODEL_URL = '/api/models/human-heart?v=2';
export const HEART_MODEL_THUMB_URL = getStorageUrl('models/human-heart-thumb.jpg');

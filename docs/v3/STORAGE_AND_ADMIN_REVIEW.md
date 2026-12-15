# Storage/CDN options + admin review (v3, 2026-12-15)

Boss, this is the morning read. Nothing was signed up for, uploaded or changed anywhere. This file is the only change.

## TL;DR

- **Storage recommendation:** put big files (3D models, game builds, video, APKs, CV) in **Cloudflare R2** behind your own subdomain (example: `assets.nngtw.com`). Egress is free, so it costs **about $0/month at 50, 200 or 1000 GB** for your sizes. Host small game builds (every file under 25 MiB) on **Cloudflare Pages/Workers static assets**, which is also free. List the games on **itch.io** too, as a free extra place people can find them. Keep Supabase only for the database (CMS text, comments, reviews).
- **Top admin changes:** (1) uploads larger than 1 MB currently break, because Server Actions default to a 1 MB body limit and `nngtw-admin/next.config.ts` doesn't raise it. That affects the brain GLB and the 1.1 MB CV. Fix: switch to direct signed uploads. (2) Projects have no CMS and no SEO fields: no meta description, OG image or image alt text. (3) Uploaded files keep Supabase's default 1-hour cache even though their names are already unique. Mark them `immutable` for a year. (4) There's no profile/SEO editor, and the OG image URL is hard-coded to Supabase.

---

## Part 1: Storage and CDN

### Where things stand

- Supabase free plan (project `mmppezzzykbbfiqturvz`, bucket `nngtw-assets`). Last cycle used 28 GB of cached egress against a 5 GB allowance.
- On `v3`, heavy media is mirrored to `public/media` (27 MB), so a normal visit now uses 0 Supabase Storage bytes (see the shared note `speed-hosting-v3.md`). `public/v2-assets` is 165 MB more. The APKs (43 MB + 17 MB), the CV PDF, the OG image and the CMS JSON still come from Supabase.
- **Watch out:** mirroring into `public/` moves the egress onto the web host instead of removing it. On Vercel Hobby that's **100 GB/month of Fast Data Transfer**, and Hobby is for non-commercial use ([Vercel Hobby](https://vercel.com/docs/accounts/plans/hobby), [Vercel pricing](https://vercel.com/pricing)). Games and several GLBs would eat that quickly. This is the main reason to move heavy files to a free-egress bucket now.

### Comparison

Prices are list prices found on 2026-12-15. "Cost" means egress plus storage for about 20 GB stored, **excluding** a plan's base fee unless noted. Visitors are mostly in India/Asia, which matters for Bunny.

| Option | Free tier | Cost at 50 / 200 / 1000 GB egress per month | Max file size | Range requests (video/GLB streaming) | CORS | Custom domain |
|---|---|---|---|---|---|---|
| **Cloudflare R2 + CDN** | 10 GB-month storage, 1M Class A + 10M Class B ops; **egress always free** | **≈ $0.15 / $0.15 / $0.15** (only storage over 10 GB at $0.015/GB; reads stay inside the 10M free ops) | 5 TiB object (multipart). The CDN caches files up to 512 MB on Free/Pro plans | Yes | Yes, per-bucket CORS policy | Yes, and needed: `r2.dev` is rate-limited and can't cache. The zone must be on Cloudflare DNS |
| **Bunny Storage + CDN** | 14-day trial, then pay-as-you-go with a **$1/month minimum** | Standard network (EU/NA $0.01/GB, Asia ≈ $0.03/GB): **$1–1.50 / $2–6 / $10–30**. Volume network ($0.005/GB, fewer PoPs): $1 / $1 / $5. Plus storage $0.01–0.025/GB per region | No practical limit for our sizes (not confirmed in docs) | Yes | Yes (header edge rules) | Yes, free SSL |
| **Backblaze B2 + Cloudflare** | First 10 GB storage free (from memory, verify); egress free up to 3× stored, and free to Cloudflare through the Bandwidth Alliance | **≈ $0.07 / $0.07 / $0.07** ($6.95/TB-month storage; egress through Cloudflare $0) | 10 TB (multipart) | Yes | Yes (bucket CORS rules) | Through a Cloudflare CNAME plus a URL-rewrite rule (B2 paths include `/file/<bucket>/`) |
| **Vercel Blob** | Hobby: 1 GB storage, **10 GB transfer**, then it stops (no overage on Hobby) | Not possible on Hobby above 10 GB. Pro ($20/mo seat) + $0.05/GB transfer: **≤ $22.50 / ≤ $30 / ≤ $70** | Large, multipart (cache limit 512 MB per blob) | Yes | Public blobs readable cross-origin | Only through the Vercel project domain |
| **Supabase Pro** | Free plan: 5 GB cached egress, 50 MB per file | $25/mo base, includes **250 GB cached + 250 GB uncached** per org; then $0.03/GB cached, $0.09/GB uncached: **$25 / $25 / $47.50** (up to $92.50 if uncached) | 500 GB (set in the dashboard; 5 GB per standard upload) | Yes | Yes | Custom domain is a paid add-on |
| **GitHub Pages** | Free; site ≤ 1 GB, **100 GB/month soft bandwidth**, ≤ 100 MB per file (git limit) | $0 / over the soft limit / not allowed (not a CDN for commercial traffic) | 100 MB per file, 1 GB per site | Yes | `Access-Control-Allow-Origin: *` by default (from memory) | Yes |
| **GitHub Releases** | Free; files < 2 GiB, 1000 assets per release, "no limit" on total size or bandwidth | $0 | < 2 GiB | Yes, but downloads redirect to a signed `githubusercontent` URL | **No CORS** on the redirect (from memory), so pages can't `fetch()` it. Good only for download links (APKs) | No |
| **itch.io embeds** | Free hosting; revenue share is optional | $0 / $0 / $0 | ZIP upload; community reports ≈ 1000 files, 200 MB per file and 500 MB per ZIP; limits can be raised by asking | n/a (itch serves the build) | n/a (iframe) | No; the game lives on `*.itch.zone` |
| **Cloudflare Pages / Workers static assets** | Free: 20,000 files per site, unlimited static bandwidth and requests | **$0 / $0 / $0** | **25 MiB per file** (bigger files go to R2) | Yes | Set it in `_headers` | Yes |

### Game builds (Unity/WebGL) and 3D (GLB/KTX2)

| Option | Unity WebGL (`.br`/`.gz` + `Content-Encoding`) | GLB / KTX2 |
|---|---|---|
| **R2** | Good. Store the build pre-compressed and set `Content-Encoding: br` (or `gzip`) and the right `Content-Type` as per-object metadata at upload. Check the live headers with `curl -I`. One public thread needed a URL Transform rule for a build in a subfolder | Very good: range requests, long `immutable` cache, `model/gltf-binary` / `image/ktx2` content types |
| **Bunny** | Good. Edge Rules can add `Content-Encoding` by file extension | Very good |
| **B2 + Cloudflare** | Workable. B2 sets `Content-Encoding` from upload metadata; extra rewrite rules needed | Good |
| **Vercel Blob** | Limited. You set the content type, but per-file `Content-Encoding` control is weak. Build with Gzip + Decompression Fallback | Fine, but transfer is paid |
| **Supabase** | Weak. You can't set `Content-Encoding` per object, so use Decompression Fallback (slower startup, no wasm streaming) | Fine; costs egress |
| **GitHub Pages** | Weak. No custom headers, so it needs Decompression Fallback or an uncompressed build | OK for small files |
| **itch.io** | Easiest. itch handles the headers; SharedArrayBuffer can be turned on per game (experimental, opens in a new tab) | n/a |
| **Cloudflare Pages/Workers** | Good for small builds. Simplest is to build with **Compression: Disabled** and let Cloudflare brotli at the edge; pre-compressed `.br` with a `Content-Encoding` header isn't reliable there (not confirmed, test first). Every file must be ≤ 25 MiB, so big `.data`/`.wasm` files go to R2 | Good when under 25 MiB |

Unity background: the browser decompresses natively only if the server sends a `Content-Encoding` that matches the build's compression. Brotli works only over HTTPS. With "Decompression Fallback" on, Unity adds `.unityweb` and a JS decompressor, which turns off WebAssembly streaming ([Unity: Deploy a Web application](https://docs.unity.com/en-us/engine/current/manual/platform-specific/webgl/building-distribution/deploying)).

### Recommendation

1. **Cloudflare R2 for every heavy file**: GLBs (heart, brain, future models), KTX2 textures, video/HLS, APKs, CV PDF, OG image, big game `.data`/`.wasm`. It's the only option where 1000 GB/month still costs ≈ $0, and it supports range requests, CORS, `Content-Encoding` per object and a custom domain. One condition: `nngtw.com` DNS has to be on Cloudflare (or use a separate domain that is).
2. **Cloudflare Pages/Workers static** for each small web game (the loader, html, js, and any file under 25 MiB), with large build files pulled from R2. Free, and runs on the same account.
3. **itch.io** as a free second home and discovery page for each game. Embed it only where the in-site player isn't worth building.
4. **Supabase stays free for the database** (CMS text, comments, reviews, profile). If the database egress ever grows, Pro at $25 is the next step, not the storage fix.
5. **Skip** Vercel Blob (paid transfer, Hobby stops at 10 GB), GitHub Pages (soft cap, no headers) and Bunny (cheap and good, but R2 is cheaper again at $0 egress, and Asia is $0.03/GB on Bunny Standard). Bunny is the fallback if R2 ever disappoints on speed in India.

### Migration outline (nothing done yet; each step needs your "yes, run")

1. **You:** create a Cloudflare account (if needed), move `nngtw.com` DNS to Cloudflare, create the R2 bucket `nngtw-media`, attach the custom domain `assets.nngtw.com`, and make an R2 API token (keep it in `.env.local` as `R2_ACCESS_KEY_ID` / `R2_SECRET_ACCESS_KEY` and never commit it).
2. Set CORS on the bucket: allow `GET, HEAD` from `https://reagan.nngtw.com`, `https://nngtw.com` and `http://localhost:3000`, exposing `Content-Length, Content-Range, ETag`.
3. Copy the Supabase bucket to R2 with Cloudflare's free Super Slurper, or an `rclone copy` with the same paths, so `projects/AD/AD1.apk` stays `projects/AD/AD1.apk`. Set `Cache-Control: public, max-age=31536000, immutable` and the right `Content-Type` (GLB `model/gltf-binary`, KTX2 `image/ktx2`).
4. Portfolio: `getStorageUrl()` already has one switch (`NEXT_PUBLIC_MEDIA_SOURCE`). Add an `r2` mode that returns `https://assets.nngtw.com/<path>`. Point `src/config/seo.ts` (Person image / OG) at it, along with the CV link and the APK links. Remove `public/media` from the deploy once R2 is live, to protect the host's bandwidth.
5. Admin: add an `R2StorageProvider` next to `SupabaseStorageProvider`. `src/lib/storage/types.ts` was designed for exactly this swap, with no caller changes. Point `PORTFOLIO_BUCKET` uploads at it.
6. Games: one Pages/Workers project per game, or one `games` project with folders; large files in R2 under `games/<slug>/<version>/`. Version folders mean files are never overwritten, so they can be cached for a year.
7. Leave the Supabase bucket read-only for a month as a fallback, then delete the copies (only after your OK).

Sources: [R2 pricing](https://developers.cloudflare.com/r2/pricing/), [R2 public buckets](https://developers.cloudflare.com/r2/buckets/public-buckets/), [R2 limits](https://developers.cloudflare.com/r2/platform/limits/), [R2 + cache](https://developers.cloudflare.com/cache/interaction-cloudflare-products/r2/), [Unity WebGL on R2 thread](https://discussions.unity.com/t/unity-webgl-hosted-on-cloudflare-r2-required-rules/1536002), [Bunny CDN pricing](https://bunny.net/pricing/cdn/), [Bunny docs pricing](https://docs.bunny.net/cdn/pricing), [Bunny storage pricing](https://bunny.net/pricing/storage/), [Backblaze B2 pricing](https://www.backblaze.com/cloud-storage/pricing), [Cloudflare–Backblaze partnership](https://www.cloudflare.com/en-ca/partners/technology-partners/backblaze/), [Vercel Blob pricing](https://vercel.com/docs/vercel-blob/usage-and-pricing), [Vercel pricing](https://vercel.com/pricing), [Supabase egress FAQ](https://supabase.com/kb/faqs/platform/egress-cost), [Supabase egress docs](https://www.supabase.com/docs/guides/platform/manage-your-usage/egress), [Supabase 500 GB uploads](https://supabase.com/blog/storage-500gb-uploads-cheaper-egress-pricing), [Supabase billing](https://supabase.com/docs/guides/platform/billing-on-supabase), [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits), [GitHub releases](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases), [itch.io HTML5 docs](https://itch.io/docs/creators/html5), [itch.io file-limit thread](https://itch.io/t/1257250/need-more-files-for-html5-upload), [Cloudflare Pages limits](https://developers.cloudflare.com/pages/platform/limits/), [Workers limits](https://developers.cloudflare.com/workers/platform/limits/).

Not verified (flagged above as "from memory" or "not confirmed"): B2's 10 GB free storage, Bunny's per-file size limit, Vercel Blob's maximum object size, GitHub Pages' default CORS header, CORS on GitHub Releases downloads, `Content-Encoding` passthrough on Cloudflare Pages, Cloudflare Pages' "unlimited bandwidth" wording, and Vercel Pro's current included transfer (sources disagree). Several Bunny and itch numbers come from third-party or community posts.

---

## Part 2: Admin review (read-only)

Read in `nngtw-admin/src/modules/portfolio`, `src/lib/storage`, `next.config.ts` and `supabase/migrations/0003, 0008`, plus the portfolio's read side. Nothing was changed there.

### How the portfolio content is stored today

| Content | Where it lives | Edited in |
|---|---|---|
| Hero roles, experience, education, social links, skill tree + tools, reviews | Supabase tables (`hero_roles`, `experience`, `education`, `social_links`, `skill_nodes`, `skill_tools`, `reviews`) | nngtw-admin, Portfolio workspace |
| Brain regions + brain GLB | `brain_regions` table; `brain_model` single row holding the storage path; GLB in `nngtw-assets/models/brain/<uuid>.glb` | nngtw-admin |
| CV PDF + CV editor data | `nngtw-assets/resume/reagan_sagolsem_cv.pdf` (upsert, `cacheControl: 300`); editor JSON in the bucket (`cacheControl: 0`) | nngtw-admin |
| Icons (hero roles, social links, brain) | `nngtw-assets/icons/...<uuid>.svg`. Hero roles store a **path**, the others a full **URL** | nngtw-admin |
| **Projects** (text, images, case studies) | **Hard-coded in the portfolio repo**: `src/features/featured-work/data/projectsData.tsx`, `systemstarProjects.ts` | Code only, no CMS |
| **Profile** (name, photo, bio) | `profiles` table, shared with Nngtw; the site takes the **oldest row** | No portfolio editor in the admin |
| Site SEO (title, description, keywords, Person/OG image) | `src/config/seo.ts`; image hard-coded to the Supabase public URL | Code only |

The public site reads the CMS tables with the browser Supabase client on each visit (for example `src/features/hero/api/heroRoles.ts`). Crawlers that don't run JS won't see that text, and every visit makes REST calls (about 34 KB on the homepage).

### What affects SEO and performance

1. **Uploads over 1 MB break.** Every upload is a Server Action taking `FormData`, and Server Actions default to a **1 MB body limit** (`node_modules/next/dist/docs/.../serverActions.md`). `nngtw-admin/next.config.ts` has no `serverActions.bodySizeLimit`, so replacing the brain GLB (several MB) or the CV (1.1 MB today) should fail. Raising the limit won't be enough on Vercel, because functions also cap the request body (about 4.5 MB). This also blocks any future GLB or game uploads.
2. **No SEO fields for projects.** Projects aren't in the CMS, so there's no meta description, OG image, title override or canonical per project. `systemstarProjects.ts` has **no image alt text at all** (0 `alt` entries; `projectsData.tsx` has a few).
3. **No alt text on any CMS image.** The `media_assets` table (migration 0003) has an `alt_text` column, but the portfolio module never uses the media library. It uploads straight to the bucket. The icons are decorative, which is fine, but the profile photo and any future project images need alt text.
4. **Cache headers are too short for unique files.** Icons and GLBs get new UUID names on every upload, yet are stored with Supabase's default `cache-control` (1 hour). They could safely be `public, max-age=31536000, immutable`. Short headers mean repeat visits ask Supabase again, which is egress. The CV at 300 s and the editor JSON at 0 are fine as they are.
5. **No limits on size or format.** Nothing checks the GLB's file size, Draco/meshopt compression or KTX2 textures, so a 40 MB raw export could go live. SVG icons are checked by type only and aren't sanitised. That's a low risk, since they're served from the Supabase domain and used in `<img>`, but worth a sanitise step.
6. **The OG/Person image is a hard-coded Supabase URL** (`src/config/seo.ts`). Crawlers fetch it from Supabase, so it can't be changed from the admin and it breaks if the bucket moves.
7. **Profile is fragile for SEO.** The portfolio picks the oldest `profiles` row because Nngtw shares the table. A dedicated `portfolio_profile` single-row table, edited in the admin, would remove that guesswork.
8. **No cache refresh after edits.** Admin actions only `revalidatePath` their own admin routes. Because the site reads client-side there's nothing to refresh today, but if the reads move server-side (better for SEO), the admin should call a revalidate webhook on the portfolio after each save.
9. **Security note (not SEO):** all repositories use the service-role client and RLS migration 0008 isn't applied (as in memory). Leave it unless you want it on the list.

### Recommended admin changes (for you to approve later)

| # | Change | Where | Why |
|---|---|---|---|
| A1 | Swap Server-Action uploads for **signed direct uploads**: the server checks permission and returns a signed upload URL, then the browser uploads straight to storage (Supabase `createSignedUploadUrl` now, R2 presigned PUT later) | `services/assets.service.ts`, the upload dialogs | Removes the 1 MB / 4.5 MB caps; needed for GLBs and game builds |
| A2 | Upload with `cacheControl: "31536000"` (immutable) for every UUID-named file | `assets.service.ts` (icons, brain GLB) | Fewer repeat requests and less egress |
| A3 | Add a **Projects** module: `projects` table (slug, title, discipline, summary, body sections JSON, cover path, gallery `[{path, alt}]`, `seo_title`, `seo_description`, `og_image_path`, `published`, `sort_order`) | new `src/modules/portfolio/...projects`; the portfolio reads it in `generateMetadata` | Real per-project SEO and alt text; no code deploy for project edits |
| A4 | Add a **Profile & SEO** page: single-row `portfolio_profile` (name, headline, bio, photo path + alt, site meta description, default OG image path, social handle) | new admin page; the portfolio's `seo.ts` and `getProfile()` read it | Ends the oldest-row guess; OG image editable and off the hard-coded Supabase URL |
| A5 | Validation on upload: GLB ≤ 15 MB, must be Draco/meshopt with KTX2 textures (check with `@gltf-transform`); images only WebP/AVIF/JPG/PNG ≤ 2 MB, minimum 1200 px wide for OG (1200×630); sanitise SVG | `assets.service.ts` | Keeps heavy or unsafe files off the live site |
| A6 | Required **alt text** field for every non-decorative image (project gallery, profile photo); optional for icons | A3/A4 forms, schemas | Accessibility + image SEO |
| A7 | After each save, POST to a portfolio revalidate endpoint (secret in env, referred to by name only) | each portfolio action | Instant updates once reads move server-side |
| A8 | Put the storage provider choice behind env (`STORAGE_PROVIDER=supabase\|r2`) using the existing `StorageProvider` interface | `src/lib/storage` | Makes the R2 move a config switch |

Suggested order: **A1 → A2 → A8** (unblocks big files and R2), then **A4 → A3 → A6** (SEO), then **A5, A7**.

Remember the admin is shared with Nngtw. A1, A2, A5 and A8 touch the shared `src/lib/storage` / upload flow, so test the Nngtw media and games modules too.

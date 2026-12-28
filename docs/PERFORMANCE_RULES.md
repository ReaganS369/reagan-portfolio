# Performance rules

Portable: copy this file into any Next.js (App Router) project. Part 1 is generic. The appendix maps it to this repo and records measured scores, so rewrite the appendix when you copy it.

Every change follows these rules. A change that breaks a budget needs a written reason in its commit message, plus a line in the appendix.

## 1. Budgets

Measure on a **production build** (`next build` + `next start`), never on `next dev`. Use Lighthouse mobile (Moto G Power, slow 4G, 4× CPU) and desktop.

| Metric | Budget (mobile) | Budget (desktop) | Hard fail |
|---|---|---|---|
| LCP | ≤ 2.5 s | ≤ 1.2 s | > 4 s |
| CLS | ≤ 0.05 | ≤ 0.05 | > 0.1 |
| INP (field) / TBT (lab) | INP ≤ 200 ms · TBT ≤ 300 ms | TBT ≤ 100 ms | TBT > 600 ms |
| FCP | ≤ 1.8 s | ≤ 0.8 s | > 3 s |
| Lighthouse performance | ≥ 80 on text pages, ≥ 60 on 3D / game pages | ≥ 90 | < 50 |

**Bytes per route (first load, before any interaction):**

| Item | Budget |
|---|---|
| First-load JS, gzipped | ≤ 250 KB text pages · ≤ 350 KB pages with a hero effect |
| One JS chunk | ≤ 150 KB gzipped (three.js and similar go behind `dynamic()`; see §4) |
| CSS, gzipped | ≤ 40 KB per route |
| Hero / LCP image | ≤ 120 KB on phones (AVIF/WebP at the displayed size) |
| Any other image | ≤ 200 KB, lazy, below the fold |
| All images above the fold | ≤ 300 KB on phones |
| Fonts | ≤ 3 preloaded files, ≤ 100 KB total preloaded, WOFF2 only |
| Total page weight on first paint (no scrolling) | ≤ 1.5 MB phones · ≤ 2.5 MB desktop. 3D models and games are not counted, since they never load on first paint (§5) |

## 2. Rendering and the LCP element

- **The LCP element must paint from the server HTML.** Never hide it behind a JS entrance. `motion` / framer `initial={{ opacity: 0 }}` renders `opacity:0` into the HTML, and the element stays invisible until the bundle downloads and hydrates (that cost 8–10 s of mobile LCP here). Put the entrance in **CSS** (`@keyframes` + `animation-fill-mode: backwards`): it plays from the first paint with the same timing. Keep JS animation for things below the fold, on scroll or on interaction.
- **Static first, client islands second.** Pages are Server Components. `'use client'` goes on the smallest leaf that needs state or effects, never on a whole section to animate a heading.
- **A client-only subtree needs a same-shape fallback.** When a component bails out to client rendering (`useSearchParams` in a static page, `dynamic(..., { ssr: false })`), its `<Suspense>` / `loading` fallback has the same boxes as the real thing: the same heading text, and stand-ins with the real heights. An empty fallback lets the footer jump up and then back down (CLS 0.5+ measured).
- **Reserve every box.** Images, video, canvases and embeds get `width`/`height` or `aspect-ratio`. Late content (banners, notes, toasts) overlays the layout or takes a reserved slot. It never pushes content down.
- **No layout from JS on first paint.** Measure-then-place logic (`useLayoutEffect` sizing) must match the CSS default, so nothing moves.

## 3. Images

- **Use `next/image`**, or for a plain `<img>` (refs, motion components) the optimiser URLs: `optimizedSrc(src, w)` + `optimizedSrcSet(src)` from `src/lib/optimizedImage.ts`. **Never ship a raw PNG/JPG** to an `<img>` that's bigger than it's displayed.
- **Formats:** `images.formats: ['image/avif', 'image/webp']`. SVG stays SVG (the optimiser refuses it).
- **`sizes` must be honest.** Measure the rendered width at 390 and 1440 and write it down (`(max-width: 900px) 80vw, 40vw`). A `sizes` that's too big makes the browser pick a 2× file.
- **LCP image:** `preload` (Next 16 replaced `priority` with `preload`), or `loading="eager"` + `fetchPriority="high"`. Only one per page. Everything else is lazy (the default).
- **Placeholders:** `placeholder="blur"` for static imports. For remote or large images, a ≤1 KB blurred placeholder or a surface-coloured background. Never an empty box that flashes white.
- **Delivered variants:** when an asset pipeline produces `-sm` / `-md` copies, list all of them in `srcSet` with their real widths.
- **Video:** `preload="none"` plus a poster. Autoplay only when in view (IntersectionObserver), and never on data saver. Scrubbed video is all-intra encoded (`-g 1`).

## 4. JavaScript: lazy loading and code splitting

- **Heavy libraries are never in the first-load bundle:** three / R3F / drei, ogl, hls.js, game engines, Supabase / Firebase SDKs, charting, syntax highlighting, markdown. Load them with `dynamic(() => import(...), { ssr: false })` or a lazy `import()` inside the function that needs them (see `getSupabase()`).
- **A client must earn its library.** A cursor trail that only runs with a mouse is imported only when `(hover: hover) and (pointer: fine)` matches. Phones never download it.
- **SDK singletons are lazy getters:** `getX(): Promise<Client>`, which imports on first call and caches the promise. Never `export const client = createClient()` at module scope in code reachable from a layout.
- **No library for one function.** Check `npx next experimental-analyze` before adding a dependency. Prefer the platform (IntersectionObserver, `Intl`, CSS animations, `<dialog>`).
- **Barrel imports:** icon and utility packages go through `optimizePackageImports` (lucide-react, date-fns and framer/motion are automatic in Next 16).
- **Long tasks:** nothing over 50 ms on the main thread during load. Split work with `requestIdleCallback` / `scheduler.yield()`, and move parsing to a worker.
- **Defer non-critical mounts** until after `load` + idle (`whenIdleAfterLoad` in `templates.tsx`). That way the text paints and answers taps first.

## 5. Heavy content: 3D models and web games

These are the biggest risk to the score as the site grows. The rule: **a visitor who doesn't ask for heavy content never pays for it.**

### 3D (three.js / R3F)

1. **Poster first.** The first paint is an image (AVIF/WebP render of the model, ≤ 80 KB) or a styled stage that already has its final size. The canvas replaces it without moving anything. Render the poster **from the live viewer** (same camera, lights and rest pose, transparent background) and pin it to the stage the way the camera scales: with a fixed vertical field of view that means full stage height, centred. Give it a ≤ 1 KB blurred placeholder whose alpha is eroded inside the outline, so it never shows a halo. The viewer skips its intro animation when a poster is shown and fades the poster out after its first drawn frame.
2. **Load on interaction or visibility.** Mount the viewer on tap ("View in 3D"), or when the stage is ≥ 25 % in view **and** the page is idle. A hero viewer that must start by itself waits for its model to arrive, then `load` + **3 s with no long task** + `requestIdleCallback` (`whenQuietAfterLoad`). Mounting at plain `load` + idle still lands the three.js parse (~3 s on a 4× slowed CPU) inside the page's busy first seconds and in TBT. Mouse-over or a tap mounts it at once. A finger scrolling past does not.
3. **One WebGL context per page.** Never two canvases at once. Free the probe context (`WEBGL_lose_context`), and dispose geometry, materials and textures on unmount.
4. **Model files:**
   - geometry: **Meshopt** (`gltf-transform meshopt`) or **Draco**, plus `KHR_mesh_quantization`;
   - textures: **KTX2 / Basis** (`gltf-transform uastc`/`etc1s`, decoded on the GPU), or WebP when KTX2 can't hold the detail. Keep 2K maps only where the camera can zoom in;
   - run `gltf-transform dedup prune` (strip unused data);
   - budget: **≤ 3 MB per model** (≤ 1.5 MB for any model shown on phones), ≤ 100k triangles on phones.
   - The decoder WASM (Draco / Basis / Meshopt) is self-hosted under `/public/decoders/` with a long cache, and loaded only by the viewer.
5. **LOD and tiers:** ship `-lo` and `-hi` models or textures. Phones, `deviceMemory ≤ 4`, `hardwareConcurrency ≤ 4`, data saver or no WebGL2 get the low tier, `dpr ≤ 1.5`, no shadows and no post-processing. Reduced motion means no auto-rotate.
6. **Frame loop on demand:** `frameloop="demand"` (or pause) when nothing moves, when off-screen and when the tab is hidden.
7. **Streaming and cache:** serve models from the app host or CDN with `Cache-Control: immutable` and a versioned URL (`?v=2`). Never from a metered bucket on every view. Show progress with real bytes (`12.4 of 18 MB`), not a spinner.

### Web games

1. **Click-to-play poster.** A game is a poster image + title + size + "Play" button. Nothing of the game (engine, WASM, assets) loads until the click.
2. **Isolated:** each game runs in an `<iframe>` on its own route (`/play/<slug>`) or its own subdomain, with `loading="lazy"`, `sandbox="allow-scripts allow-same-origin allow-pointer-lock"` and an `allow` list. The game's JS never enters the site's bundles.
3. **Never on first load**, never preloaded and never prefetched. `<Link prefetch={false}>` to play routes.
4. **Size caps:** initial download ≤ 10 MB (≤ 5 MB on phones), and the rest streams in during play. Show the size on the button ("Play · 8 MB").
5. **Streaming / CDN:** Unity / Godot builds use Brotli-compressed `.wasm` / `.data` with correct `Content-Encoding` and `Content-Type: application/wasm`, served from a CDN with immutable caching and a versioned path. Never from a metered storage bucket.
6. **Phones:** if the game needs a keyboard or a gamepad, the poster says so and offers the trailer instead of loading the game.
7. **Leaving the game frees it:** unmount the iframe on navigation, and stop audio and the frame loop when hidden.

## 6. Fonts

- `next/font/local`, WOFF2, `display: 'swap'` (the one exception is a face the first-paint loader is drawn in, which uses `block`).
- **Preload at most 3 faces**, only those used above the fold. Every other face gets `preload: false`.
- Variable fonts instead of several weights. Subset to Latin when the content allows it.
- Match fallback metrics (`adjustFontFallback`, the default) so the swap doesn't shift text.
- **The theme's fonts are frozen.** Performance work never swaps a typeface.

## 7. CSS

- `experimental.inlineCss: true` when most visitors are first-time (a portfolio). Measured here: it removed about 1.5 s of render-blocking time on mobile. Re-check the trade-off if the CSS per route goes past ~60 KB gzipped, or if returning visitors become the majority.
- CSS stays per-feature (imported by the component that uses it), so a route only ships what it renders.
- Animate only `transform` and `opacity`. No animated `filter: blur()` on large areas, `box-shadow` or layout properties.

## 8. Caching headers

| Path | Header |
|---|---|
| `/_next/static/**` | Next sets `public, max-age=31536000, immutable` (hashed names) |
| `/media/**`, models, game builds, fonts | `public, max-age=31536000, immutable`. **Never replace a file under the same name**: bump the name or `?v=` |
| Assets still being refined under a fixed name | `max-age=86400, stale-while-revalidate=604800` |
| Optimised images | `images.minimumCacheTTL` ≥ 1 year (the source names are versioned) |
| HTML | Static pages are prerendered. Dynamic data is fetched on the client after paint, or with ISR, never blocking the HTML |

## 9. Third-party scripts

- Default: **none.** Each one needs a written reason and a budget line.
- Use `next/script` with `strategy="lazyOnload"` (analytics) or `afterInteractive`. Never `beforeInteractive` unless the page can't work without it.
- Embeds (YouTube, maps, social) are **lite facades**: a poster image plus a button, and the real iframe only on click (`youtube-nocookie.com`).
- `preconnect` only to an origin used in the first 2 s, at most 2 of them.

## 10. Reduced motion, data saver and low power

- `prefers-reduced-motion: reduce`: CSS entrances fade only (no movement), no parallax, no auto-rotating 3D, no scroll-jacking, no autoplay video. JS motion goes through `<MotionConfig reducedMotion="user">`.
- **Data saver / 2G** (`navigator.connection.saveData`, `effectiveType`): no intro video, no autoplay. 3D and games ask first and show the size.
- **Low power** (`hardwareConcurrency ≤ 2`, `deviceMemory ≤ 2`, or a failed WebGL probe): use the list / poster path, and place its note so it doesn't push content down.
- Pause every `requestAnimationFrame` loop when the tab is hidden or the element is off-screen.

## 11. How to check

Run all of these before finishing any change that touches loading, media, bundles or layout.

```bash
# 1. Production build (keep the dev server's .next/dev untouched)
npx next build
npx next start -p 3005          # stop it afterwards

# 2. Lighthouse, mobile and desktop
npx lighthouse http://localhost:3005/ --only-categories=performance --form-factor=mobile --output=json --output-path=./lh-home-mobile.json --chrome-flags="--headless=new"
npx lighthouse http://localhost:3005/ --only-categories=performance --preset=desktop --output=json --output-path=./lh-home-desktop.json --chrome-flags="--headless=new"
#    Run it on: /, /builds, one 3D project page, /stats, /origin. Run twice; the lab scores vary ±5.

# 3. Bundle analysis (Turbopack, Next 16.1+)
npx next experimental-analyze            # interactive
npx next experimental-analyze --output   # writes .next/diagnostics/analyze

# 4. First-load JS per route (raw bytes of the <script> chunks in the HTML)
curl -s http://localhost:3005/builds | grep -o '/_next/static/chunks/[^"]*\.js' | sort -u
```

**Greps (each should print nothing, or only reviewed exceptions):**

```bash
# heavy libraries imported statically (must be dynamic() / import())
rg -n "^import .* from '(three|@react-three/[a-z]+|ogl|hls\.js[^']*|@supabase/supabase-js)'" src | rg -v "import type"
#   allowed: files only reached through dynamic() (ModelViewer, BodyScene, Ribbons, hls loaders)

# raw <img> without srcSet / next/image
rg -n "<img|motion\.img" src --glob '*.tsx' -A6 | rg -v "srcSet|optimizedSrc|svg"

# the deprecated priority prop (Next 16: use preload)
rg -n "\spriority(=|\s|$)" src --glob '*.tsx'

# JS entrances on above-the-fold content (check each: is it the LCP?)
rg -n "initial=\{\{ ?opacity: 0" src --glob '*.tsx'

# autoplay video without a visibility gate
rg -n "autoPlay" src --glob '*.tsx'

# module-scope SDK clients
rg -n "^export const \w+ = create(Client|Browser)" src
```

**Field data:** after deploying, check CrUX / Vercel Speed Insights for INP and LCP at p75. Lab scores are a guide, and field data is the truth.

---

## Appendix A: this repo

- Optimiser helpers: `src/lib/optimizedImage.ts` (`optimizedSrc`, `optimizedSrcSet`).
- Lazy Supabase: `src/lib/supabase/client.ts` (`getSupabase()`). Every `src/features/*/api` file awaits it.
- Lazy cursor trail: `src/components/effects/RibbonsCursor.tsx` (ogl only with a mouse).
- 3D hero mount after load + idle: `whenIdleAfterLoad` in `src/features/featured-work/components/project/templates.tsx`. The model download still starts at hydration (`prefetchModel`).
- 3D hero poster: `ProjectModel.poster` (projectsData.tsx), `PosterStage` / `PosterArt` / `whenQuietAfterLoad` in `templates.tsx`, the `poster` prop of `ModelViewer`, `.mv-poster*` in `model-viewer.css`. Heart files: `public/media/models/human-heart-poster-v1-{480,960}.{avif,webp}`. Regenerate them (render from the live viewer with reduced motion, crop symmetric about the centre, keep full height) if the camera, lights or model change.
- Home hero first paint (phones and portrait tablets): `FirstStill` in `src/features/character/FirstStill.tsx`, mounted by `HomeHero`. Its known cost: it only applies to the load that plays the intro, because only that load's outfit and mustache are fixed (main formal, curled). Later loads in a session pick both at random on the client, so their art still waits for hydration. Fixing those needs the pick made in the inline script and read by `outfitSplit.ts` `init()`, the mustache included.
- Hero character kit: the kit's `-1x.webp` / `-2x.webp` are lossless masters; the site serves `-1x-lossy.webp` / `-2x-lossy.webp` (q90, `scripts/encode-character-kit-lossy.mjs`, `kitFile()` in `src/config/character.ts`). Re-run the script when the kit changes. Phones draw the face large (cover fit, ~1500 device px at 3× DPR), so phones keep the 2× resolution.
- /stats no-3D path: `LIST_PROBE` (inline script in `BodyExplorerFallback`) gives the static fallback the list layout and the note's real text before first paint; the explorer reads its caps on the first client render (`useSyncExternalStore`).
- CSS entrances (LCP-safe): `src/components/site/page-intro.css` (`.page-intro__reveal`) and `builds-showcase.css` (`.bp-enter`).
- /stats same-shape fallback: `BodyExplorerFallback` in `src/features/body-explorer/components/BodyExplorer.tsx`.
- Caching: `next.config.ts` `headers()` (`/media/**` immutable, `/v2-assets/**` 1 day + SWR, fonts immutable). The model proxy is `private, max-age=2592000, immutable` with `?v=`.
- Web games: `ProjectItem.demo` + `GameDemo.tsx`. The build sits in `public/play/<slug>/` and loads in a frame over the page only after Play; Exit or Back removes the frame. Its headers (WebAssembly, Brotli, cache) are scoped to that folder in `next.config.ts`. Houdong Kangjei is 19 MB, over the 10 MB cap (§5): it is a whole Unity 3D match, the size is on the button, and nobody pays for it without pressing Play.
- Trailers and hero loops for games: `public/media/videos/games/` (`ProjectItem.trailer`, `gameplayLoop`). Trailers load on a click; loops only when on screen.
- Media is mirrored in `public/media` (no Supabase egress per visit). Heavy downloads (APKs, CV) stay click-only.

## Appendix B: measured scores

Lighthouse 12, local production build on port 3005, headless Chrome, simulated throttling. Mobile = Moto G Power / slow 4G / 4× CPU. Lab scores vary by ±5 between runs.

### 2026-12-16 (v3): before and after the first performance pass

| Page | Mobile before | Mobile after | Desktop before | Desktop after |
|---|---|---|---|---|
| `/` | 35 (LCP 9.7 s, TBT 2.85 s) | 49 (LCP 10.2 s, TBT 1.09 s) | 95 | 95 |
| `/builds` | 51 (LCP 14.5 s, TBT 1.06 s) | 77 (LCP 5.4 s, TBT 30 ms) | 82 (LCP 3.1 s) | 98 (LCP 1.0 s) |
| `/builds/3d-design/human-heart` | 45 (TBT 3.75 s) | 47 (TBT 2.9 s) | 95 | 96 |
| `/stats` | 33 (CLS 0.51) | 62 (CLS 0.016) | 71 (CLS 0.63) | 98–99 (78 when the no-WebGL note shows, CLS 0.44) |
| `/origin` | 74 (LCP 6.6 s) | 80 (LCP 4.9 s) | 96 | 98–99 |

First-load JS (raw, uncompressed `<script>` chunks): `/` 2.07 → 1.82 MB · `/builds` 1.41 → 1.15 MB · heart 1.64 → 1.39 MB · `/stats` 1.25 → 0.97 MB · `/origin` 1.07 → 1.02 MB.

**What changed:**
1. `experimental.inlineCss`: removed 15–16 render-blocking stylesheets per route (−0.7 to −1.5 s estimated).
2. /stats: a same-shape Suspense fallback (header, bar, stage and panel boxes) instead of an empty `<section>`, so the footer no longer jumps (CLS 0.5–0.6 → ~0) and the title paints from the HTML.
3. `PageIntro` and the /builds featured carousel and jump nav: the entrance moved from motion/react to CSS (same timing and curve), so the LCP no longer waits for hydration (/builds mobile LCP 14.5 → 5.4 s).
4. Images: the /origin portrait and the /builds covers and screenshots without delivered variants now go through the optimiser (AVIF/WebP srcset, measured `sizes`). The portrait went from 300 KB PNG to ~25 KB; King Attack.png from 400 KB to ~14 KB.
5. Lazy libraries: supabase-js (`getSupabase()`), ogl (the cursor trail, mouse only).
6. Heart page: the three.js viewer mounts after `load` + idle; the model download still starts at hydration.
7. Homepage bento loop video (948 KB): downloads and plays only when on screen (`InViewLoop`).

**Still over budget (decisions for the owner):**
- `/` mobile: the LCP is held by the first-visit intro (loader cycles, then the cinematic intro) by design. The character kit's 2× layers (base 947 KB + suit 490 KB WebP) load on "high" quality tiers. Re-encoding the 2× kit at lower quality, or capping phones at 1×, would cut ~1.4 MB.
- Heart page mobile: three.js (1 MB raw) still runs in one ~2.5 s task on a 4× slowed CPU. A poster-first hero with "tap to view in 3D" on phones would bring it to ~80. That needs a still image in the hero, which the current hero rule ("no still image") forbids.
- `/stats` desktop: when the 3D view is off (no WebGL, low power), the explanatory note pushes the layout down (CLS 0.44 in headless Lighthouse). Give the note a reserved slot or overlay it.

### 2026-12-16 (v3): second pass (hero images, heart poster, /stats note)

Same setup, five runs per page apart from the heart page (four). This machine was shared with other work, so scores moved ±8 between identical runs; the ranges below are the honest result. Compare these with each other, not with the first-pass table (a different day's machine load).

| Page | Mobile before | Mobile after | Desktop before | Desktop after |
|---|---|---|---|---|
| `/` | 69–71 (TBT 2.2–3.0 s, 3.8 MB) | 70–71 (TBT 2.0–2.7 s, 2.6 MB) | 81–82 (4.0 MB) | 79–82 (3.5 MB) |
| `/builds` | 71–72 | 68–72 | 96 | 81–96 (one run with TBT 340 ms) |
| `/builds/3d-design/human-heart` | 70–71 (TBT 2.4–4.0 s) | **76–85**, median ~82 (TBT 0.5–1.0 s) | 70–75 (TBT 0.6–1.0 s) | **77–97**, median ~90 |
| `/stats` | 49–51 | 49–55 | 95–99 | 89–100 |
| `/origin` | 99 | 96–99 | 77–86 | 89 |

**What changed:**
1. Hero character kit: lossy WebP q90 copies of every 1× / 2× layer and preset (originals kept). Phone home page kit download 2,035 KB → 764 KB; the base + suit layers that were ~1.4 MB are now 291 KB (base 947 → 189 KB, suit top 490 → 102 KB). Checked at 100 % and 200 % on the face, mustache, glasses, collar and hands: only faint skin texture differs at 200 %.
2. Heart page: a poster rendered from the live viewer (AVIF 30 KB at 2×, 14 KB at 1×; 418-byte placeholder) paints with the HTML. The viewer mounts by itself once the model has arrived and the page has gone 3 s without a long task, or at once on hover or tap. The model draws in the poster's pose, and the poster fades out (mean pixel difference poster vs. first 3D frame ≈ 1/255 at 412, 800 and 1440 px). Lighthouse's trace now ends before the three.js parse, so TBT drops from 2.4–4 s to 0.5–1 s; real phones still pay that parse once, a few seconds after the page settles. The phone LCP is now the poster (1.3 → 2.3 s), still inside the 2.5 s budget.
3. /stats with no WebGL, low power, data saver or reduced motion: the fallback takes the list layout and the note before first paint, and the loading list keeps the stage's 480 px minimum. Measured CLS with WebGL disabled: desktop 0.17 → 0.001, phone 0.77 → 0.016. Headless Lighthouse has WebGL here, so its /stats scores don't exercise this path.

**Still over budget:**
- `/` mobile: TBT ~2 s from the intro and hydration, by design (see above). The images are no longer the issue. (LCP: see the third pass below.)
- `/builds` mobile LCP ~10.6 s in this run (5.4 s in the first pass): not touched in this pass; worth a look.
- `/stats` mobile ~50: TBT from the explorer's own work (paper cut-out, BodyScene), not the note. The bar placeholder (44 px) still grows to 56–76 px on phones once the crumbs load (CLS 0.016, in 3D mode too).

### 2026-12-19 (v3): third pass (home hero LCP on phones)

Measured in local Chrome through playwright (no Lighthouse download): production build on a spare port, phone = 390 × 844 at 3× DPR, 4× CPU, 150 ms / 1.6 Mbps; desktop = 1440 × 900, no throttling. LCP from `PerformanceObserver`; 2–4 runs each; the machine was shared, so desktop moved 0.1–0.4 s between identical builds.

| Home `/` | Before | After |
|---|---|---|
| Phone, first visit (intro) | **16.0–18.1 s** (the 2× formal, `formal-open-2x.webp`) | **1.5–2.8 s**, median ~1.9 s (`formal-open-492w.webp`) |
| Phone, later visit in the session | 14.4–14.8 s (the role text after hydration) | 16.4–17.4 s, unchanged path (see below) |
| Desktop, first visit | 0.22–0.24 s (hero text) | 0.29–0.34 s (hero text; no desktop code changed, noise) |
| Desktop, later visit | 0.60–0.63 s | 0.40–0.93 s (same, noise) |
| CLS (all) | ≤ 0.0014 | ≤ 0.0014 |

**Why it was slow:** nothing of the character was in the server HTML. The split's formal mounted after hydration (~8 s on this phone) at 1×, under the 300 ms reveal's opacity 0 (so Chrome never counted it), and the idle 2× upgrade at ~16 s became the LCP.

**What changed:**
1. `FirstStill`: the main formal's still is in the HTML of the compact hero, with its LQIP, the same `.ch-art--outfit` placement and the same reveal. A tiny inline script picks the file before the parser goes on (only on the intro load, and only when the compact hero is displayed), so desktop and later visits fetch nothing.
2. `formal-open-492w.webp` (40 KB; the 2× at 75 %, WebP q78, no visible difference at 100 %): high-density phones paint it first. It is at least as wide as the art is drawn (447–485 CSS px), so Chrome counts it at full size, and the idle upgrade to the 2× (93 KB) is no longer a new, later LCP.
3. `preload()` in `<head>` (compact media query, density srcset): the request starts with the fonts (0.25 s) instead of queueing behind ~25 JS chunks (0.4 s, finished 3.8 s with the 2×). It now finishes at ~1.5 s.
4. The split's formal starts from the file the still shows (`firstStillSrc` in `StillCharacterArt`: fetched once, painted at once) and lands on it without the reveal (`avatar.css`, only while the still has a source). `HomeHero` hides the still once that copy has decoded. The intro, the 1 s-after-intro slide-in of the casual, the seam and the 2× idle upgrade are unchanged.

5. Two slow-connection bugs from a phone on the live site, fixed on the same pass (tested on Slow 3G at 390 and fast at 1440, CLS ≤ 0.0014):
   - Half-empty split: `ready()` in `outfitSplit.ts` raced the casual's decode against a 4 s timeout and revealed anyway, so the seam opened onto empty background. Now the split comes in only once both halves (and their mustache patches) have decoded, with no timeout; on a very slow connection the hero stays on the whole formal. A pull whose new outfit fails brings the previous one back.
   - Empty role line: the roles started as `[]` until Supabase answered, and the lead layer was hidden by inline style until the effect ran. `DEFAULT_HERO_ROLES` (useHeroData.ts) puts the first role in the server HTML; `.hero-role-layer--lead` (base.css) shows it at once when there is no intro and hides it under the intro, then the effect takes over (no second reveal). Visible at 2.3 s on Slow 3G instead of after hydration.

**Still open:** later visits in a session (random outfit and mustache, see Appendix A); their LCP is the hero art after hydration, or a later role in the rotation (each new role text is a new LCP candidate), ~16–17 s on this throttle. On those visits the 40 KB head preload is usually a cache hit from the first visit.

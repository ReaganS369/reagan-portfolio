# Prompt for Claude Code — Round 2: wire the new character, motion and interactive research

Run this **after** the first Claude run (`docs/v2/PROMPT_CLAUDE.md`) has finished Step 10. Same branch (`version-2`), same rules as round 1:
- autonomous, with no questions midway;
- `v2:` commits pushed after every step;
- never touch `main`;
- never write into `public/v2-assets/` or `design/v2-lab/` (ChatGPT's folders). You may write only `public/v2-assets/_opt/`.

Follow `CLAUDE.md`, including the **60:30:10 colour rule**, which was added after round 1 started, and the 10/10 rubric from `docs/v2/PROMPT_CLAUDE.md`.

## Step 0 — Check that round 1 is done
- `git pull`. Read `docs/v2/REPORT.md`.
- If round 1 stopped before Step 10, finish its remaining steps first (following `docs/v2/PROMPT_CLAUDE.md`), then continue here.
- Read these ChatGPT deliverables:
  - `design/v2-lab/DELIVERY.md`
  - `design/v2-lab/ARCHIVE.md`
  - `design/v2-lab/INTERACTIVE_RESEARCH.md`
  - `design/v2-lab/character/{ALIGNMENT,BLINK,COMPARE,LAYERS,LAYERS_DELIVERY}.md`
  - `public/v2-assets/IDEAS.md`
  - `public/v2-assets/manifest-v2.json`
  - `public/v2-assets/character/layers/index.json`

## Step 1 — Adopt manifest v2 (refined assets + responsive variants)
- ChatGPT put a proposed `public/v2-assets/manifest-v2.json` next to the live `manifest.json`. It adds 26 slots and redirects 28 slots to `-v2` / `-clean` files, each with `previous` for rollback. Don't edit either file.
- Change `src/config/v2Assets.ts` to read `manifest-v2.json` when it exists, merged over `manifest.json`. Expose its `variants` (`sm` 640 / `md` 1280), `poster` and `lite`.
- Render every slot image with `srcset`/`sizes` from those variants, and every loop video with `poster` plus `lite` on slow connections (see Step 3).
- **Project detail heroes** use the text-free `proj-<slug>-cover-clean` slots, so no baked title duplicates the H1. Titled covers stay for OG images and cards where a title helps.
- Wire the new slots `stats-map-fallback` (the /stats loading state) and `comms-door-detail` (the /comms visual accent), if they exist.
- Spot-check each redirected slot in the browser. If a `-v2` looks worse than its `previous`, keep the previous by overriding it in code config. Never edit the manifests. Note each such case in the report.

## Step 2 — New hero character (clean edges)
The current hero uses `profile.casual_avatar` / `formal_avatar` from Supabase: 535×1809 PNGs with a grey halo from a hand cutout. ChatGPT delivered clean, aligned replacements:
- Flattened: `public/v2-assets/character/hero-{hawaiian,jacket}-{lqip,1x,2x}-v3.webp`, plus `-1x-v3.avif`. **Use the `-v3` set**; ChatGPT's final edge review chose it.
- Layers: `public/v2-assets/character/layers/*`, registered in `layers/index.json`: base-body, base-head, hair, glasses, eyes-closed, 4 facial-hair styles, 5 outfits, 5 flattened composites with lqip.
- Blink patches: `character/hero-{outfit}-blink-patch.webp`. The rectangle is the same for both outfits: **1× (186, 239, 159, 55)**, **2× (372, 478, 318, 110)**, from the canvas top-left.

Do this:
1. Create `src/config/character.ts` as the single source of truth for the character:
   - the default look: the hero split is **Hawaiian (left) + Jacket (right)**, `mustache-goatee`, glasses on;
   - asset paths;
   - blink rectangles.
   - **Admin override:** if the Supabase profile row has a `character_config` JSON column (it may not exist yet), it overrides the defaults; otherwise use the defaults. Don't build admin UI. The admin lives in `nngtw-admin`. Document the JSON shape in the report so it can be added there.
2. Point ScrollAvatar, the hero, the intro handoff in `GlobalLoadingProvider` and the FeaturedWork avatar cut-out at the new assets. The profile URLs remain the fallback only if the v2 files are missing.
   - **Check the aspect ratio.** The canvas is 535×1809 at 1×, the same as the old one. `ScrollAvatar`'s 855×2890 maths and the loader's 535×1809 maths must both still line up. Verify the head and shoulders land exactly where they did, using screenshots before and after at 1280 and 1920.
3. **Progressive, connection-aware loading** in `src/lib/media/quality.ts`:
   - Tier: `navigator.connection.saveData` or `effectiveType` in (`slow-2g`, `2g`) → **lite**; `3g` → **standard**; otherwise **high**.
   - `devicePixelRatio ≥ 1.5` and high → 2×, else 1×.
   - Render the lqip at once (blurred, same box), swap to 1× when decoded (`img.decode()`), then upgrade to 2× after idle on high tier.
   - Never shift layout. Reserve the aspect ratio.
   - Use the same tier for videos (`lite` mp4 / `poster` only on lite) and for responsive images.
   - Expose it as a hook, `useMediaQuality()`.

## Step 3 — Smooth hero motion (it doesn't feel smooth today)
Follow the "Hero character motion" section of `design/v2-lab/INTERACTIVE_RESEARCH.md`:
- **Entrance:**
  - The hero paints in its final frame immediately, with the H1 and CTAs usable at first paint.
  - Portrait reveal: 240–320 ms, a 10–14 px rise plus an opacity lift.
  - Role line and CTA group come in on two short staggered beats.
  - The CV ribbon comes in only after the portrait settles, and must never cover the name or hair.
  - The intro video: first visit only (once per session, as round 1 restored). Skip it entirely if its asset is late, on lite tier, or with reduced motion.
- **Animate only `transform`/`opacity`. Remove any `clip-path`/`width`/`top` animation from the scroll avatar path, or move it to compositor-friendly equivalents.**
  - Drive scroll-linked values through `useSpring` with tuned stiffness/damping so they ease instead of stepping.
  - Use `will-change: transform` only while animating.
  - Profile with the Performance panel (playwright trace) and get the hero and scroll avatar to a steady 60 fps at 1440 on a mid machine. Record the before/after frame timing in the report.
- **Blink:**
  - Random interval 3.5–7 s, with an occasional double blink.
  - 25–30 ms fade in, 55–65 ms hold, 25–35 ms fade out.
  - The same event on both outfit halves, each patch clipped to its half with the same seam.
  - Pause when the tab is hidden, the hero is offscreen, or reduced motion is on.
- **Idle breath:** keep it tiny (scale 1.000–1.004), torso only if layers are used. On the flattened image, omit it if it makes the head swim.
- **Pointer parallax** (desktop, high tier only): head/hair group ±4–6 px, tilt ≤ 1.5°, origin at the neck, 140–220 ms response. **Only when the layered rig is used** (Step 4). Never on the flattened image.

## Step 4 — The wardrobe (outfit picker): fun, light, optional
ChatGPT recommends shipping the flattened Hawaiian+Jacket split at first paint, and loading the raster layers only when the user opens the picker.
- Add a small **"Change outfit"** control next to the hero character: a pill with a shirt icon, 44px target, keyboard accessible.
- Opening it shows a compact panel (bottom sheet on mobile):
  - Outfit: Hawaiian / Jacket / Hoodie / Studio Tee / Blazer, as thumbnails from the composite lqip/1x files.
  - Facial hair: Mustache & goatee / Mustache / Stubble / Clean-shaven.
  - Glasses on/off.
  - Reset.
- **Opening the panel preloads the layers.** Until they decode, show the composites. Then switch the hero to the layered stack with `z-index` from `index.json`.
- **When the hero switches to layers:**
  - The left/right split collapses to one character in the chosen look, with a smooth crossfade of ≤ 300 ms.
  - Reset returns to the default split.
- Remember the choice in `localStorage` (`rs-wardrobe-v1`), shared with the paper-cut character's casual/formal choice if that maps cleanly.
- The layered stack enables pointer parallax (Step 3) and the blink (use the `eyes-closed` layer with the same timing).
- Give the composites alt text and keep the panel's labels short.
- **Mobile parity:** the same picker on mobile, with the character shown in the mobile hero (it's hidden ≤ 900px today). On lite tier: composites only, no layer stack.

## Step 5 — Build the research Top 10 (where not already done in round 1)
From `INTERACTIVE_RESEARCH.md`, implement each item that round 1 didn't already cover. Read its per-section tables for details. Skip anything that fails the performance or 10/10 bar, and note why.
1. Clean raster hero + CTAs at first paint; intro/showreel off the critical path (Steps 2–3).
2. /builds: explicit gallery preview + focus restoration; medium (`md`) media by default.
3. /builds: filter state in the URL (`?d=game`), scroll restored on Back.
4. /stats: breadcrumb for search results + the static `stats-map-fallback` while loading.
5. Blink + restrained breath (Step 3).
6. Journey: direct chapter controls (dots or numbered ticks plus prev/next, keyboard ←/→) around the existing auto-play.
   - **Respect the 100vh height budget** and the intentional 2021/2023 gaps.
7. /comms: action-specific loading, retry and success states.
8. Project pages: lightweight in-page navigation (section index) and a touch-friendly image/annotation list. Element comments from round 1 should hook into it.
9. /stats: a few verified skill → project links. Only real ones from the project data; no invented connections.
10. Head/hair separation on desktop: covered by the Step 4 layered rig. Hair sway is out of scope: there's no hair-sway layer yet. Note it as future work.

Also apply everything in `public/v2-assets/IDEAS.md` that round 1 left open. One example: the direct-entry loading overlay that never clears on `/builds` and project pages. **Treat that one as a P0 bug.** Reproduce it with a direct `goto` and fix it.

## Step 6 — 60:30:10 colour pass
Audit every route at 390 and 1440 against the colour rule in `CLAUDE.md`:
- ~60% warm darks, ~30% light text/neutral surfaces/imagery, ~10% orange accent.
- At most one primary orange CTA per view.
- Magenta only as a rim or highlight.

Tone down any view where the orange clearly goes over that 10%: eyebrows, borders, glows, icons. Record a before/after screenshot pair for the two worst offenders.

## Step 7 — QA, 10/10 loop, report
- Lint, typecheck and build must be clean.
- Production-build screenshot walk at 390 / 834 / 1280 / 1440 / 1920:
  - all routes;
  - every outfit × facial hair combination once in the hero;
  - the blink captured mid-frame once (to prove the alignment);
  - lite tier, emulated with `saveData` / slow-3G throttling.
- Re-run the 10/10 scoring loop from round 1 until everything is 10.
- Append "Round 2" to `docs/v2/REPORT.md`:
  - what changed;
  - the frame-timing numbers;
  - the slots kept at `previous`;
  - the `character_config` JSON shape for the admin;
  - the score table;
  - any manual steps.
- Push to `origin version-2`. Then send Reagan one final message: the summary, the score table, how to view it (`git switch version-2 && git pull && npm run dev`), and the manual steps (if any).

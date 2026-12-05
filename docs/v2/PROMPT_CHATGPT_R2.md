# ChatGPT — Round 2: hero character, refinements, research

Round 1 is accepted: 91 assets delivered, thank you. Round 2 has four jobs: fix the hero character, refine the weak round-1 assets, prepare for slow connections, and research interactive ideas.

Claude is still writing code on `version-2` at the same time. The same collision rules apply, with one more folder for you (see "Where files go").

## Golden rule: never delete, never overwrite

- **Keep everything.** Never delete or overwrite any existing file, including your own round-1 assets.
- **New versions get new filenames** (`…-v2.webp`, `…-v3.webp`).
- **The live manifest:** in `public/v2-assets/manifest.json`, point a slot's `file` at the new version only when it's clearly better. Bump `version`, and add `"previous": "<old filename>"` so it can be rolled back.
- **The old file stays where it is.** When you replace a file in the manifest, add a line about it to `design/v2-lab/ARCHIVE.md` (old file, new file, why).
- **Storage:** big experiments, candidates and rejected versions go in `design/v2-lab/`, which isn't deployed with the site. Only final, optimized picks go in `public/v2-assets/`. Reagan decides later what to delete.

## Where files go

- `public/v2-assets/**`: final assets that ship with the site, plus `manifest.json`. Same as round 1.
- `design/v2-lab/**` **(new, yours)**: character variants, candidates, archive notes, research docs.
- Never touch anything else: no code, no `docs/`, no `src/`, no `career/`, no admin. Claude owns `public/v2-assets/_opt/`.
- Commit messages start with `assets:`. Pull `version-2` before each commit and push to `version-2`. Never touch `main`.

## Job 1 — Hero character: clean edges, then variants (most important)

**The problem:**
- The homepage hero uses two cut-out character images placed side by side on the dark `#1d1010` background:
  - `design/v2-lab/source/hero-hawaiian-shirt_535x1809.png` (pink floral shirt)
  - `design/v2-lab/source/hero-black-jacket_535x1809.png` (black jacket)
- Both were generated on a light background, then cut out by hand in Photoshop. They have a **grey/white halo along every edge, worst in the hair**. See `design/v2-lab/source/halo-problem-zoom.jpg`.
- They're also only 535×1809 and get displayed larger than that, so the edges look hard and jagged.
- The face, outfit and detail are loved. The edges are what look "off" next to the site's smooth vector paper-cut character.

**1a. Clean master (the deliverable that matters most).** For each of the two outfits, recreate **the exact same image**: same pose, face, glasses, hair silhouette, clothes, lighting and framing. Only change:
- **Resolution:** 1070×3618 (2× the source), same aspect ratio, so it can be laid exactly over the original.
- **True transparent background** with clean, soft, anti-aliased alpha. Natural hair strands. **Zero halo or fringe:** colour-decontaminate the edges toward the dark site background, not white.
- **Check it:** composite your result on `#1d1010` and on `#000`, zoom to 400% on the hair, and confirm no light outline is visible. Save these composites as proof.
- **Files:**
  - `design/v2-lab/character/hero-hawaiian-clean-master.png`
  - `design/v2-lab/character/hero-jacket-clean-master.png`
  - the `…-proof-dark.jpg` composites
- Write `design/v2-lab/character/ALIGNMENT.md`: confirm the master lines up with the original when scaled by 0.5 (head, glasses and shoulder positions within 2px). If it doesn't line up exactly, say by how much.

**1b. Delivery sizes for the site (fast on slow connections):** from each clean master, export into `public/v2-assets/character/`:
- `hero-<outfit>-2x.webp`: 1070×3618, alpha, target ≤ 450 KB
- `hero-<outfit>-1x.webp`: 535×1809, alpha, ≤ 180 KB
- `hero-<outfit>-lqip.webp`: 27×90, blurred, ≤ 2 KB (instant placeholder)
- `hero-<outfit>-1x.avif`: optional, if you can make AVIF

Use outfits `hawaiian` and `jacket`. Add each to the manifest as slots named after the files (`hero-hawaiian-2x`, etc.). **Don't** change what the live hero uses. Claude will wire them with a quality switch (lqip → 1x → 2x by connection speed).

**1c. Blink, done cheaply (not a 2–3 MB second image):**
- Make an eyes-closed version of each master, identical except the eyelids are closed and relaxed (natural blink, not squinting).
- Then export **only the eye region** as a small transparent patch, e.g. `public/v2-assets/character/hero-<outfit>-blink-patch.webp` (≤ 40 KB), which gets laid over the open-eyed image for ~120 ms.
- Record the patch's exact position (x, y, w, h) on the 1x and 2x images in `design/v2-lab/character/BLINK.md`.
- Keep the full eyes-closed masters in `design/v2-lab/character/` for reference.

**1d. Variants (backups, so the live hero can be swapped later from the admin):** each variant uses the same pose and framing, with the clean edges from 1a. Save each to `design/v2-lab/character/variants/` as 1070×3618 PNG with alpha, with a 535-wide webp preview next to it.
1. `no-mustache`: same face with the mustache and goatee removed, clean-shaven.
2. `mustache-only`: goatee removed, mustache kept.
3. `light-stubble`: short, neat stubble instead of mustache and goatee.
4. `smile`: subtle friendly closed-mouth smile, eyes slightly brighter. The rest is identical.
5. `wave-hand`: the near hand raised to shoulder height in a relaxed held "hello", not mid-wave. Only if you can keep the rest identical.

Do each variant for both outfits if you can; if time is short, do the Hawaiian shirt first.

**1e. Vector option (so Reagan can compare):**
- Make one **flat-vector / SVG-style rendition** of the hero bust (head to chest, Hawaiian shirt). It should be in the same visual language as the site's paper-cut character: see `career/assets/paper-cut-characters/casual/character-v3.svg` for the style — flat cut-paper shapes, limited palette, soft drop shadows between layers.
- It's a **new design comparison piece. Don't edit or replace the existing paper-cut character files.**
- Save as `design/v2-lab/character/hero-vector-concept.svg` (real SVG with clean paths if you can produce one; otherwise a 2000px PNG concept marked as a concept) plus a PNG preview.
- Note in `design/v2-lab/character/COMPARE.md`: file size, how it would animate (blink, hair sway, head tilt as separate layers), and your honest recommendation: realistic raster vs vector, for this site.

## Job 2 — Refine round-1 assets (fix as new versions)

Reagan and Claude reviewed a sample. Make `-v2` versions of these:
1. **`bento-graphic-cover`:** the KingSummon board title is clipped to "KINGSUMMC" on the left card. Fix it. The three boards are also small in the frame, with too much empty space. Fill ~75% of the frame.
2. **`bento-xr-cover` and `cat-apps-hero`:** the AeiMate browser screen is nearly black and unreadable. Use a brighter AeiMate screen (e.g. Plan Table) and lift its exposure so the UI reads at card size.
3. **`proj-<slug>-cover` for the screenshot projects** (kingsummon, arithmetic-destination, sanaease, aeimate, 3d-showreel, human-heart): the detail page already shows the project title as the H1, so a baked-in title duplicates it. Make **text-free** versions, `proj-<slug>-cover-clean.webp`, same composition without the title, and add them as new slots. Keep the titled ones for social sharing.
4. **Abstract covers** (richingness, nngtest, witheye-vision-break, flyku, hunter-proptech, heatfleet, arkham, lamzing): they read too empty at card size. Make the accent motif ~2× larger and a little brighter, add one subtle secondary layer (faint grid or particle depth), and keep the set consistent. Make text-free `-clean` versions of these as well.
5. **`cat-3d-hero`:** the heart sits too central and invades the left 45% text zone. Move the focal subject into the right half.
6. **Hex values** on the `gd-*` boards: re-sample them from the actual logo pixels and fix any that are off. List the before/after values in ARCHIVE.md.
7. **Your own IDEAS.md proposals:** make `stats-map-fallback` (subdued copper neural diagram, 1600×1200, for a loading state) and `comms-door-detail` (warm doorway light crop, 1200×1200, transparent edge fade).
8. Look at every other round-1 asset with fresh eyes against the art direction. Redo anything weak as `-v2` and explain why in ARCHIVE.md. Don't redo things that are already good.

## Job 3 — Slow-connection kit

- For every image slot in the manifest wider than 1200px, also export `<slot>-sm.webp` at 640px wide and `<slot>-md.webp` at 1280px wide. Add them to the manifest entry as `"variants": {"sm": "...", "md": "..."}`, keeping `file` as the full size. Claude will serve them with `srcset`.
- For every `.mp4` loop: add `<slot>-poster.webp` (first frame) and `<slot>-lite.mp4` (640px wide, ≤ 400 KB). Add both to the entry as `"poster"` and `"lite"`.
- Keep the round-1 size budgets.

## Job 4 — Research: what would make this site more interactive (write it up; don't build it)

Write `design/v2-lab/INTERACTIVE_RESEARCH.md`. Look at the live site (`npm run dev`, then http://127.0.0.1:3000 on branch `version-2`) section by section: hero, featured work bento, journey, how I think (brain), testimonials, contact, /builds, project pages, /origin, /stats, /comms. For each section give:
- **What's there now**, in one line.
- **2–4 interaction ideas**, ranked by impact/effort. Be concrete, e.g. "cursor-reactive parallax on the hero character: head turns ±6° toward the pointer using 3 layered PNGs (hair, head, body)", not "make it more engaging".
- **What assets each idea needs from you.** Propose slot IDs. Don't make them yet unless they're tiny.
- **Performance risk** on mobile and slow connections.
- **References:** describe the technique and name well-known sites/studios that use it. No copied assets.

Finish with a ranked "Top 10 to build next" list and a section called **"Hero character motion"**. That section should cover the current hero motion (it doesn't feel smooth), and how to make it feel premium:
- layered parallax
- idle breathing (scale 1.000–1.006)
- the blink patch from Job 1c
- subtle hair sway (would need a separate hair layer: say whether you can produce one)
- an entrance choreography

Claude will implement from this document later.

## Operating mode and final reply

- Do all four jobs to the end without asking Reagan questions. Order: Job 1 (1a → 1b → 1c → 1d → 1e), then Job 2, Job 3, Job 4. Make reasonable calls and note them.
- If you can't do something (e.g. pixel-identical regeneration isn't possible), deliver your best attempt, say exactly how it differs, and move on.
- Reply once at the end with:
  1. a table: file, folder, pixels, KB, purpose, status;
  2. your recommendation for the hero (clean raster vs vector, and which variant you'd ship);
  3. the manifest changes;
  4. anything Reagan needs to decide.

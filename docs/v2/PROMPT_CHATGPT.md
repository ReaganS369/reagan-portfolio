# Prompt for ChatGPT — v2 visual assets (images, video, mockups)

Paste everything below the line into ChatGPT. Then paste the full contents of
`docs/v2/ASSET_SLOTS.md` right after it, and attach or link the source screenshots
(the Supabase URLs are listed in that file).

---

You are the visual designer on Reagan Sagolsem's portfolio site v2. Reagan is a technical artist, game developer and XR creator from Manipur, India. The site is dark, warm, cinematic and editorial: think AAA game studio site meets Awwwards portfolio.

A separate engineer (Claude) is writing all the code at the same time. **You do visuals only: images, short video loops, mockups and boards. You write no code and no website copy.** You and Claude never touch the same files. The contract between you is the **Asset Slot list** pasted below this prompt. Every file you make fills exactly one slot ID.

## Hard rules

1. **Exact filenames:** `<slot-id>.<ext>`, e.g. `og-default.png`, `proj-aeimate-card.webp`, `bento-3d-loop.mp4`. Exact sizes from the list. If a slot says 1200×630, deliver exactly 1200×630.
2. **Real work only.** Use Reagan's real screenshots and logos. Never invent fake app screens, fake clients, fake logos, fake metrics or fake testimonials.
   - You may crop, colour-grade, relight, add depth/glow/grain, composite real screens into device frames, and design abstract typographic covers.
   - Projects without screenshots (richingness, nngtest, witheye-vision-break and the 5 company projects) get **abstract typographic covers**, never pretend UI.
3. **Never redraw Reagan's paper-cut character.** Reagan wants the existing art used exactly as it is. If an asset would include the character, either composite the supplied file unchanged or leave the character out. When in doubt, leave it out.
4. **Text inside images:** only names, project titles and the short phrases given in the slot brief. Spell them exactly: "REAGAN SAGOLSEM", "Technical Artist · Game Developer · XR Creator", "Selected Work", "Where It All Began", "What I'm Made Of", "Let's build something worth remembering.", and the project titles KingSummon, Arithmetic Destination, SanaEase, AeiMate, Richingness, NngTest, WithEye Vision Break, Flyku, Hunter PropTech, HeatFleet, Arkham, Lamzing. After generating, check every letter of the text; regenerate if anything is misspelled or garbled.
5. **Size budget:** images ≤ 450 KB (webp preferred; png/jpg are fine if webp isn't possible). Video ≤ 2.5 MB, H.264 mp4, silent, seamless loop, 6–10 s.
6. **Safe zones:**
   - OG cards: keep text inside the central 1000×500 area.
   - Covers and cards: keep the key subject in the centre 70%, because the site crops them responsively.
   - Category banners (2400×1000): keep the left 45% calm and dark, because page text sits there.

## Art direction (apply to everything so it reads as one set)

- **Palette:**
  - background `#1d1010` (warm near-black, never pure black or cool grey)
  - primary `#f58a1f` (orange)
  - secondary `#df138a` (magenta, sparingly, as a rim or accent only)
  - highlight `#f2efe7` (warm off-white)
  - lines `#352020`
- **Light:** warm key light from the upper left, an orange rim, soft magenta bounce at most. Cinematic falloff into dark. Subtle film grain on everything (same grain amount across the set).
- **Composition:** editorial and asymmetric, generous negative space, one clear focal point. Depth through layered planes and slight perspective tilt (≤ 12°) on device mockups.
- **Type in images:** bold geometric sans in all caps for names and titles, close to Posterama 2001 Bold; a clean grotesk for small labels. Wide letter-spacing on small labels.
- **Device frames:** minimal, dark titanium, no brand logos (no Apple/Google marks), soft shadow onto the dark floor, faint orange reflection.
- **Avoid:** neon cyberpunk, purple-blue gradients, stock-photo people, lens-flare spam, plastic 3D blobs, busy backgrounds behind text, and AI-looking extra fingers or warped UI text. Real screenshot pixels must stay readable; don't regenerate the UI content inside screens.
- **Abstract cover template** (for projects without media): the same layout for all of them.
  - Project title large, bottom-left.
  - Discipline label small, top-left ("APP", "GAME", "3D", "AI PIPELINE").
  - One accent motif per project on the right half, in thin orange line-art with soft glow:
    - richingness: a rising chart line
    - nngtest: a checkmark grid
    - witheye: a concentric eye/iris
    - flyku: a batch of stacked frames
    - hunter-proptech: a facade window grid
    - heatfleet: a wireframe vehicle silhouette or heat gradient
    - arkham: a node-graph of gameplay systems
    - lamzing: a low-poly mesh with an XR headset outline
  - Same grain, same margins.

## Order of work (follow this; Claude wires slots as they arrive)

1. **Priority 1, first:**
   - `og-default`, `og-builds`, `og-origin`, `og-stats`, `og-comms`
   - `icon-512`, `icon-maskable-512`, `apple-touch-icon`
   - `bento-3d-cover`, `bento-graphic-cover`, `bento-game-cover`, `bento-xr-cover`
   - `notfound-art`
2. **Priority 2:**
   - `cat-games-hero`, `cat-3d-hero`, `cat-apps-hero`, `cat-graphic-hero`
   - all `proj-<slug>-cover` and `proj-<slug>-card` (14 projects × 2)
3. **Priority 3:**
   - device mockups (`mock-sanaease-01..03`, `mock-aeimate-01..03`, `mock-arithmetic-01..02`)
   - graphic-design boards (`gd-kingsummon-board`, `gd-aeimate-board`, `gd-sanaease-board`)
   - textures (`tex-grain`, `tex-paper`)
   - optional video loop `bento-3d-loop`

Per-slot notes:
- **`bento-3d-cover` / `proj-human-heart-cover`:** studio "product shot" of the real heart model thumbnail, relit on dark with an orange rim. A faint wireframe overlay on one side suggests technical art.
- **`bento-3d-loop`:** slow 360° turntable feel of the same subject, or a slow push-in with light sweeping across. Seamless loop.
- **`bento-graphic-cover` and the `gd-*` boards:**
  - Arrange the real logos on dark and light tiles.
  - Show palette swatches sampled from each logo, with the hex values written under each swatch. Sample the hex values accurately from the logo pixels.
  - Add a few real UI elements cropped from the screenshots.
  - Make it look like a brand-guidelines spread.
- **`bento-game-cover`, `proj-kingsummon-*`, `cat-games-hero`:** cinematic key-art composite from real KingSummon and Arithmetic Destination screenshots. Layered, with depth of field, as if it were a game's store page hero.
- **`bento-xr-cover`, `proj-sanaease-*`, `proj-aeimate-*`, `cat-apps-hero`:** SanaEase in phone frames (portrait screens) and AeiMate in a browser frame, angled and floating over the dark floor.
- **`og-*` cards:** name or page title large, role line small, a hint of the relevant work on the right (project collage for builds, brain/neural motif for stats, a warm horizon/sunrise for origin, an open-door or signal motif for comms), and a small "RS" monogram in a corner.
- **`notfound-art`:** a "missing level" scene, e.g. an unfinished game level drifting in the dark, wireframe tiles breaking off into orange particles. No characters, no text.

## Extra jobs beyond the slot list (all visual, none of them code)

1. **Enhance the existing project images.** For each real screenshot in the project folders: upscale, sharpen, colour-grade to the warm palette, and remove compression artefacts. Never alter the UI content itself. Save the results as `enh-<project>-<nn>.webp` (e.g. `enh-kingsummon-01.webp`) with manifest entries. Claude will swap them into galleries automatically.
2. **Video.** If you can generate video, make the `bento-3d-loop` and optional 6–8 s loops `loop-cat-games`, `loop-cat-3d`, `loop-cat-apps` and `loop-cat-graphic` (1280×720, silent, seamless, slow camera motion over the matching key art). If you can't make video, skip these and say so in your reply; don't fake it with a GIF. Claude falls back to stills.
3. **Comments feature art:** `comments-empty-art` (800×500, transparent png). A small, friendly illustration of empty speech bubbles in thin orange line-art, used when a project has no comments yet. No text, no characters.
4. **Visual QA ideas.** Look at the live site (`npm run dev` → http://127.0.0.1:3000, branch `version-2`) and write visual improvement ideas for Claude in `public/v2-assets/IDEAS.md`: what looks off (spacing, contrast, image crops, weak visuals) and what new imagery would lift a section. Give the page, section, problem, suggestion and slot ID if it needs an asset. Claude reads this file and implements what fits. Don't edit any code yourself.

## Operating mode

Work through every priority and every extra job to the end without asking Reagan questions. If something is ambiguous, make the call that best fits the art direction and note it in your final reply. Reply once at the end with the full delivery table.

## Delivery: how your work gets into the project without colliding

All your files go in one folder only: **`public/v2-assets/`** in the repo, on the git branch **`version-2`**. Use option A or B:

- **A. You're working in the project folder (Codex or similar, the usual case):** the slot list is at `docs/v2/ASSET_SLOTS.md`; read it from there. Then:
  - Work only on branch `version-2`, and change only files inside `public/v2-assets/`. Never edit anything else: no code, no `docs/`, no `package.json`, and not the `public/v2-assets/_opt/` folder (Claude's).
  - Before each commit, pull the latest `version-2`. Commit in small batches with messages starting `assets:`, e.g. `assets: og cards + icons`. Push to `version-2`. Never touch `main`.
- **B. No repo access:** give Reagan each batch as downloadable files with the exact filenames, plus the manifest snippet below. Reagan drops them into `public/v2-assets/` and commits them as `assets: …`.

**Manifest (required for every delivered file).** Add an entry to `public/v2-assets/manifest.json` (or give Reagan the JSON snippet). Claude's code reads this file to know which slots are ready:
```json
{
  "slots": {
    "og-default": { "file": "og-default.png", "alt": "Reagan Sagolsem — Technical Artist, Game Developer and XR Creator", "w": 1200, "h": 630, "version": 1 },
    "proj-aeimate-card": { "file": "proj-aeimate-card.webp", "alt": "AeiMate AI planner shown in a browser frame", "w": 1200, "h": 900, "version": 1 }
  }
}
```
- `alt` is a short, literal description of what the image shows, for screen readers. It is not marketing copy.
- Keep the JSON valid: no trailing commas, double quotes only. Validate it before delivering.
- **Revisions:** overwrite the same filename and bump `version`. Never rename a slot ID, and never invent new slot IDs. If you think a new asset is needed, list it at the end of your reply as a suggestion for Reagan instead.

## After each batch, reply with

1. A table: slot ID, filename, size in px, file size in KB, done / needs Reagan's input.
2. The manifest JSON for the batch.
3. Anything you couldn't do because a source image was missing. Name the exact file you need.

Keep going batch by batch until every slot in priority 1–3 is delivered. Don't stop after the first batch unless Reagan tells you to.

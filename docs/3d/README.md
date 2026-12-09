# 3D build pages — shared guide

## 1. Purpose

Every 3D project page uses the **same layout**. This file is:

- the **checklist** a session follows to add a model, and
- the **source of truth per model**: one section each (Human Heart first, then 1.1, 1.2, …).

If the page and this file disagree, fix one of them and say which in the commit.

## 2. Page layout (top to bottom)

URL: `/builds/3d-design/<slug>`. Old `/builds/<slug>` URLs redirect there (308).

**Hero: details on the left, model on the right** (the "C.2" layout, picked by Reagan in Dec 2026 from the lab variants)

| Left column | Right column |
|---|---|
| 3 tag pills | Live 3D model card: about 40% of the width on desktop, tall enough to fill the first view |
| Title | |
| One-sentence summary | |
| **Tools:** the 3D software only (Blender), its name in bold, then the features used in it as a short dot list (Sculpt · Retopology · Cycles bake…) | |
| **What we did:** 3–4 short items, 2–4 words each, numbered 01–04 in the small orange index style, two columns | |
| Outside links, only if the build has any (portfolio pages, marketplace listings), as the site's buttons | |

- No sentences in Tools or What we did. They are a summary; the full process is in the sections below.
- The portfolio's own web viewer (Three.js / React Three Fiber) is never listed: it isn't part of the build.
- Nothing about credits sits in the hero: they have their own section further down (see below).
- Orange in the hero: the tags, the kickers and the 01–04 numbers only.

At 900px and below it stacks: title, then the model at full width, then the info.

**Section bar, then the sections in this order:**

1. What we did
2. What makes it work
3. How it was built
4. Credits & sources (kicker "Who made what"): role, model, animation, textures with their links. `todo` credits show only in development. Sits directly above the comments.
5. What do you think? (comments; the only place comments appear)
6. More 3D (cards, plus "See all 3D Design builds" and "All projects")

## 3. Rules

- **Real model first.** The live model is the hero visual. Never use a still image in its place.
- **No AI images on 3D pages.** Reagan's rule: AI-generated images only as background or atmosphere, or for a build with no real media. Never as a build's main visual. Set `realMediaOnly: true` so cards, covers and the share image use the real render.
- **Tags don't repeat "3D model".** The category already says it. Use three short technique tags.
- **Summary:** almost always **one sentence**. Two only when one can't say it; three almost never, only when the model truly needs explaining and there is nothing else on the page to carry it (Reagan, Dec 2026).
- **Credits are facts.** Write down only what is confirmed. Never invent a source. Unconfirmed rows get `todo: true`; they show only in development, never live.
- **Colour:** follow 60:30:10 (see `CLAUDE.md`). Orange marks selected states, outlines and key data only, never large fills.

## 4. Viewer behaviour (as built)

**Card on the page**

- Hover tilt: the model leans gently toward the pointer.
- Free drag to rotate. Wheel zoom stays within the old limits. Touch: a vertical swipe scrolls the page, a sideways drag rotates.
- Controls in the card's top-left corner:
  - **Mode fan:** Final / Clay / Wireframe.
  - **Lighting fan:** Studio / Warm / Night.
  - How a fan works:
    - A click steps to the next option.
    - Press-and-drag, or resting the pointer 1.5 s, opens three pills beside the button.
    - The selected option shows orange text and a solid icon.
    - The pill being dragged onto or hovered shows an orange outline. Releasing picks it.
  - **Play / Pause** for the animation, **Reset view**, and **Open the large viewer**.
- Idle turn: one slow eased turn on arrival. It holds while hovered or dragged, and 5 s after the last hover or drag it turns again, continuously, from where it was (one turn per ~36 s, easing in over about a second).
- No "drag to rotate" hint (removed Dec 2026: the idle turn already shows it's 3D). The stage's aria-label still mentions dragging.
- Reduced motion: no tilt, no idle turn, and the animation starts paused.

**Large viewer (pop-up)**

- Closes with ✕, Esc, or a click outside. Focus is trapped and returned to the opener, and the page can't scroll behind it.
- No tilt, no idle turn and no comments. The same controls as the card.
- Opens fitted so the whole model is in view, sized from the model's fit, the fov and the viewer's aspect ratio.
- Zooms into the centre right up to the surface; a camera guard stops it at the skin.
- After 3 s idle it glides back to the front at the fitted distance.
- Only one 3D view exists at a time: the card or the pop-up, never both.

## 5. Per-model fields

Fill in all of these for every model, in this file and in `src/features/featured-work/data/projectsData.tsx`.

| Field | Where in the data |
|---|---|
| Slug | `slug` (also the API route key) |
| Title | `title` |
| Summary (1 sentence; 2 rarely, 3 almost never) | `model.lede`, shown as `<p className="pj-lede">` under the title in `ModelBuildHero` |
| Tags (3) | `category`, as "TAG · TAG · TAG" |
| Hero Tools: 3D software + its features (1–2 words each), no web viewer | `model.tools[]` (`{ name, techniques[] }`) |
| Hero What we did (3–4 items, 2–4 words, no sentences) | `model.whatWeDid[]` |
| What we did section below the hero (4 short bullets) | `model.summary[]` |
| Model facts: file, size, polys/verts, textures, animation | `model.specs[]` |
| Credits: who modelled and animated it, texture sources with links (the "Credits & sources" section above the comments; the role row comes from `meta.role`) | `model.credits[]` (`links[]` for several links) |
| Outside links: portfolio pages, marketplace listings (buttons in the hero, under What we did) | `links[]` |
| Real render (cards and share image) | `thumbnail`, plus `realMediaOnly: true` |
| Model URL / API route | `modelUrl` = `/api/models/<slug>`; add the slug in `src/app/api/models/[slug]/route.ts` |
| Source files | this file only |

---

## 6. Human Heart (worked example)

| Field | Value |
|---|---|
| Slug / id | `human-heart` · entry `08B` |
| Page | `/builds/3d-design/human-heart` |
| Title | Human Heart |
| Summary (approved, `model.lede`) | "A human heart model originally built for VR, later refined with a full heartbeat animation." |
| Tags | Baked PBR · Shape-key animation · Topology |
| Real render | `models/human-heart-thumb.jpg` (Storage) · `realMediaOnly: true` |

`description` (the older "Anatomically detailed 3D human heart featuring…" line) still feeds the share card and listings; the hero shows `model.lede`.

**Tools (hero)**

- **Blender 5.0:** Sculpt · Retopology · Cycles bake · Shape keys · glTF export

**What we did (hero, `model.whatWeDid`)**

01 Sculpted & retopologised · 02 Baked to 2K PBR · 03 Heartbeat animation · 04 Exported for the web

**Model facts**

| | |
|---|---|
| File | `Human Heart with Texture.glb` |
| Size | 9.04 MB |
| Geometry | 9,416 polys · 9,539 verts |
| Textures | 2K PBR (colour, roughness, normal), packed inside the GLB |
| Animation | KeyAction, 193 frames (shape keys Basis → Key 1 / Key 2) |

**What we did (section below the hero, `model.summary`)**

- Sculpted with clean real-time topology: 9,416 polys · 9,539 verts
- Skin and organ shaders baked to 2K PBR maps (colour, roughness, normal)
- 193-frame shape-key heartbeat, exported as one looping action
- Shipped as a single 9.04 MB glTF 2.0 binary for WebGL

**Credits (confirmed by Reagan, Dec 2026)**

| | |
|---|---|
| Model | Modelled by Reagan Sagolsem. A 3D model served only as a visual reference and is deliberately not named. |
| Animation | Heartbeat shape-key animation by Reagan Sagolsem |
| Textures | Adapted from free BlenderKit materials, modified and baked to 2K PBR |
| | ["Relastic Skin V1" by Matteo Tellez](https://www.blenderkit.com/asset-gallery-detail/300061da-0823-46f5-bfe4-a8765a657eb7/) (BlenderKit, royalty-free) |
| | ["Bloody Organ" by Textures Can](https://www.blenderkit.com/asset-gallery-detail/7916ceec-55a4-4fc0-b4b0-b14a2876bd55/) (BlenderKit, royalty-free) · [texturecan.com](https://www.texturecan.com/) |
| Software | Blender 5.0 (Cycles GPU bake) |

The `.blend`'s Heart object uses exactly those two BlenderKit materials (checked in Blender, background mode).

**Source files:** `E:\ReaganS369\Portfolio\3D\2022-2024\Heart\`

| File | What it is |
|---|---|
| `Blender Source File.blend` | Source scene |
| `Human Heart with Texture.glb` | The web model (9.04 MB) |
| `Human Heart.glb` | Older untextured export (0.96 MB) |
| `Heart 1–5.jpg` | Real renders |
| `Human Heart Raw.mp4`, `Human heart Wireframe.mp4` | Turntable videos |
| `Human Circulatory system/`, `assets/` | Related scenes and assets |

**Web delivery**

| | |
|---|---|
| Storage | `models/human-heart.glb` (Supabase, `nngtw-assets` bucket) |
| Model URL | `/api/models/human-heart`: a same-origin proxy that serves the file XOR-masked; the viewer unmasks it |
| Allow-list | `src/app/api/models/[slug]/route.ts` (`MODEL_PATHS`) |
| Constants | `HEART_MODEL_URL`, `HEART_MODEL_THUMB_URL` in `src/lib/storage/index.ts` |

---

## 7. Adding a new 3D model (session 1.x)

1. **Gather facts** from the source folder and the `.blend`: file, size, polys/verts, texture maps, animation, and the materials actually used (check them in Blender, don't guess).
2. **Export** a single glTF 2.0 binary (`.glb`) with textures packed in, and any animation as one action.
3. **Upload** it to Supabase Storage at `models/<slug>.glb`, plus a real render at `models/<slug>-thumb.jpg`.
4. **Allow-list** the slug in `src/app/api/models/[slug]/route.ts` (`MODEL_PATHS`). Add `<NAME>_MODEL_URL` and `_THUMB_URL` constants in `src/lib/storage/index.ts`.
5. **Add the entry** in `projectsData.tsx`: `discipline: "3d"`, `slug`, `title`, `description` (share card and listings), `category` (three tags, no "3D model"), `modelUrl`, `thumbnail`, `realMediaOnly: true`, and `model.{lede, specs, tools, whatWeDid, summary, credits}`. `lede` is the hero summary: one sentence (2 rarely, 3 almost never). Unconfirmed credits get `todo: true`.
6. **Ask Reagan** to confirm the summary and the credits. Remove every `todo` once he has.
7. **Check** `/builds/3d-design/<slug>` at 390 and 1440:
   - the model loads in the hero
   - modes and lighting switch; Final restores the textures, including after the large viewer
   - the large viewer fits the whole model and closes with ✕ / Esc / outside click
   - no AI image anywhere, no console errors, no sideways scroll
8. **Add a section to this file** (copy section 6's shape) with that model's fields and source paths.

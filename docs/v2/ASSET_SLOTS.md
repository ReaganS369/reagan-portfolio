# v2 Asset Slots — the contract between ChatGPT (visuals) and Claude (code)

ChatGPT produces the files. Claude wires them into the site. They never edit each other's files.
This list is the only thing they share. Both must use these **exact slot IDs**.

## Rules

- **Where files go:** `public/v2-assets/<slot-id>.<ext>`. Allowed extensions: `.webp`, `.png`, `.jpg`, `.mp4`, `.svg`.
- **Registry:** `public/v2-assets/manifest.json`. ChatGPT adds or updates one entry per delivered slot:
  ```json
  { "slots": { "og-default": { "file": "og-default.png", "alt": "…", "w": 1200, "h": 630, "version": 1 } } }
  ```
  Claude's code reads this file. A missing slot means the site keeps the current image. Nothing breaks if an asset is late.
- **Revisions:** to redo an asset, overwrite the same filename and bump `version`. Never rename a slot.
- **Ownership:** ChatGPT writes only inside `public/v2-assets/` (except `public/v2-assets/_opt/`). Claude writes only `public/v2-assets/_opt/` (optimized copies it generates).
- **Paper-cut character:** never redraw, restyle or "improve" Reagan's paper-cut character. Reagan wants the existing v3 art used as is. The character may appear in an asset only by compositing the provided PNG/SVG unchanged, or not at all.
- **Real work only:** use real project screenshots and logos only. Never invent fake UI, fake clients, fake logos or fake metrics. Mockups may place real screenshots inside device frames.
- **Size budgets:** images ≤ 450 KB each (webp preferred). Videos ≤ 2.5 MB, H.264, silent, seamless loop, ≤ 10 s.

## Source material (public URLs)

Project images: `https://mmppezzzykbbfiqturvz.supabase.co/storage/v1/object/public/nngtw-assets/projects/<path>`

| Project | Folder / files |
|---|---|
| KingSummon (game) | `KS/ks_logo.png`, `KS/ks_thumbnail.png`, `KS/King Attack.png` + 7 more screenshots in `KS/` |
| Arithmetic Destination (mobile game) | `AD/ad_logo.png`, `AD/ad_thumbnail.png`, `AD/HUD.png` + 4 more in `AD/` |
| SanaEase (local commerce app, portrait 9:16) | `SE/se_logo.png`, `SE/se_thumbnail.png`, `SE/Find Shops with Location.jpeg` + 7 more in `SE/` |
| AeiMate (AI productivity web app) | `AM/aeimate_logo.png`, `AM/Plan Table.png` + 5 more in `AM/` |
| 3D Showreel | `sr_thumbnail.jpg`, YouTube channel `@reagans369` |
| Human Heart (3D model, baked PBR) | `…/nngtw-assets/models/human-heart-thumb.jpg` |

Reagan supplies anything that isn't reachable (exact screenshot filenames, extra renders).

Brand: background `#1d1010` (warm near-black), primary `#f58a1f` (orange), secondary `#df138a` (magenta), light `#f2efe7`, border `#352020`.
Fonts: Posterama 2001 (headings), Chillax (subtitles), Cabinet Grotesk (body). Mood: dark, warm, cinematic, editorial, AAA-studio polish. Glow and grain are fine; no neon cyberpunk, no stock-photo look.

## Slots

### A. Brand and sharing (priority 1)
| Slot ID | Size | Format | What |
|---|---|---|---|
| `og-default` | 1200×630 | png/jpg | Social share card: "REAGAN SAGOLSEM", role line "Technical Artist · Game Developer · XR Creator", brand colours, subtle grain. |
| `og-builds` | 1200×630 | png/jpg | Share card for /builds: "Selected Work" plus a real project collage. |
| `og-origin` | 1200×630 | png/jpg | Share card for /origin: "Where It All Began". |
| `og-stats` | 1200×630 | png/jpg | Share card for /stats: "What I'm Made Of", brain motif. |
| `og-comms` | 1200×630 | png/jpg | Share card for /comms: "Let's build something worth remembering." |
| `icon-512` | 512×512 | png | App icon: "RS" monogram, orange on `#1d1010`. |
| `icon-maskable-512` | 512×512 | png | Same, safe zone = central 80%. |
| `apple-touch-icon` | 180×180 | png | Same monogram. |
| `notfound-art` | 1600×1000 | webp/png (transparent ok) | 404 illustration: a "lost signal / missing level" scene in the brand palette. No character redraw. |

### B. Homepage Featured Work bento (priority 1)
| Slot ID | Size | Format | What |
|---|---|---|---|
| `bento-3d-cover` | 1600×1200 | webp | Hero image for the 3D Design card. Must show real 3D work (heart model render / showreel frame), studio-lit on dark. |
| `bento-3d-loop` | 1280×960 | mp4 | Optional 6–8 s seamless loop for the same card (slow turntable feel). |
| `bento-graphic-cover` | 1600×1200 | webp | Graphic Design card: brand board collage of the real KingSummon, AeiMate and SanaEase logos and UI. |
| `bento-game-cover` | 1600×1200 | webp | Games card: cinematic composite of KingSummon + Arithmetic Destination screenshots. |
| `bento-xr-cover` | 1600×1200 | webp | XR & Apps card: SanaEase in a phone frame + AeiMate in a browser frame, angled on dark. |

### C. Category key art (priority 2)
| Slot ID | Size | Format | What |
|---|---|---|---|
| `cat-games-hero` | 2400×1000 | webp | Banner for /builds/category/game-development. |
| `cat-3d-hero` | 2400×1000 | webp | Banner for technical-3d-art. |
| `cat-apps-hero` | 2400×1000 | webp | Banner for xr-app-development. |
| `cat-graphic-hero` | 2400×1000 | webp | Banner for graphic-design. |

### D. Project covers and cards (priority 2)
For each `<slug>` below: `proj-<slug>-cover` (1920×1080, detail-page hero) and `proj-<slug>-card` (1200×900, listing card).

| Slug | Notes |
|---|---|
| `kingsummon` | Game key art from real screenshots. |
| `arithmetic-destination` | Mobile game: phone-frame composite. |
| `sanaease` | Phone frames (9:16 source). |
| `aeimate` | Browser-frame composite. (It currently uses its logo as the thumbnail — this fixes that.) |
| `richingness` | Fintech app, no screenshots exist. Make an abstract, typographic cover: name + "Personal finance" + brand colours. No fake UI. |
| `nngtest` | Mobile testing utility, no screenshots. Abstract typographic cover. |
| `witheye-vision-break` | Computer-vision eye-break app, no screenshots. Abstract cover (eye/vision motif). |
| `3d-showreel` | Cinematic poster from `sr_thumbnail.jpg`. |
| `human-heart` | Studio render-style cover from the heart thumbnail. |
| `flyku-ai-automation` | Company work, no media. Abstract typographic cover. |
| `hunter-proptech-facades` | Company work, no media. Abstract cover (architectural facade grid motif). |
| `heatfleet-3d-qa` | Company work, no media. Abstract cover. |
| `arkham-unreal-systems` | Company work, no media. Abstract cover (Unreal / gameplay-systems motif). |
| `lamzing-3d-xr` | Company work, no media. Abstract cover. |

Abstract covers share one template: same grid, type placement and grain, with a different accent motif per project, so they read as a set.

### E. Device mockups for detail galleries (priority 3)
| Slot ID | Size | What |
|---|---|---|
| `mock-sanaease-01` … `-03` | 1600×1200 | Real SanaEase screens in phone frames, 3 compositions. |
| `mock-aeimate-01` … `-03` | 1600×1200 | Real AeiMate screens in browser frames. |
| `mock-arithmetic-01` … `-02` | 1600×1200 | Real AD screens in phone frames. |

### F. Graphic-design boards (priority 3)
Built only from real logos/UI already in the project folders.
| Slot ID | Size | What |
|---|---|---|
| `gd-kingsummon-board` | 2000×1500 | Logo on dark/light, colour palette swatches with hex values, UI elements. |
| `gd-aeimate-board` | 2000×1500 | Same treatment. |
| `gd-sanaease-board` | 2000×1500 | Same treatment. |

### H. Enhancements, loops and comments art (priority 3)
| Slot ID | Size | What |
|---|---|---|
| `enh-<project>-<nn>` | ≥ original, max 2400 wide | Enhanced versions of real screenshots: upscaled, cleaned, graded. UI content unchanged. |
| `loop-cat-games` / `-3d` / `-apps` / `-graphic` | 1280×720 mp4 | Optional 6–8 s seamless silent loops for the category banners. |
| `comments-empty-art` | 800×500 png | Empty-state art for project comments: empty speech bubbles in thin orange line-art. |

`public/v2-assets/IDEAS.md` is ChatGPT's visual-QA notes for Claude.

### G. Ambient textures (priority 3)
| Slot ID | Size | What |
|---|---|---|
| `tex-grain` | 512×512 | Seamless film-grain tile, transparent png, subtle. |
| `tex-paper` | 1024×1024 | Seamless warm paper-fibre tile, to sit behind the paper-cut character scenes at low opacity. |

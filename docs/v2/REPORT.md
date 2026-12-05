# v2 finish pass — report

Work log for `docs/v2/PROMPT_CLAUDE.md`, written as each step lands.

## Step 0 — Baseline

- `npx tsc --noEmit`: clean.
- `npm run build`: clean (29 static pages).
- `npm run lint`: 19 errors, 11 warnings before any v2 change.
  - 16 × `react-hooks/rules-of-hooks` in `career/assets/paper-cut-characters/tools/outfits-v5.mjs` — offline art tooling whose helper is literally named `use()`. Not site code, and `career/assets/**` is off limits, so it is now excluded in `eslint.config.mjs`.
  - 3 in `HeartModelViewer.tsx` (`react-hooks/immutability` ×2, `set-state-in-effect`) — that file is replaced by the generic `ModelViewer` in Step 2.
  - 11 `@next/next/no-img-element` warnings.
- Baseline screenshots: 390 / 834 / 1280 / 1920 of the eight Step 0 routes (kept in the session scratchpad).
  - No horizontal overflow on any route.
  - `/comms` has no `<h1>`.
  - Homepage and `/builds/sanaease` log Supabase 400s (dormant hero videos / a missing storage object).

## Calls I made

## Step 1 — One design system

- `src/styles/tokens.css` (imported once from `globals.css`): spacing `--space-1..10`, `--section-pad-y` (+ phone clamp), `--section-head-gap`, `--container` / `--container-wide`, radii, `--ease-out-expo`, the type scale `--fs-display … --fs-micro`, surfaces (`--surface-deep`, `--surface-footer`, `--surface-card`, `--surface-well`), lines, muted ink levels and a global `:focus-visible` ring.
- The 769–1399px fixed 56px gutter (from /origin) is now global, built into `--container` / `--container-wide`.
- `op-*` and `bp-*` tokens are aliases of the global tokens; their duplicated values are gone.
- `src/lib/motion.ts` exports the one `EASE`; 15 local copies now import it.
- Every `font-size` under 12px (81 declarations, incl. the 8.5/9.5px chips) now floors at `--fs-micro` (12px).
- Raw `rgba(245,138,31,…)` literals in CSS → `color-mix(in srgb, var(--primary) X%, transparent)`.
- `--color-background` (undefined, hero loader) → `--dark`. Featured Work `#000` → `--surface-deep`; footer `#160e0e` → `--surface-footer`.
- `SectionHead` (`src/components/site/SectionHead.tsx`) replaces `SectionNumber` and `OriginHead`: index / eyebrow, title, optional lead, `display | rule | bare | stacked` variants. Used on every homepage section, every /origin section and the /builds catalog/professional sections. Journey keeps its `.journey-heading` scoping (stacked variant).
- The sr-only duplicate h2s are gone; each section's visible h2 is wired with `aria-labelledby`. ContactCTA gained "05 / Let's Talk" and its big type is now the h2.
- `Button` (`src/components/ui/Button.tsx`): `primary | secondary | ghost | link`, `md | lg`, leading/trailing icon slot, `lift` (the hero's layered 3D face) — replaces `.btn-3d`, `.review-cta-button`, `.cta-action`, `.brain-more`, `.footer-nav__link`. Every variant has hover, active, focus-visible (2px primary, 3px offset) and disabled states; `md` is a 44px target.
- Testimonials and ContactCTA containers now share the wide container's left edge (the right 38% stays free for the character); the testimonials header row is held to the same 62% so "Leave a Note" no longer sits under the character.
- `--section-pad-y` applied to Featured Work, Journey (inner padding only, still 100vh), Testimonials, ContactCTA, /comms and /origin (section gap).

## Step 2 — Projects: one template per discipline

- **Data.** `ProjectItem` gained `discipline: 'game' | '3d' | 'app' | 'graphic'` (set on all 14 projects as specified) plus optional `meta` (role / when / platform), `youtubeId`, `build`, `controls`, `model` and `brand`. `HEART_SPECS` / `WORK_DONE` / `SOFTWARE_USED` moved from the viewer into `human-heart.model`. Arithmetic Destination's APK size (41.2 MB) and the heart GLB (9.04 MB) were measured from the hosted files.
- **Graphic design entries.** Three new identity projects (`kingsummon-identity`, `aeimate-identity`, `sanaease-identity`) built on the delivered `gd-*` boards. Palettes are the hex values sampled from the real logos; typefaces are the ones the live products actually ship (AeiMate: Geist; SanaEase: Fraunces + Open Sans, read from their CSS). KingSummon has no type specimen because its in-game lettering isn't a known typeface.
- `workCategories.ts` matches on `discipline`; each category carries its `cat-*-hero`, loop and bento slot ids. `filterCategory` is kept for compatibility but nothing reads it for grouping any more. `featured-work/api/projects.ts` was already gone.
- `src/config/v2Assets.ts`: `getV2Asset(slot)` → `{src, alt, w, h, video} | null` from `public/v2-assets/manifest.json` (plus optimised copies from `_opt/index.json`, Step 9). Every caller falls back to the previous image.
- **ProjectShell** (`components/project/ProjectShell.tsx`): breadcrumb (All builds / category), hero (category + status pills, logo, H1, pitch), meta row (role, when, platform, stack), links bar with lucide/brand icons (no emoji), the template body, case-study tabs (roving tabindex, arrow keys), comments, prev/next **within the same discipline**, and a "More {discipline}" strip. Hero = `proj-<slug>-cover` → thumbnail → CSS typographic cover.
- **GameTemplate:** lite YouTube facade (when a video exists), "Play it" panel (platform, size, APK download — or "read the source" / "no public build"), "How it plays" card (only facts from the project), feature beats, filmstrip gallery with a lightbox (arrows, swipe, Esc, focus trap, focus return), stack.
- **ThreeDTemplate:** generic `ModelViewer` (`components/project/ModelViewer.tsx`), slug-driven through the existing `/api/models/[slug]` proxy (XOR + same-site checks kept). Orbit with damping, clamped wheel/pinch zoom, auto-rotate toggle, reset, fullscreen; Lit / Clay (canvas-drawn matcap) / Wireframe / Normals; Studio / Warm / Night lighting; play/pause when the GLB has clips; spec panel measured from the loaded scene (triangles, materials, texture maps, download size) plus the data rows; a real progress bar and an error state with retry. Touch: the page keeps scrolling until "Interact" is tapped. Loaded with `next/dynamic` (`ssr:false`) only when scrolled near. The showreel plays in a lite embed on the page. Placeholder marketplace links ("Listing soon") are gone until real listing URLs exist.
- **AppTemplate:** filmstrip in a browser frame (16:10/16:9) or phone frame (9:16), optional lazy live-site iframe ("Preview the live site here"), feature grid, a client → logic → data architecture diagram built from the project's stack, metrics, and the `mock-*` device compositions.
- **GraphicTemplate:** logo on dark/light toggle, palette (click copies the hex, with a toast), type specimen, keyboard-accessible before/after slider (raw screen vs presented mockup), masonry boards with zoom, decisions.
- **Empty media:** projects without media get a CSS typographic cover (title + discipline + motif); empty galleries are never rendered.
- **/builds:** filters All / Games / 3D / 3D Models (sub-filter) / Apps / Graphic Design, driven by `discipline`; cards use `proj-<slug>-card`; the featured rotator uses `proj-<slug>-cover` and the enhanced screenshots; the company rail is a focusable region (← / → page, Home / End).
- **Category pages:** `cat-*-hero` banner with its silent loop (motion allowed only), pointer spotlight, the discipline card style, gallery, and the other three crafts.
- **Homepage bento:** every card now paints its `bento-*-cover` first (3D also plays `bento-3d-loop`). The avatar cut-out in the 3D card was dropped — with real 3D work in the card the character over it no longer read well; the section now simply covers the scroll-avatar.
- **Sitemap:** every route, every `/builds/[slug]` and every category, with a stable `lastModified`.
- `next.config.ts`: `images.localPatterns` allows `/v2-assets/**?v=N` (N ≤ 24) so revised assets bust the optimiser cache.

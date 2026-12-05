# Prompt for Claude Code — v2 finish pass (code, interaction, copy, security)

Paste everything below the line into a new Claude Code session opened in
`E:\ReaganS369\Portfolio\Portfolio_2026\reagan-portfolio`.

---

You are finishing Reagan Sagolsem's portfolio site to a shippable v2 **today**. Work on the `version-2` branch only. Never commit to `main`, never merge into `main`, never force-push. Reagan reviews `version-2` and merges it themself.

## Operating mode: autonomous, finish everything, don't ask questions

- **Run every step below to the end in this one session.** Don't stop to report progress. Don't ask Reagan questions midway. Don't hand back a partial result. Your only message to Reagan is the final report after Step 10 passes.
- Every decision you'd normally ask about is answered in the "Decisions already made" section at the bottom. For anything not covered there, make the call that best matches the existing dark/warm/editorial look and the 10/10 bar, write it in `docs/v2/REPORT.md` under "Calls I made", and keep going.
- The only things you may leave for Reagan are actions that need credentials you don't have (Supabase dashboard / database access), listed in the report as exact copy-paste steps.

## Quality bar: 10/10, measured, not claimed

Every page must score 10/10 on this rubric before you finish. Step 10 has a scoring loop.
- **Spacing:**
  - Every section uses the token rhythm (Step 1).
  - Headings, eyebrows and body text have the same spacing relationships on every page.
  - Nothing touches the viewport edge or the custom scroll track.
  - No orphan single words in headings at 1280/1440.
  - Equal-height cards in each grid.
- **Interaction:**
  - Every interactive element has hover, focus-visible, active and disabled states.
  - Touch targets are ≥ 44px.
  - Motion is 60fps (only transform/opacity animated) and respects reduced motion.
  - No interaction depends on hover alone; touch can do everything.
- **UX:**
  - Every data-driven block designs all four states: loading (skeleton, not spinner text), empty, error with retry, success.
  - No dead ends: every page ends with a next action.
  - Back/forward work.
  - Deep links work.
  - Forms keep the user's input on error.
- **Visual:**
  - One palette, one type scale, one button system, one card system.
  - Images never stretch or pop in; aspect ratio is reserved and they fade in.
  - CLS < 0.05.
- **Mobile parity:** 390px is designed, not squeezed. Every feature works there, either directly or through an equivalent.
- **Accessibility:**
  - Keyboard can reach and operate everything.
  - Visible focus.
  - Correct heading order (one h1 per page).
  - Contrast ≥ 4.5:1.
  - Screen-reader labels on icon buttons.

## How this job is split (read first)

A second worker, ChatGPT, is producing **visual assets only** (images, video loops, OG cards, covers, mockups) in parallel. You own **all code, copy, interaction, SEO, security and QA**. You will never edit each other's files.

- **Contract:** `docs/v2/ASSET_SLOTS.md`. Read it fully. Every asset has a fixed slot ID.
- **ChatGPT writes only** `public/v2-assets/**` (including `public/v2-assets/manifest.json`). **You never write there**, except `public/v2-assets/_opt/`, where you may put optimized copies you generate.
- **Wiring:** create `src/config/v2Assets.ts`. It reads `public/v2-assets/manifest.json` and exposes `getV2Asset(slotId)`, which returns `{src, alt, w, h} | null`. Every place that uses a slot must fall back to today's image when it returns `null`, so the site works whether or not ChatGPT has delivered yet. Re-check the manifest before each commit and wire any newly delivered slots.
- **Git hygiene:**
  - Before every push: `git pull --rebase origin version-2`.
  - Commit after every finished step, prefixed `v2:`. Push to `origin version-2`.
  - If a rebase conflicts in `public/v2-assets/**`, take theirs. ChatGPT's commits are prefixed `assets:`.
- **ChatGPT's notes:** ChatGPT may also write `public/v2-assets/IDEAS.md` (visual-QA notes) and `enh-*` enhanced screenshots. Read IDEAS.md before Step 6 and again before Step 10, and implement what fits the bar. Prefer `enh-*` versions of gallery screenshots when they exist.
- **Missing assets:** if you need an asset that is not in the slot list, add it to the bottom of `docs/v2/ASSET_SLOTS.md` under "## Requested by Claude" and tell Reagan in your final report. Don't create image art yourself.

## Rules for this repo

- Read `AGENTS.md`: this Next.js (16.2.9) has breaking changes. Check `node_modules/next/dist/docs/` before using any Next API (metadata, `not-found`, route handlers, `generateStaticParams`).
- Your memory notes for this project load automatically. Respect their warnings:
  - `brainRegions.ts`, `rig.generated.ts` and the paper-character SVG rigs are **generated**. Edit the tools, never the outputs.
  - Reagan wants the v3/v5 paper-cut character used **as is**. Don't redraw it.
  - The Journey section is pinned at 100vh, a hard height budget.
  - Homepage `JOURNEY` year gaps (2021, 2023) are intentional.
  - Two JOURNEY datasets coexist on purpose.
  - Admin/CMS lives in a separate repo (`nngtw-admin`); this repo's `api/` files are read-only for CMS purposes.
- There are no Tailwind utilities in use; `globals.css` doesn't import Tailwind. Write plain CSS in the existing per-feature CSS files.
- Motion: `motion/react` v12 (`[0.22,1,0.36,1] as [number,number,number,number]` for cubic eases), GSAP 3, R3F 9 + drei 10, three 0.185. Don't add Lenis. The site has its own magnetic/section snap (`useMagneticSnap`, `useSectionSnap`, `useJourneySnap`), and a second smooth-scroller will fight it.
- **Browser verification:** use playwright-core installed in your scratchpad (not the repo), pointed at `C:\Program Files\Google\Chrome\Application\chrome.exe`.
  - Seed `sessionStorage['reagan-intro-watched']='1'` via `addInitScript`.
  - Use `reducedMotion:'reduce'` for deterministic scroll stops.
  - The page scrolls on `document.body` (body has `overflow: hidden auto`), not `window`. Scroll `document.body`.
  - Wait for the "Loadıng" overlay to disappear before measuring.
  - Use `127.0.0.1`, not `localhost`.
  - Known issue: running several headless sessions against the dev server at once returned blank white pages. Run them one at a time, and prefer a production build (`npm run build && npm start`) for the final walk.

## Priority order (ship-safe: the site must be releasable after every step)

### Step 0 — Baseline
1. `git switch version-2 && git pull`.
2. Run `npm run lint`, `npx tsc --noEmit` and `npm run build`. Record which errors already existed and fix anything that blocks the build.
3. Take a baseline screenshot walk at 390 / 834 / 1280 / 1920 of `/`, `/builds`, `/builds/human-heart`, `/builds/sanaease`, `/builds/category/technical-3d-art`, `/origin`, `/stats` and `/comms`. Keep it in your scratchpad to compare against at the end.

### Step 1 — One design system (spacing, type, buttons, eyebrows)
Today each page has its own prefixed system (`op-` on /origin, `bp-` on /builds, `sl-`/`mind-` on /stats, unprefixed on /comms, ad-hoc on home). `op-` and `bp-` duplicate identical values. Unify:

- **Tokens:** create `src/styles/tokens.css`, imported once from `app/globals.css`.
  - **Spacing scale:** `--space-1..10` (4, 8, 12, 16, 24, 32, 48, 64, 96, 128 px).
  - **Section rhythm:** `--section-pad-y: clamp(72px, 9vw, 140px)`, mobile `clamp(56px, 12vw, 80px)`.
  - **Containers:** `--container: min(1320px, 92%)` (content pages) and `--container-wide: min(1600px, 92%)` (homepage and /stats).
  - **The 769–1399px gutter rule** from /origin (fixed 56px gutter, so content never collides with the `CustomScrollTrack` 20–48px from the right edge) becomes global.
  - **Radii:** `--radius-sm 8`, `--radius-md 14`, `--radius-lg 24`, `--radius-pill 999`.
  - **Easing:** `--ease-out-expo: cubic-bezier(.22,1,.36,1)`. Also export a single `EASE` from `src/lib/motion.ts` and replace the ~10 local `EASE` copies.
  - **Type scale:** `--fs-display`, `--fs-h1`, `--fs-h2`, `--fs-h3`, `--fs-lead`, `--fs-body`, `--fs-small`, `--fs-micro` as clamps. Nothing renders below 12px; today the chips go down to 8.5 and 9.5px.
- Make `bp-*` / `op-*` tokens aliases of the new tokens instead of separate values.
- **Backgrounds:**
  - Base is `--dark #1d1010`.
  - Featured Work uses `#000` and the footer `#160e0e`. Either make them tokens (`--surface-deep`, `--surface-footer`) or remove the difference.
  - Replace raw `rgba(245,138,31,…)` literals with `color-mix(in srgb, var(--primary) X%, transparent)`.
  - `--color-background` in `hero/styles/base.css:102` is undefined. Fix it.
- **Section headers:** every section on every page uses one header pattern: index number + eyebrow + title (+ optional lead).
  - Today this is `SectionNumber` on home and `OriginHead` on /origin. Converge on one component and keep a variant prop for the stacked Journey style. Journey styles are scoped under `.journey-heading`; keep that scoping.
  - Remove the duplicate h2s: each homepage section has both an sr-only h2 and a visible h2. Keep one visible h2, and connect it with `aria-labelledby`.
  - Add the missing "05 / Let's Talk" eyebrow to the homepage ContactCTA.
- **Buttons:** collapse the 5 button styles (`.btn-3d`, `.review-cta-button`, `.cta-action`, `.brain-more`, `.footer-nav__link`) into one `Button` with variants `primary | secondary | ghost | link`, sizes `md | lg`, and an icon slot. Every variant gets a visible `:focus-visible` ring (2px `--primary` + 3px offset).
- **Left-62% sections:** fix the Testimonials and ContactCTA containers. Their comment says "left ~60%", but `margin: 0 auto` centres them, so their left edge doesn't line up with the heading. Left-align them to the shared container edge.
- **Section padding:** apply `--section-pad-y` to every section on every page, then compare with the baseline screenshots.
  - Today's values vary: hero 100–160/90, featured 120/100, journey 120, brain nav+26/36, testimonials 120/140, contact 120/160, /comms 150 7% 120, /origin 40–74.
  - Pinned or 100vh sections keep their height and adjust inner padding only.

### Step 2 — Projects: one template per discipline (biggest content gap)
Today every project uses one generic detail page, and the only branch is `is3D = Boolean(project.modelUrl)`. Categories are a hack: `filterCategory` plus tag-matching in `workCategories.ts`, and graphic design is matched by tags `UX/UI` / `BRANDING`. Rebuild:

1. **Data:** add `discipline: 'game' | '3d' | 'app' | 'graphic'` to `ProjectItem` (`src/features/featured-work/data/projectsData.tsx`) and set it on all 14 projects.
   - games → `game` (kingsummon, arithmetic-destination, arkham-unreal-systems)
   - 3d → `3d` (3d-showreel, human-heart, heatfleet-3d-qa, lamzing-3d-xr)
   - products / ai → `app` (aeimate, sanaease, richingness, nngtest, witheye-vision-break, flyku-ai-automation, hunter-proptech-facades)
   - `graphic` gets the brand/identity entries. Today none are standalone, so add the graphic-design boards as gallery-type entries once the `gd-*` slots land, or show the category gallery.
   - Make `workCategories.ts` match on `discipline` instead of tags.
   - Keep `filterCategory` for the existing /builds filters, or derive it from `discipline`.
   - Delete the dead `featured-work/api/projects.ts` Supabase query if nothing imports it.
2. **Shared shell** (`ProjectShell`): back link, hero (category pill, status, logo, H1, one-line pitch), meta row (role, year, platform, stack), links bar (lucide icons instead of the 📥 💻 🔗 emoji), the template body, case-study tabs, **prev/next within the same discipline**, and a "More {discipline}" related strip. Hero image = `proj-<slug>-cover` slot, falling back to the current thumbnail, then to a generated typographic cover.
3. **Templates**, all sharing the shell:
   - **GameTemplate:**
     - Trailer/gameplay block: YouTube lite-embed facade (thumbnail + play, iframe only on click), or an mp4.
     - "Play it" panel: platform, build size, APK download button with file size, version.
     - Controls/keymap card.
     - Feature beats: 3–5 mechanic cards with icon + one sentence.
     - Filmstrip gallery with lightbox (keyboard arrows, swipe, Esc, focus trap).
     - Systems breakdown (case-study tabs).
   - **ThreeDTemplate:** turn `HeartModelViewer.tsx` into a generic, slug-driven `ModelViewer`.
     - Add every new model through the existing `src/app/api/models/[slug]/route.ts` proxy map. Keep the XOR + same-site checks.
     - Add OrbitControls-style wheel/pinch zoom with clamped distance, damping, an auto-rotate toggle, a reset view button, and fullscreen.
     - Add a render-mode toggle: Lit / Clay (matcap) / Wireframe / Normals. Add lighting presets: Studio / Warm / Night (drei `Environment` presets or Lightformers).
     - Add an animation play/pause when the GLB has clips, and a spec panel (tris, materials, textures, file size, computed from the loaded scene where possible).
     - Add a **real error state** with retry (today it shows "Loading 3D Heart…" forever on failure) and a **progress bar** (use `onProgress`).
     - **Touch:** don't capture page scroll until the user taps "Interact" (today `touch-action: none` traps scrolling).
     - Generic copy ("Loading model…", aria-label from the project title).
     - Showreel: lite YouTube embed on the page instead of a link out.
     - Render gallery for stills.
     - `HEART_SPECS` / `WORK_DONE` / `SOFTWARE_USED` move into the project data.
     - Marketplace links that point at bare homepages ("Listing soon") are hidden until real listing URLs exist.
   - **AppTemplate** (web + mobile + AI):
     - Device-frame gallery: browser frame for 16:10/16:9, phone frame for 9:16, driven by `aspectRatio`.
     - "Visit live" + "View on Figma" (SanaEase has a Figma link) with an optional lazy iframe preview.
     - Feature grid, an architecture/stack diagram (simple SVG/CSS boxes: client → API → data), and metrics.
     - Uses `mock-<slug>-0N` slots when present.
   - **GraphicTemplate:**
     - Masonry board gallery (`gd-*` slots) with zoom.
     - Palette swatches: click copies the hex, with a toast.
     - Type specimen block and logo-on-dark/light toggle.
     - Before/after slider (keyboard accessible) when two images exist.
4. **Empty media:** projects with no media (richingness, nngtest, witheye, the 5 company projects) must not look broken. Use the `proj-<slug>-cover` slot, else a CSS typographic cover (title + discipline + accent motif). Never show an empty gallery.
5. **/builds listing:**
   - The catalog filters become All / Games / 3D / Apps / Graphic Design (driven by `discipline`). Keep the "3D Models" (has `modelUrl`) chip as a sub-filter.
   - Cards use the `proj-<slug>-card` slot.
   - Add keyboard support to the CompanyWork rail.
   - Category pages (`/builds/category/[category]`) get the `cat-*-hero` banner and use the discipline template's card style.
6. **Homepage bento:** the 3D Design card has `cardMedia: []` and shows no 3D work. Use `bento-3d-cover`/`bento-3d-loop`. Graphic Design shows only two logos; use `bento-graphic-cover`. Game and XR covers are optional upgrades. Keep the avatar cut-out behaviour only if it still reads well with real media; otherwise drop it on that card.
7. **Sitemap:** add every `/builds/[slug]` and `/builds/category/[category]`.

### Step 2B — Comments on projects + editable reviews, with no accounts (the "guest pass")

Reagan wants visitors to comment on any project, and on individual elements inside a project (a specific gallery image, the 3D model, a video). Comments can be public or private. Visitors can edit or delete their own comments and reviews later. **No sign-up, no accounts, no email login. This is a portfolio, not a social network.** Build exactly this:

#### 1. Guest pass (browser-held identity)
- On a visitor's first comment or review, create a guest pass and store it in `localStorage` under `rs-guest-v1`:
  - `guestId`: UUID, public
  - `secret`: 32 random bytes from `crypto.getRandomValues`, base64url, private
  - `displayName`
  - `avatar`: the existing custom-avatar string from the review modal's avatar builder; reuse `serializeCustomAvatar`/`parseCustomAvatar`/`ReviewAvatar`
  - `relationship`
  - `createdAt`
- Put all of this in one module, `src/lib/guestPass.ts`: get, create, update, clear, export, import. SSR-safe; it must never touch `window` during render.
- **The server never stores the secret,** only `secret_hash = sha256(secret)`, via pgcrypto inside the database functions below.
- **Returning visitor** (pass present):
  - Every comment/review form is prefilled.
  - It shows a chip "Commenting as {avatar} {name} · Change".
  - They never retype their name or redraw their character.
- **Change identity:** editing the name/avatar from the chip updates the pass and calls `update_guest(guest_id, secret, name, avatar, relationship)`. Every earlier comment and review by that guest shows the new name/avatar automatically, because public views join to `guests` and never copy the name per row. Legacy reviews without a `guest_id` keep their stored name.
- **Own content:** comments/reviews whose `guest_id` matches the local pass show a "⋯" menu with **Edit** and **Delete**.
  - Edit is in place, with Save/Cancel. Esc cancels, ⌘/Ctrl+Enter saves. It then shows an "edited" label with a relative time.
  - Delete is a soft delete (`deleted_at`). It disappears immediately (optimistic), with an **Undo** toast for 6 seconds. Undo calls `restore_comment`.
  - Editing has no time limit: as long as the pass is in this browser, the visitor stays in control (Reagan's decision).
- **Clearing browser data = losing control.** That's expected. A small info tooltip on the "⋯" menu says: "You can edit or delete this from this browser. Clearing your browser data removes that." After a wipe the visitor simply starts a new pass next time.
- **Optional device transfer** (not an account): in the identity chip menu, "Use on another device" shows a one-time **recovery code**. It is the `guestId.secret` pair, shown with a copy button and the warning "Anyone with this code can edit your comments." The other device pastes it under "I have a code". Also include "Forget me on this browser", which clears the pass after a confirm.

#### 2. Database (new migration `supabase/migrations/20261205_guest_comments.sql`, additive, idempotent)
**Tables:**
- `guests`: `id uuid pk`, `secret_hash text not null`, `display_name text check(len 1–60)`, `avatar text check(len ≤ 2000)`, `relationship text`, `created_at`, `updated_at`.
- `comments`:
  - `id uuid pk`, `guest_id uuid fk → guests`
  - `target_type text check in ('project','site')`, `target_id text` (project slug, or `'site'`), `anchor text null` (element inside the target: `'model'`, `'gallery-3'`, `'video'`, `'board-2'`)
  - `parent_id uuid null` (one level of replies)
  - `body text check(len 1–2000)`
  - `visibility text check in ('public','private')`, `status text default 'approved' check in ('approved','pending','hidden')`
  - `is_owner boolean default false` (Reagan's replies, set only from admin)
  - `created_at`, `updated_at`, `edited_at null`, `deleted_at null`
- `comment_reactions`: `comment_id`, `guest_id`, `emoji text check in ('👍','❤️','🔥','👏')`, pk(comment_id, guest_id, emoji).
- `reviews`: add `guest_id uuid null`, `edited_at`, `deleted_at`.

**Locking down tables:**
- RLS on, and **no direct anon INSERT/UPDATE/DELETE on any of these tables**.
- `revoke select on comments, guests from anon`. Anon reads only through views.

**Views** (anon SELECT):
- `public_comments`: approved, not deleted, public only. Joins `guests` for the current `display_name`/`avatar`. Excludes `secret_hash` and private rows. Includes reaction counts.
- `public_reviews`: same idea. **Excludes `private_suggestion`.**

**Functions:** all writes go through `security definer` functions with `set search_path = public`, each verifying `encode(digest(p_secret,'sha256'),'hex') = guests.secret_hash`:
- `upsert_guest`, `update_guest`
- `create_comment`, `edit_comment`, `delete_comment`, `restore_comment`
- `toggle_reaction`
- `create_review`, `edit_review`, `delete_review`
- `get_my_private_comments(guest_id, secret, target_id)`, so authors see their own private comments with a 🔒 "Only you and Reagan can see this" badge

Grant `execute` to anon.

**Abuse limits inside the functions:**
- Max 5 comments per guest per minute and 40 per day.
- Max 2 URLs per body.
- Reject bodies that are all whitespace or repeated characters.
- Trim everything.
- The honeypot is checked client-side and rejected server-side if non-empty.

**Realtime:** publish `comments` changes. The client re-reads the view on change; don't trust payload columns, because they could include private rows. Prefer broadcasting only ids.

#### 3. The existing reviews hole (fix it in the same migration)
`supabase/migrations/20260704_reviews.sql` creates the policy `reviews_public_all … for all using (true) with check (true)`. Right now **any visitor can read, edit or delete every review, and read every "private note · only Reagan sees this"** (`select('*')` in `src/features/testimonials/api/reviews.ts`, and realtime broadcasts the column too).
- Drop that policy and revoke direct anon writes.
- Switch the site to the `public_reviews` view plus the RPCs.
- Stop selecting `private_suggestion` anywhere in the public site.
- The admin app uses the service-role key and keeps full access. Don't break it, and don't rename existing columns.
- Existing reviews created in localStorage (`user_submitted_reviews`) are migrated once into the guest pass flow, or shown read-only. Don't lose them.

#### 4. UI
- **Project comments** (`ProjectComments`): a section on every project detail page, above prev/next. It contains:
  - a composer (identity chip or first-time name + avatar builder, textarea with a counter, Public/Private segmented toggle, Post);
  - a sort control (Newest / Top);
  - the list;
  - one-level replies;
  - reactions;
  - Reagan's replies shown with an "Author" badge.
  - Skeleton while loading. Empty state: "No comments yet — tell me what you think of {project}." Error state with retry.
  - Optimistic posting, with rollback and inline error on failure.
- **Element comments:**
  - In the gallery lightbox, the 3D viewer and the video blocks, a small speech-bubble button with a count badge opens a side drawer (bottom sheet on mobile) with that anchor's thread, using the same component filtered by `anchor`.
  - Gallery thumbnails with comments show a tiny count dot.
  - Deep link `?comment=<id>` scrolls to the comment and highlights it; the anchor opens its drawer.
- **Reviews:** the testimonials carousel cards get the same "⋯" Edit/Delete for the visitor's own reviews. The review modal prefills from the guest pass. Remove the "only Reagan sees this" promise until the leak is fixed and verified, then restore it.
- **Graceful fallback:** if the new tables/functions don't exist yet (PostgREST `PGRST202` / `42P01`):
  - The composer still works in **local-only mode**: comments are saved in localStorage and shown only to the author, with the label "Saved on this device — it'll be published once comments go live".
  - They sync automatically on a later visit once the functions respond.
  - Nothing looks broken.

#### 5. Applying the migration
- If you have database access (a linked Supabase CLI, or `SUPABASE_DB_URL`/`DATABASE_URL` in `.env.local`), apply this **additive** migration and verify it with anon-key requests:
  - anon cannot `select private_suggestion`;
  - anon cannot `update`/`delete` reviews directly;
  - the RPCs work with the right secret and fail with a wrong one.
- If you don't have access, put the full SQL in `docs/v2/APPLY_ME.sql` with a short "paste into Supabase → SQL Editor → Run" instruction. This is one of the few allowed manual steps.
- Never drop tables or delete data.

**Tests:** write `src/lib/guestPass.test.ts`-style unit checks (or a scratchpad script if no test runner exists) for create/import/export/clear. Write an end-to-end playwright script: post as a new guest, rename, confirm the old comment shows the new name, edit, delete, undo, clear storage, confirm the ⋯ menu is gone.

### Step 3 — Copy deck (apply exactly; keep Reagan's voice: confident, concrete, no buzzwords)
**Global:**
- One role line everywhere: **"Technical Artist · Game Developer · XR Creator"**. Today it varies: "XR Explorer" in the OG/schema, "Creative Technologist" on /origin, "Game Designer… 3D Generalist" on /comms.
- Casing: **"Available for work"** everywhere.
- Footer link labels match the nav: **Builds · Origin · Stats · Comms · CV · GitHub**. Add Stats; it's missing today.
- Footer credit: `© {new Date().getFullYear()} Reagan Sagolsem · Designed and built with Next.js` (drop the doubled "Designed by Reagan Sagolsem"; the year is hardcoded today).
- Remove every user-facing mention of "Supabase".

**Homepage:**
- Hero body: "I design and build games, real-time 3D and XR — from the first sketch to the shipped build."
- Hero "Watch Showreel" points at the actual showreel video URL if one is in the data. If not, keep the channel link, but label it "Watch on YouTube".
- Featured Work header: index "01", eyebrow "Selected Disciplines", title **"Four crafts, one pipeline."**
- Cards. Keep the category labels; replace the titles and descriptions:
  - GAME DEVELOPMENT, **"Worlds you can play"**: "Gameplay systems, multiplayer and AI in Unreal Engine 5 and Unity — from first prototype to playable build." Chips: Unreal Engine 5, Unity, C++, C#, Multiplayer.
  - 3D DESIGN, **"Assets that hold up in real time"**: "Production 3D, procedural systems, shaders and rigs in Blender and SolidWorks — 200+ models delivered for studios." Merge its two chip groups into one "Toolkit" group.
  - XR & APP DEVELOPMENT, **"Products people actually open"**: "Web, mobile and AI products — SanaEase, AeiMate, Richingness — built with React Native, Next.js and TypeScript." Chip "Next.js 15" → "Next.js".
  - GRAPHIC DESIGN, **"Identity, interface, motion"**: "Logos, UI systems and motion graphics, designed with the same rigour as the code behind them."
  - Chip group heading: "Toolkit" on every card (not "Core Skills" ×3).
  - Add a "See all builds →" link under the grid.
- Journey: keep it as is (just finalized). Only make `.year-item` keyboard-accessible (see Step 5).
- How I Think: keep.
- Testimonials:
  - Local-save failure badge: "Couldn't publish right now — your note is saved on this device."
  - Empty state: "No notes yet — be the first to leave one."
- ContactCTA: keep "LET'S BUILD SOMETHING TOGETHER". Add the eyebrow "05 / Let's Talk". Replace the lucide `Link2`/`GitBranch` stand-ins with proper LinkedIn/GitHub glyphs (inline SVG paths, e.g. from simple-icons, no new heavy dependency).

**/builds:**
- Description: "Games, products and 3D pipelines I designed and built — three in focus, then the full catalog."
- Catalog sub: "Filter by discipline — playable games, shipped apps, real-time 3D and identity work."

**/origin:** cut the buzzwords. "Architecting" appears ×4, "pioneering" ×2, "next-generation" ×2, and "feel alive" appears twice.
- Hero heading: **"I build worlds where code and art meet."**
- Hero body: "I'm Reagan Sagolsem — a technical artist and game developer from Manipur, India. I work across real-time 3D, gameplay systems and product design, and I care most about the moment something on screen starts to feel real."
- Story section title: "My Story" (not "My Journey", which collides with the timeline's purpose).
- Rewrite the Story paragraphs and the Experience sub without "architecting / pioneering / next-generation". Keep the facts.
- Closing stays: "I don't just write code. / I build worlds that feel alive." This is the only "feel alive" left on the site.
- Hero facts "200+" / "19K+" are hand-typed copies of COMPANY_WORKS metrics. Derive them from the data.

**/stats:** eyebrow "What I'm Made Of" (matches the nav), h1 "Explore the mind".

**/comms:**
- The heading "Let's build something worth remembering." becomes the page **h1**.
- "CONTACT CARD" becomes an h2.
- Visible labels for every field: Name, Email, Project or company (optional), Message.
- Errors per field ("Add your email so I can reply"). Network/RLS failure: "Something went wrong sending that. Email me directly at {email}." Today validation and network failures share one wrong message.
- Success: "Thanks — I'll reply within two days."
- The email address is hardcoded in two places. Move it to one constant in `src/config`.

### Step 4 — SEO, metadata, routes
- Per-route metadata for `/origin`, `/stats`, `/comms`, `/builds`, `/builds/[slug]` (`generateMetadata` from project data) and category pages. The pages are `'use client'`, so add a server `layout.tsx` per route, or split into a server `page.tsx` + client component; check the Next 16 docs first.
- **Fix the canonical bug:** the root layout's `alternates.canonical = baseUrl` makes /origin, /stats and /comms all canonicalize to `/`. Each route sets its own canonical.
- **OG images:** use `og-*` slots via metadata `openGraph.images` when present, else the generated `opengraph-image.tsx`. Project pages use `proj-<slug>-cover`.
- **Icons:** add `app/icon`, `apple-icon` and a web manifest using the `icon-*` slots, falling back to `favicon.svg`. `PERSON_SCHEMA.image` should point at a real photo or OG image, not `favicon.svg`.
- Add `app/not-found.tsx` (uses `notfound-art`, copy: "This level doesn't exist — yet." + buttons Home / Builds) and `app/error.tsx` (friendly retry).
- `sitemap.ts`: all routes; give `lastModified` a stable date per route.
- Remove `src/app/test` and `src/app/test-split`, or `noindex` + 404 them in production. Remove the `/admin/` disallow (no admin here).
- Remove `console.log('SUPABASE URL…')` in `lib/supabase/client.ts`.

### Step 5 — Accessibility and motion safety
- `MotionConfig reducedMotion="user"` at the root. Respect `prefers-reduced-motion` in the ReviewsCarousel auto-scroll, VariableProximity, RibbonsCursor and the /origin and /comms blur reveals.
- Visible `:focus-visible` on the nav ribbons, hero buttons, testimonials CTA, contact buttons and footer links.
- Journey `.year-item`: `role="button"`, `tabIndex=0`, Enter/Space toggles it, `aria-expanded`.
- Lightboxes and modals: focus trap, Esc, return focus.
- The nav hides itself during Journey/Brain. Make sure keyboard focus inside the nav reveals it.
- Every `<img>` gets meaningful alt text (from manifest `alt` for slots) or `alt=""` if decorative. Add `width`/`height` to stop layout shift.
- Contrast: check muted text on `#1d1010` meets 4.5:1.

### Step 6 — Interactive polish ("as interactive as possible", but tasteful and fast)
Add these, each behind `prefers-reduced-motion` and each cheap on mobile:
1. **Page transitions:** a short (≤350ms) shared fade/slide between routes. Use the View Transitions API if Next 16 supports it (check the docs), else a motion `AnimatePresence` template. Never block navigation.
2. **Project card hover:** 3D tilt (max 6°) + cursor-follow light (reuse the existing `usePointerLight` from FeaturedWork). On hover, cycle `previewImages` (logic already exists in BuildsShowcase; reuse it).
3. **Magnetic buttons:** use the existing Magnet hover consistently on primary CTAs only.
4. **Cursor spotlight** on the /builds hero and category banners (a CSS radial following the pointer, desktop only).
5. **3D viewer:** everything in Step 2 (modes, presets, auto-rotate, fullscreen).
6. **Before/after slider and palette copy** on graphic projects.
7. **Scroll progress** for long project pages: a thin accent bar under the nav.
8. **Keyboard shortcuts on project pages:** ← / → prev/next project, `Esc` back to /builds. Show a small hint.
9. **Testimonials:** drag momentum already exists. Add arrow-key control and pause on focus.
10. **Hero:** wire the dead `--spot` cursor light on `.btn-3d` (`HeroButtons.tsx`), or remove it.

Don't add new heavy dependencies without need. `three`/R3F/drei, `motion`, `gsap` and `ogl` are already installed.

### Step 7 — Dead code and leftovers
- **Intro bug:** the intro "watched" check is commented out, so the splash plays on every home visit (`GlobalLoadingProvider.tsx:264-271`). Restore once-per-session.
- Remove the `temp-grid-lines` div ("Remove when done", `GlobalLoadingProvider.tsx:521`).
- Remove the dormant `HeroVideoStage` + `PLAY_TRANSFORMATION_EVENT` + `hero/constants/videos.ts` hero-* paths, if nothing else uses them.
- Remove the dead skills-lab `BrainScene`/`BrainDetailPanel`/`brain-scene.css`/`skills-lab/data/*`, `StatsBreakdown.tsx`, `stats-page.css` and the empty `HomeHero.css`. First grep to confirm nothing imports them.
- Remove the no-op Tailwind classes in `layout.tsx`. Move `.sr-only` into `globals.css`.
- Remove Geist fonts if the new type scale doesn't use them.
- Don't touch `career/assets/**` or the generated character/brain files.

### Step 8 — Security pass (report, don't break)
- Secrets: `git grep` for keys/tokens. `.env.local` must stay ignored. `SUPABASE_SERVICE_ROLE_KEY` must never be referenced from client code (`NEXT_PUBLIC_*` only in the browser).
- **Contact form:**
  - Add a honeypot field, `maxLength` on every input (name 120, email 254, company 160, message 4000), a client-side cooldown (one submit / 30 s), and server-safe trimming.
  - Check `supabase/migrations/20261129_contact_submissions.sql`: the anon role may only INSERT (no SELECT/UPDATE/DELETE), with column length checks.
  - Database changes follow the Step 2B rule: apply additive migrations only if you have database access; otherwise put them in `docs/v2/APPLY_ME.sql`.
- **Reviews:** handled in Step 2B (the `using (true)` policy hole). Re-verify it here.
- Model proxy route: keep the same-site check. Add `Cache-Control` and limit the slug to the allow-list.
- **Report to Reagan (needs dashboard action, you can't fix it from code):** the Supabase `nngtw-assets` storage bucket accepts anonymous INSERT/DELETE. Anyone with the public key can overwrite or delete site media. Tell them which storage policies to change. RLS migration `0008` in the admin repo is written but not applied.
- Add security headers in `next.config.ts`: `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `frame-ancestors` via CSP. CSP must allow Supabase, YouTube (`youtube-nocookie.com`) and blob: for the model loader. Test that nothing breaks.

### Step 9 — Performance
- Lazy-load R3F, the ModelViewer and YouTube iframes (dynamic import, `ssr:false`, IntersectionObserver).
- Images: `loading="lazy"`, `decoding="async"`, explicit sizes. Optimize delivered slots into `public/v2-assets/_opt/` as webp with `sharp` (installed `--no-save` or in the scratchpad), and serve those when present.
- Fonts: `font-display: swap`; preload only the two hero fonts.
- Target Lighthouse ≥ 90 for Performance, Accessibility, Best Practices and SEO on `/` and one project page (production build).

### Step 10 — Final QA and report
- `npm run lint`, `npx tsc --noEmit` and `npm run build` are all clean (or only the errors that already existed, listed).
- **Screenshot walk** (production build) at 390 / 834 / 1024 / 1280 / 1440 / 1920 for every route in Step 0, plus all 4 category pages and one project of each discipline. For each, check that:
  - there's no horizontal overflow (`scrollWidth === innerWidth`);
  - no element is stuck at `opacity:0` after scrolling;
  - no console errors (except the known Supabase 400s for the dormant hero videos, which should now be gone);
  - nothing collides with the custom scroll track.
- Compare with the baseline and fix regressions.
- **10/10 scoring loop:**
  - Score every route (home, /builds, one project per discipline, 4 category pages, /origin, /stats, /comms, 404) against each rubric line (Spacing, Interaction, UX, Visual, Mobile, Accessibility), with the screenshot evidence.
  - Anything below 10: fix it, re-shoot, re-score.
  - Repeat until everything is 10, or the remaining gap is an asset ChatGPT hasn't delivered (list those).
  - Put the final score table in the report.
- Re-check `public/v2-assets/manifest.json` one last time and wire every delivered slot.
- Write `docs/v2/REPORT.md` covering:
  - what changed, per step;
  - which asset slots are wired and which are still on fallback;
  - what Reagan must do by hand (Supabase bucket policies, apply migrations, real showreel URL, CV PDF upload at `resume/reagan_sagolsem_cv.pdf` if missing, marketplace listing links);
  - known limitations.
- Push everything to `origin version-2`. Don't open a PR to main unless Reagan asks.

## Decisions already made (don't ask about these)

- **Branch:** `version-2` only. Push after every step. No PR, no merge to main.
- **Scope:** every step, 0–10, including 2B. Order is as listed. If time runs short, still finish Steps 8 and 10.
- **Copy:** use the Step 3 deck verbatim. Anything not in it should be short and concrete, in Reagan's voice, with no buzzwords.
- **Visual direction:** keep the existing dark warm palette (`#1d1010` / `#f58a1f` / `#df138a`) and fonts. No new colours or fonts. No light theme.
- **Comments:** auto-approved (same as reviews today). Public by default, Private is optional. Unlimited editing while the guest pass exists. Soft delete with undo. One reply level. Four reactions. No accounts, ever.
- **Moderation UI:** lives in the separate `nngtw-admin` repo, which is out of scope here. Provide admin-friendly SQL views (`admin_comments` with everything, service-role only) and note it in the report.
- **Assets:** if a slot is missing, use the fallback. Never block on ChatGPT, and never draw art yourself.
- **Dependencies:** small, well-known packages are allowed if clearly needed (e.g. `sharp` as a dev/no-save tool). No UI kits, no Tailwind activation, no Lenis.
- **Dead code:** delete it once a grep shows it's unused. Keep generated files and `career/assets/**`.
- **Test pages** (`/test`, `/test-split`): delete them.
- **Lint errors that already existed:** fix them if they're in files you touch; otherwise list them.
- **The live Supabase database / storage dashboard:** see the Step 2B rule. Storage bucket policies are always a manual step for Reagan, written as exact instructions.

When everything passes, send Reagan one final message: a short summary, the 10/10 score table, the manual steps (if any), and how to view it (`git switch version-2 && npm run dev` → http://localhost:3000).

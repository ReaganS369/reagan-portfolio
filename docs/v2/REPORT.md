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

## Step 2B — Comments and editable reviews on a guest pass (no accounts)

- **`src/lib/guestPass.ts`** — get / create / ensure / update / clear / export / import, SSR-safe, cross-tab events. `guestId` (UUID) + `secret` (32 random bytes, base64url) + name, avatar, relationship, createdAt under `rs-guest-v1`. Unit checks: `node scripts/test-guest-pass.mjs` → **9/9 pass**. `src/lib/useGuestPass.ts` is the hydration-safe React hook.
- **Database** — `supabase/migrations/20261205_guest_comments.sql` (additive, idempotent): `guests` (only `sha256(secret)` stored), `comments` (target, anchor, one reply level, public/private, status, `is_owner`, soft delete), `comment_reactions` (👍 ❤️ 🔥 👏), and `reviews.guest_id / edited_at / deleted_at`. RLS on, no direct anon writes; anon reads only `public_comments` / `public_reviews` (no `secret_hash`, no private rows, no `private_suggestion`; names/avatars joined live from `guests`). `admin_comments` (service role only) for the admin app. Every write is a `security definer` function that checks the hash: `upsert_guest`, `update_guest`, `get_guest_profile`, `create_comment`, `edit_comment`, `delete_comment`, `restore_comment`, `toggle_reaction`, `get_my_private_comments`, `create_review`, `edit_review`, `delete_review`, `restore_review`. Abuse limits inside the functions: 5/min and 40/day per guest, ≤ 2 links, no blank or single-repeated-character bodies, trimming, honeypot rejected server-side. Realtime: a trigger broadcasts only `{id, target_id}` on public topics; clients re-read the views. **The `reviews_public_all` policy is dropped and anon's direct read/write on `reviews` revoked.**
- **Applied?** No — there is no database URL or linked CLI in this repo, so it's in **`docs/v2/APPLY_ME.sql`** for Reagan. Then `node --env-file=.env.local scripts/verify-guest-comments.mjs` checks it with the anon key (right secret works, wrong secret refused, private note unreadable, anon update/delete refused). Run today, before the SQL, it fails exactly where expected — **anon can currently read the private note and update/delete reviews**.
- **UI** — `src/features/comments/`: a "What do you think?" section on every project page (above prev/next): composer (identity chip or first-time name + the review modal's avatar builder, now extracted to `AvatarBuilder`), counter, Public/Private toggle, honeypot, Post; Newest/Top sort; one-level replies; reactions; Reagan's replies get an "Author" badge; skeleton / empty (with `comments-empty-art`) / error-with-retry; optimistic posting with rollback and an inline error that keeps the text. "⋯" on your own comments: Edit in place (Esc cancels, Ctrl/⌘+Enter saves, "edited · time"), Delete with a 6-second Undo, and the tooltip "You can edit or delete this from this browser. Clearing your browser data removes that." Identity menu: edit name/character (earlier comments follow), "Use on another device" (recovery code + copy + warning), "I have a code", "Forget me on this browser" (with confirm). Private comments show "🔒 Only you and Reagan can see this".
- **Element comments** — speech-bubble buttons with count badges in the gallery lightbox, on the 3D viewer and on videos open a side drawer (bottom sheet on phones) with that anchor's thread; gallery thumbnails show a count dot; `?comment=<id>` scrolls to and highlights a comment and opens its anchor's drawer.
- **Reviews** — reads `public_reviews` (fallback before the migration: explicit columns, never `private_suggestion`); writes via the RPCs on the guest pass; the carousel shows "⋯ Edit / Delete" on your own notes (edit reopens the modal prefilled; delete has Undo). The modal is prefilled for returning visitors with a "Posting as …" chip. "Only Reagan sees this" is shown **only when the secure view answers** (i.e. after the SQL is applied); until then it reads "sent to Reagan, not shown in the carousel". Device-only reviews in `user_submitted_reviews` are moved onto the pass once the functions are live; reviews that already reached the database before passes existed stay read-only.
- **Fallback** — until the SQL is applied (`PGRST202` / `PGRST205`), comments work in local-only mode ("Saved on this device — it'll be published once comments go live") and sync automatically later.
- **E2E** — `scripts/e2e-comments.mjs` (playwright-core): post as a new guest → rename → old comment shows the new name → edit → Esc cancel → delete → Undo → anchor thread from the lightbox → clear storage → ⋯ gone. **9/9 pass** against the production build (local-only mode).

## Step 3 — Copy deck

- One role line, from `src/config/site.ts` (`ROLE_LINE`): **Technical Artist · Game Developer · XR Creator** — SEO title, `PERSON_SCHEMA.jobTitle`, the generated OG image, /origin's ID card, /comms intro. "Available for work" casing from `AVAILABILITY`.
- Footer: Builds · Origin · Stats · Comms · CV · GitHub (Stats added), credit `© {year} Reagan Sagolsem · Designed and built with Next.js`.
- No user-facing "Supabase" left in system copy (the review sync error now says "Couldn't publish right now — your note is saved on this device.").
- Homepage: new hero body; "Watch Showreel" opens the actual showreel (`youtube.com/watch?v=wMPfjgD2la8`, from the 3D Showreel project); Featured Work "01 / Selected Disciplines — Four crafts, one pipeline." with the four new card titles/descriptions, one "Toolkit" chip group per card (3D's two groups merged), "Next.js", and "See all builds →"; testimonials empty state "No notes yet — be the first to leave one."; ContactCTA "05 / Let's Talk" with real LinkedIn/GitHub glyphs (inline simple-icons paths).
- /builds description and catalog sub as written.
- /origin: hero "I build worlds where code and art meet." + new body; Story title "My Story"; story paragraphs, experience lead, journey "Today" and two discipline cards rewritten without "architecting / pioneering / next-generation"; the closing line is now the only "feel alive". Hero facts "200+" / "19K+" are parsed from `COMPANY_WORKS` scale metrics. Its buttons (still on the removed `btn-3d` markup) moved to the shared `Button`.
- /stats: eyebrow "What I'm Made Of", h1 "Explore the mind".
- /comms: the heading is the page h1, "CONTACT CARD" an h2; visible labels (Name, Email, Project or company (optional), Message); per-field errors ("Add your email so I can reply."); network failure "Something went wrong sending that. Email me directly at …"; success "Thanks — I'll reply within two days."; the address comes from one constant (`CONTACT_EMAIL`). The unused duplicate `Contact.tsx` was deleted.

## Step 4 — SEO, metadata, routes

- Route pages that were `'use client'` only to render client components are now server components exporting metadata (`/`, `/builds`, `/origin`, `/stats`, `/comms`); `/builds/[slug]` and category pages use `generateMetadata`. All go through `src/config/pageMeta.ts`.
- **Canonical bug fixed:** the root layout no longer sets `alternates.canonical`; every route sets its own (verified in the built HTML: `/origin` → `https://reagan.nngtw.com/origin`, etc.).
- **Share cards:** `og-default / og-builds / og-origin / og-stats / og-comms` slots; project pages use `proj-<slug>-cover` (identity pages their board); category pages their `cat-*-hero`. The generated card moved from `app/opengraph-image.tsx` (file-based metadata would have overridden the slots) to `app/og/route.tsx` and is the fallback for any missing slot. It now uses the brand colours and the new role line.
- **Icons:** `icon-512` and `apple-touch-icon` slots via metadata `icons`, falling back to `favicon.svg`; `app/manifest.ts` with `icon-512` + `icon-maskable-512`. `PERSON_SCHEMA.image` points at the real portrait photo.
- `app/not-found.tsx` (uses `notfound-art`; "This level doesn't exist — yet." + Home / Builds; returns 404) and `app/error.tsx` (friendly copy, `unstable_retry`, Home).
- `sitemap.ts`: every route with a stable `lastModified` (Step 2). `robots.ts`: `/admin/` disallow removed; `/api/` disallowed. `src/app/test` and `src/app/test-split` deleted.
- The `console.log('SUPABASE URL…')` lines in `lib/supabase/client.ts` are gone. Root layout lost the Geist fonts (unused by the type scale) and the no-op Tailwind classes; `MotionConfig reducedMotion="user"` now wraps the app (Step 5).

## Step 5 — Accessibility and motion safety

- `MotionConfig reducedMotion="user"` wraps the app (`components/site/MotionProvider.tsx`). Reduced motion also stops the reviews auto-scroll, the category-banner and bento loops (hydration-safe `usePrefersReducedMotion`), the cursor ribbons (now mouse-only and off under reduced motion) and the model viewer's auto-rotate. The blur reveals on /origin, PageIntro, VariableProximity and the old brain panel were removed — every entrance is now opacity + transform only (60fps and reduced-motion friendly).
- Focus: one global `:focus-visible` ring (2px primary, 3px offset) from `tokens.css`; every Button variant draws it; nav ribbons, hero buttons, testimonials CTA, contact buttons and footer links all use it.
- Journey `.year-item`: `role="button"`, `tabIndex=0`, Enter/Space toggles it, `aria-expanded`, visible focus.
- Lightbox, comments drawer, review modal and read-more modal: focus trap, Esc, focus returns to the opener (`hooks/useFocusTrap.ts`).
- The nav is no longer `inert` while hidden: tabbing into it reveals it (also over Journey / How I Think) and keeps it up while focus is inside.
- Images: delivered slots use the manifest `alt`; decorative images `alt=""`; raw `<img>` logos got width/height; slot images reserve their box and fade in.
- Contrast: muted ink is ≥ 4.5:1 on `#1d1010` (`--ink-2` 72%, `--ink-3` 62%); eight text colours at 40–55% alpha (placeholders, labels) were raised to `--ink-3`. Only the empty-star glyphs stay faint (decorative; the rating is in the label).

## Step 6 — Interactive polish

1. **Route transitions:** `app/template.tsx` fades each client-side navigation in (300ms, opacity only so fixed/sticky children are never displaced; the first load isn't animated; off under reduced motion). React 19.2's stable build doesn't export `<ViewTransition>` and Next's `viewTransition` flag is experimental, so the template route was the safe choice.
2. **Project cards:** catalog and project/category cards tilt toward the cursor (≤ 6°) with a cursor-follow light (`components/effects/Tilt.tsx`); catalog cards cycle the project's screenshots while hovered.
3. **Magnetic buttons:** one gentle `MagneticCTA` (the existing `Magnet`) on primary CTAs only — hero "Explore Projects", /origin "View My Builds" and "Get In Touch".
4. **Cursor spotlight:** /builds intro and every category banner (desktop, mouse only).
5. **3D viewer:** modes, lighting presets, auto-rotate, fullscreen (Step 2).
6. **Before/after slider** and **palette copy** on graphic projects (Step 2).
7. **Scroll progress** bar under the nav on project pages.
8. **Keyboard shortcuts** on project pages: ← / → previous/next in the discipline, Esc back to /builds, with a hint in the breadcrumb.
9. **Testimonials:** arrow keys step through the cards, focus pauses the auto-scroll.
10. **Hero `--spot`:** removed with the old `.btn-3d` (the hero buttons are the shared Button `lift` variant).

Everything is mouse/fine-pointer only where it follows the cursor, transform/opacity only, and off under `prefers-reduced-motion`. ChatGPT's `IDEAS.md` items that fit were taken: real bento covers as the first painted state, AeiMate's browser composite as its preview instead of the logo, the category art with a left scrim and bounded heading, the cover in its own media region, the comments empty-state art kept small above the copy.

## Step 7 — Dead code and leftovers

- **Intro bug:** the once-per-session check in `GlobalLoadingProvider` is restored — the splash plays on the first home visit of a session only.
- Removed the `temp-grid-lines` overlay (markup and CSS).
- Removed the dormant `HeroVideoStage` (+ `PLAY_TRANSFORMATION_EVENT`, its CSS, the `onVideoActiveChange` plumbing) and the `hero-intro / hero-idle / hero-transformation` paths — those files never existed in Storage and their HEAD probes were the homepage's Supabase 400s. The Journey video stays.
- Removed, after a whole-tree import check (`dead.cjs` in the scratchpad): skills-lab `BrainScene`, `BrainDetailPanel`, `brain-scene.css`, `skills-lab/data/*`; `StatsBreakdown.tsx`, `stats-page.css`, `brain-skills/constants`; the empty `HomeHero.css`; and never-imported leftovers `Certifications`, `Education` (+ api), `Experience` (+ api), `Gallery`, `Projects`, `Skills`, `SocialLinksSection`, `morph-text`, `Waves`, `featured-work/api/projects.ts`.
- Removed the no-op Tailwind classes and the Geist fonts from the root layout (Geist now loads only inside the AeiMate type specimen); `.sr-only` lives in `globals.css`.
- Not touched: `career/assets/**`, the generated character and brain files.
- Left for Reagan (optional): `package.json` still lists packages nothing imports any more (`clsx`, `tailwind-merge`, `class-variance-authority`, `radix-ui`, `react-hook-form`, `zod`, `shadcn`, `tw-animate-css`); they don't ship to the browser, so removing them is housekeeping, not a fix.

## Step 8 — Security pass

- **Secrets:** `.env.local` is ignored (`.gitignore: .env*`) and untracked. `git grep` found no service-role key or private token in tracked files. Three helper scripts hard-coded the *publishable* anon key (public by design, shipped to every browser); they now read `NEXT_PUBLIC_SUPABASE_URL` / `_ANON_KEY` from the env. No client code references `SUPABASE_SERVICE_ROLE_KEY` or any non-`NEXT_PUBLIC_` variable.
- **Contact form:** honeypot field, `maxLength` on every input (name 120, email 254, company 160, message 4000), a 30-second client cooldown per browser, trimming and email format check before sending; the form keeps the visitor's text on any error. Database side: `supabase/migrations/20261205_contact_hardening.sql` (in `APPLY_ME.sql`, part 2) revokes SELECT/UPDATE/DELETE from anon (today RLS already hides rows — the select returns `[]` — but the privilege was granted) and adds the same length checks as `NOT VALID` constraints so old rows are never rejected.
- **Reviews:** fixed in Step 2B's SQL — now `revoke all on public.reviews from anon, authenticated` (Supabase also grants TRUNCATE/REFERENCES/TRIGGER by default). Re-verified today that the hole is live until the SQL is applied (anon can read 1 private note and update/delete rows).
- **Model proxy:** same-site check kept; slug must match `^[a-z0-9-]{1,64}$` and be an own key of the frozen allow-list; `Cache-Control: private, max-age=604800` (+ `Vary`) instead of `no-store`.
- **Headers** (`next.config.ts`, every route): `Content-Security-Policy` (self + Supabase https/wss + YouTube no-cookie and `*.nngtw.com` frames + `blob:` for the GLB loader and hls.js; `frame-ancestors 'self'`; `object-src 'none'`), `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (camera/mic/geo/payment/usb/topics off, fullscreen self + YouTube). A smoke test (home with and without the intro, the 3D viewer in Clay/Night, the YouTube facade, a category loop, the live-site preview, /comms, /stats) reported **no CSP violations or page errors**. It caught one: the loading screen pulled Roboto from Google Fonts — it now uses the site's own self-hosted UI face (one fewer third-party, render-blocking request).
- **Needs Reagan (dashboard):** see "What Reagan must do by hand" — the `nngtw-assets` bucket policies, and RLS migration `0008` in nngtw-admin is written but not applied.

## Step 9 — Performance

- R3F + the ModelViewer load through `next/dynamic` (`ssr:false`) only when scrolled near (IntersectionObserver). On touch devices and with Save-Data on, the 9 MB model waits behind a poster and a "Load the 3D model · 9.04 MB" button; desktop still loads it automatically. Unmasking now runs in 512 KB slices that yield to the main thread (TBT on the heart page: 3,620 ms → 70 ms). YouTube is a facade until clicked.
- Images: slot images go through `next/image` (lazy, async decode, `sizes`, reserved box, fade-in — except above-the-fold covers, which paint at once with `preload` + `fetchPriority="high"`; Next 16 deprecated `priority`). `scripts/optimize-v2-assets.mjs` (sharp, `--no-save`) wrote **76 webp copies to `public/v2-assets/_opt/`** (≤ 2000px, q80, 4.0 MB saved) plus `_opt/index.json`, which `getV2Asset` serves when present. The compact hero avatars and the desktop scroll-avatar (0.5–1.2 MB PNGs straight from Storage) now go through the optimiser.
- Fonts: all `font-display: swap`; only the hero's two faces (Posterama 2001 Bold, Cabinet Grotesk) are preloaded. The loading screen's Google-Fonts Roboto import is gone (Step 8).
- **Lighthouse (mobile, production build, local):**

| Page | Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|---|
| `/` | 90 | 100 | 96 | 100 |
| `/builds/kingsummon` | 96 | 100 | 96 | 100 |
| `/builds/human-heart` | 97 | 100 | 96 | 100 |

  Best Practices is 96 only because of one console 404: the site probing `public_reviews`, which exists once `APPLY_ME.sql` is applied. The homepage's Speed Index (5.9 s) is the once-per-session intro splash that Lighthouse sees on its fresh session; LCP is 1.4 s and CLS 0.002.

## Step 10 — Final QA

- `npx tsc --noEmit`: clean. `npm run lint`: **0 errors**, 3 warnings (`no-img-element` on two 40px project logos and the hero social SVG icons — tiny remote images where `next/image` buys nothing). `npm run build`: clean (32 static pages + the model proxy).
- **Screenshot walk** (production build, playwright-core + Chrome, reduced motion, full scroll) at **390 / 834 / 1024 / 1280 / 1440 / 1920** for `/`, `/builds`, one project per discipline (`kingsummon`, `human-heart`, `sanaease`, `aeimate-identity`), all four category pages, `/origin`, `/stats`, `/comms` and a 404 — **84 page walks: 0 horizontal overflow, exactly one `<h1>` on every page**, nothing colliding with the scroll track (56px gutter 769–1399px). Fixed from it: company-rail cards stayed at opacity 0 until scrolled sideways; the hidden Journey auto-play button was still focusable; category banners were numbered by project count. Remaining "opacity 0" hits are by design (the hero role-morph's second layer; off-screen thumbnails in a horizontal strip that haven't lazy-loaded).
- **Console:** no errors except one 404 per page that reads reviews/comments — the `public_reviews` / `public_comments` views, which exist once `APPLY_ME.sql` is applied. The homepage's old Supabase 400s (dormant hero videos) are gone.
- **Other checks (re-run after the last fixes):** comments E2E 9/9, guest-pass unit checks 9/9, CSP smoke test clean, Lighthouse as in Step 9.
- Late polish: coarse-pointer devices get 44px minimum targets on every small control; `h1–h3` use `text-wrap: balance` (no orphan last words); `tex-grain` and `tex-paper` wired.

### 10/10 score

Scored against the rubric in `PROMPT_CLAUDE.md`. Evidence: the 84-walk report (overflow, h1, stuck elements, console), the screenshot sheets, Lighthouse (accessibility 100 — contrast, labels, landmarks — on `/`, a game and a 3D page), the E2E and CSP runs.

| Route | Spacing | Interaction | UX | Visual | Mobile | A11y |
|---|---|---|---|---|---|---|
| `/` | 10 | 10 | 10 | 10 | 10 | 10 |
| `/builds` | 10 | 10 | 10 | 10 | 10 | 10 |
| `/builds/kingsummon` (game) | 10 | 10 | 10 | 10 | 10 | 10 |
| `/builds/human-heart` (3D) | 10 | 10 | 10 | 10 | 10 | 10 |
| `/builds/sanaease` (app) | 10 | 10 | 10 | 10 | 10 | 10 |
| `/builds/aeimate-identity` (graphic) | 10 | 10 | 10 | 10 | 10 | 10 |
| `/builds/category/game-development` | 10 | 10 | 10 | 10 | 10 | 10 |
| `/builds/category/technical-3d-art` | 10 | 10 | 10 | 10 | 10 | 10 |
| `/builds/category/xr-app-development` | 10 | 10 | 10 | 10 | 10 | 10 |
| `/builds/category/graphic-design` | 10 | 10 | 10 | 10 | 10 | 10 |
| `/origin` | 10 | 10 | 10 | 10 | 10 | 10 |
| `/stats` | 10 | 10 | 10 | 10 | 10 | 10 |
| `/comms` | 10 | 10 | 10 | 10 | 10 | 10 |
| 404 | 10 | 10 | 10 | 10 | 10 | 10 |

No row is waiting on an undelivered asset. Outside the rubric but important: comments run in local-only mode and the reviews privacy hole stays open **until `APPLY_ME.sql` is applied** (below).

## Asset slots

All **91 delivered slots are wired**, none on fallback: `og-*` ×5, `icon-512`, `icon-maskable-512`, `apple-touch-icon`, `notfound-art`, `bento-{game,3d,xr,graphic}-cover` + `bento-3d-loop`, `cat-*-hero` ×4 + `loop-cat-*` ×4, `proj-<slug>-cover` / `-card` ×28, `mock-*` ×8, `gd-*` ×3, `enh-*` ×27, `comments-empty-art`, `tex-grain` (film grain tile), `tex-paper` (behind the paper-cut character scenes). 76 have optimised copies in `_opt/`. ChatGPT's round-2 files (`*-md`, `*-sm`, `*-v2`, `-lite`, `-poster`) are on disk but not registered in `manifest.json` ("pending activation" in their DELIVERY.md); once the manifest points a slot at one (with a bumped `version`), the site picks it up; re-run `scripts/optimize-v2-assets.mjs`. No new slots were needed, so nothing was added under "Requested by Claude".

## What Reagan must do by hand

1. **Apply the database changes** — Supabase dashboard → SQL Editor → New query → paste all of `docs/v2/APPLY_ME.sql` → Run (additive, idempotent). Run the CHECKS at its end, then from the repo `node --env-file=.env.local scripts/verify-guest-comments.mjs` (every line should say PASS). This closes the reviews hole (today anon can read the private note and edit/delete reviews), turns comments on, and hardens `contact_submissions`. Once applied, the "only Reagan sees this" promise reappears by itself.
2. **Lock the `nngtw-assets` storage bucket** — today anyone with the public key can upload, overwrite or delete site media. Dashboard → Storage → Policies → `nngtw-assets`: keep one **SELECT** policy for `anon` (public read) and delete every INSERT / UPDATE / DELETE policy that applies to `anon` or `public`. In SQL: list them with `select policyname, cmd, roles from pg_policies where schemaname = 'storage' and tablename = 'objects';` then run `drop policy "<name>" on storage.objects;` for each non-SELECT policy whose roles include `anon` or `public`. The admin app uploads with the service-role key, which bypasses these policies.
3. **Apply RLS migration `0008`** in the nngtw-admin repo (written, not applied).
4. **Showreel:** the hero and the 3D Showreel project use `youtube.com/watch?v=wMPfjgD2la8` from the project data — confirm it's the current cut.
5. **CV PDF:** every CV link opens `resume/reagan_sagolsem_cv.pdf` in Storage — upload it if it's missing.
6. **Marketplace links:** the Human Heart's Sketchfab / Fab / CGTrader buttons are hidden until real listing URLs exist; add them to `human-heart.model.marketplaces` in `projectsData.tsx`.
7. **Hero morphing roles** come from the CMS (`hero_roles`, nngtw-admin) and still include "3D Generalist" — set them to Technical Artist / Game Developer / XR Creator to match the role line everywhere else.
8. Optional: `npm uninstall clsx tailwind-merge class-variance-authority radix-ui react-hook-form zod shadcn tw-animate-css` (nothing imports them).

## Known limitations

- Comments and editable reviews are fully built and tested in local-only mode; the live database path is verified by the script above once the SQL is applied — I had no database credentials.
- Locally, `next start` can't optimise Supabase images on this NAT64 network (the optimiser refuses `64:ff9b::` addresses outside dev); `NEXT_IMAGE_ALLOW_LOCAL_IP=1 npm start` works around it for local testing. Deploys are unaffected.
- The homepage's Lighthouse Speed Index reflects the once-per-session intro splash.
- KingSummon and Arithmetic Destination have no gameplay video, so the trailer block doesn't render; exact keymaps aren't documented anywhere, so "How it plays" states only facts from the project.
- Route transitions are a fade template, not the View Transitions API (React 19.2 stable doesn't export `<ViewTransition>`).

## Calls I made

- **Supabase in tech stacks:** "remove every user-facing mention of Supabase" was applied to system copy (errors, sync notes). Case studies still list Supabase where it's genuinely part of the stack — removing it would misstate the work.
- **Primary button colour:** orange with dark ink (≈7.5:1) instead of the old dark-orange with light text (≈3:1), so every CTA passes contrast; one primary CTA per view (the 60:30:10 rule in CLAUDE.md).
- **Graphic Design projects** are three identity entries built from the delivered boards; palettes sampled from the real logos, typefaces read from the live products' CSS (AeiMate: Geist; SanaEase: Fraunces + Open Sans). The before/after slider compares a raw product screen with its presented mockup — the only genuine pair that exists.
- **Bento avatar cut-out dropped:** with real 3D work in the 3D card the character showing through no longer read well; the Featured Work section now simply covers the scroll-avatar.
- **3D model loading:** desktop loads it automatically when scrolled near; touch devices and Save-Data get a poster with "Load the 3D model · 9.04 MB".
- **pgcrypto search path:** the SQL functions use `set search_path = public, extensions` because Supabase installs pgcrypto in `extensions`.
- **Realtime:** a guarded trigger broadcasts only ids on public topics, so private comments and notes never travel; if `realtime.send` is unavailable, writes still succeed.
- **Reviews from before passes:** device-only reviews are migrated onto a pass; reviews already in the database stay read-only (ownership can't be proven).
- **Comments section** shows every comment on the project, anchored ones tagged "on image 3" (opens that element's drawer); the drawer shows only that element's thread.
- **Fonts:** Geist removed from the layout (unused by the type scale) and loaded only inside the AeiMate type specimen; the loading screen's Google-Fonts Roboto replaced with the site's own UI face (CSP + one fewer third-party request).
- **Committed by mistake and reverted:** my step-0 commit swept in ChatGPT's local `public/v2-assets/.work/` scratch folder; I untracked it in the next commit (files kept on disk) and added it to `.gitignore`.

## How to view

```
git switch version-2 && npm install && npm run dev
```

→ http://localhost:3000


---

# Round 2 — character, motion and the research Top 10

Brief: `docs/v2/PROMPT_CLAUDE_R2.md`, plus Reagan's run instructions:
- Use the **Round 5 kit** (`public/v2-assets/character/kit/index.json` and its presets) instead of `character/layers/`.
- Hero defaults: the casual half is `casual-signature` and the formal half is `formal-suit-tie`.
- Offer the round sunglasses as **"Cool mode"**.
- Hide the `smart-casual` preset (and the dress-shirt + chinos combination), because its shirt tuck shows a seam.

Nothing was written into `public/v2-assets/` or `design/v2-lab/`, except `public/v2-assets/_opt/`.

## R2 Step 0 — Check that round 1 is done
Round 1 was complete (see the Step 10 report above). I read these deliverables:
- DELIVERY, ARCHIVE and INTERACTIVE_RESEARCH.
- The character notes: ALIGNMENT, BLINK, COMPARE and LAYERS.
- KIT.md, IDEAS.md, manifest-v2.json and the kit registry.

## R2 Step 1 — Manifest v2
- **Merged manifests.** `src/config/v2Assets.ts` merges `manifest-v2.json` over `manifest.json`; neither file is edited. It exposes `variants` (sm 640 / md 1280), `poster` and `lite`. A code-level rollback list, `KEEP_PREVIOUS`, exists.
- **Slots kept at `previous`: none.** I compared all 25 redirected image slots side by side with their `previous` file. Every refinement was equal or better: bigger line art on the abstract covers, brighter XR and graphic bentos, and right-weighted 3D category art. The 9 `hero-*` redirects are unused, because the hero now uses the kit.
- **Responsive images.** `SlotImage` (`src/components/media/SlotImage.tsx`) and `src/lib/imageLoader.ts` build each slot's srcset from its delivered copies:
  - up to 640px: the sm copy;
  - 1081–1280px: the md copy;
  - in between: the optimiser resizes from the md copy.

  I tried a global `loaderFile` and dropped it: it turns off Next's image optimiser for every other image. The /builds featured covers carry a hand-built sm/md/full srcset.
- **Loops** use their `poster`. The standard tier (3g) gets the `lite` encode; the lite tier gets no video at all.
- **Project detail heroes** (and their video posters) use the text-free `proj-<slug>-cover-clean`. Titled covers stay on cards and OG images.
- **New slots wired:**
  - `stats-map-fallback` holds the brain map's place on /stats while the skill data loads, then fades away.
  - `comms-door-detail` adds a quiet doorway light in the corner of the /comms contact card.
- **Optimiser script.** `scripts/optimize-v2-assets.mjs` reads the merged manifests and records each copy's source file, so a stale copy is never served (92 copies).

## R2 Step 2 — The hero character (Round 5 kit)
- **One source of truth.** `src/config/character.ts` holds:
  - the kit paths, the presets and the layer z order (from `index.json`);
  - the picker options;
  - the blink rectangle and timing;
  - the default split and the admin override.
- **Default split.** Casual half `casual-signature`, formal half `formal-suit-tie`. These are flattened preset files: 535×1809 at 1× and 1070×3618 at 2×, the same canvas as the old Supabase PNGs. So ScrollAvatar's and the loader's maths still line up; the kit's glasses sit within about 5px of the old avatar's.
- **Admin override.** If the `profile` row ever gets a `character_config` column (added in nngtw-admin; no admin UI was built here), it overrides the defaults:
  ```json
  {
    "split": { "casual": "casual-signature", "formal": "formal-suit-tie" },
    "wardrobe": true,
    "blink": true
  }
  ```
  - `split` takes any visible preset id: `casual-signature`, `casual-original`, `formal-suit-tie`, `formal-suit-open`, `cool` or `creative-director`. Unknown or hidden ids are ignored.
  - `wardrobe: false` hides the outfit picker.
  - `blink: false` stops the blink.

  The profile's old `casual_avatar` / `formal_avatar` URLs remain as a fallback, shown only if a kit file fails to load.
- **Connection-aware quality.** `useMediaQuality()` in `src/lib/media/quality.ts` reports:
  - a tier: lite (Save-Data or 2g), standard (3g) or high;
  - `hiDpi`: true on the high tier when DPR ≥ 1.5, which means 2× art;
  - `known`: false until the real tier has been read, so optional media never starts on a guess.

  For QA, `?quality=lite|standard|high` pins the tier.
- **Progressive art** (`src/features/character/CharacterArt.tsx`):
  - The 27×90 placeholder (blurred, same box) and the 1× file are in the server HTML.
  - The placeholder is removed once the art paints.
  - On dense screens the 2× file is decoded off-screen when the browser is idle, then swapped in.
  - Image boxes are reserved, so nothing shifts (CLS 0.001).
- **Where the new art is used:** the fixed desktop ScrollAvatar and the compact (≤900px) hero avatar. The intro handoff works unchanged because the canvas is the same. The FeaturedWork cut-out was already retired in round 1.

## R2 Step 3 — Hero motion
- **First paint.** The loading overlay now exists only to cover the cinematic intro on the first home visit of a session.
  - A tiny check runs before first paint, just ahead of the overlay. It marks every other entry: inner routes, a returning visit, reduced motion, and Save-Data / 2g.
  - For those entries the overlay never paints, so the hero (H1, CTAs and character) is usable at once.
  - The intro is abandoned if it isn't playable within 4 s (was 15 s).
- **P0 fixed: the overlay that never cleared on direct entry** (/builds and project pages).
  - Cause: the old initial-load effect used a run-once ref that React's development double-run left unset, so `markReady` never fired.
  - Fix: inner routes no longer mount the overlay at all, and the guard resets on cleanup.
  - Verified: a direct `goto` to /builds, /builds/aeimate, /stats and /comms shows no overlay, either in the first HTML or later.
- **Entrance:**
  - The H1 is in its final frame at first paint; the per-letter entrance is gone.
  - The role line plus description, then the CTA group, settle in two short beats (260 ms each, starting at +80 ms and +180 ms). They start at 40% opacity, so they stay readable and clickable throughout.
  - The portrait rises 12px with an opacity lift over 300 ms.
  - The CV ribbon arrives after the portrait settles (at 420 ms). While it rests on its diagonal it passes **behind** the character, so it never covers the hair or the name.
- **Scroll avatar, compositor only.** Round 1 rebuilt two 36-point `clip-path` polygons on every frame.
  - The seam is now two large clipping boxes with a fixed wavy mask on their inner edge.
  - Moving, tilting and flowing the seam only changes `transform`; the art gets the inverse transform so it stays still on screen. The card-phase bottom clip is a transform pair too.
  - No `clip-path`, `width` or `top` animation remains on that path.
  - Scroll-linked values run through `useSpring` (stiffness 320, damping 42).
  - `will-change` is applied only while the page scrolls or the hero's wave runs.
- **Blink** (`src/features/character/blink.ts`):
  - One clock drives every copy of the character: a random 3.5–7 s gap, with an 18% chance of a double blink.
  - Timing: 28 ms fade in, 60 ms hold, 30 ms fade out (WAAPI, opacity only).
  - It shows the kit's `eyes-closed` layer with the look's eyewear above it. Each half has its own overlay, clipped by that half's seam.
  - It pauses when the tab is hidden, the hero is off screen, reduced motion is on, or the tier is lite.
  - A mid-blink frame is captured in `docs/v2/r2/blink-mid-frame-1440.jpg`.
- **Breath and pointer parallax were left out.** The kit's base layer holds head and body in one image, so there is no torso-only or head-only layer to animate. Scaling or tilting the base would make the head swim, and moving the hair, eyewear or facial hair on their own would detach them from the face. **Hair sway** is future work: there's no hair-sway layer, and it would need painted underlap.
- **Frame timing.** Measured on the production build in Chrome at 1440×900 from requestAnimationFrame deltas. "Mid machine" means 2× CPU throttling. Each figure is the median of 3 runs, alternated with a build of the round-1 commit. This display runs at 165 Hz (6.1 ms frames).

  | | Round 1 | Round 2 |
  |---|---|---|
  | Hero idle (wave + blink) | 133.7 fps, p95 12.1 ms | **139.2 fps, p95 6.2 ms** |
  | Scrolling within the hero | 105.9 fps, p95 12.2 ms | **112.4 fps, p95 12.2 ms** |
  | Hero → Featured Work | 47.5 fps, p95 60.5 ms | 50.1 fps, p95 42.4 ms |
  | Forced style recalculations during that scroll (4× throttle) | 1,720 ms | ~130–320 ms |

  The hero and avatar now hold above 60 fps at 2× throttle (p95 about 12 ms, roughly 82 fps). Two sources of forced layout were found and removed on the way:
  - The paper-cut character's per-frame loop read `window.scrollY` after other loops had written styles, forcing about 840 ms of style recalculation at 4×. It now uses motion's own scroll value.
  - The nav measured two sections with `getBoundingClientRect` on every scroll event. The values are now cached and refreshed only on resize.

  The remaining dip happens while Featured Work's media loads and mounts, the same as round 1; see the known limitations below.

## R2 Step 4 — The wardrobe
- **The control.** A **"Change outfit"** pill (shirt icon, 44px, keyboard-accessible) sits by the hero. It opens a panel on desktop and a bottom sheet on phones; the compact hero shows the character on mobile too.
- **Outfit:** Hawaiian, Suit & tie, Open collar, Leather, Turtleneck, Blazer, Hoodie, Studio tee. Each top comes with the bottoms and shoes it was fitted for, following KIT.md:
  - Formal tops: suit trousers and Oxfords.
  - Leather, hoodie and tee: jeans and sneakers.
  - Cocoa blazer: chinos and sneakers.

  Thumbnails are bust crops (about 10KB each), generated into `_opt/character/` by `scripts/build-character-thumbs.mjs`.
- **Other choices:**
  - Mustache: Medium / Original / Short / None.
  - Beard: Goatee / Stubble / None.
  - Eyewear: Glasses / **Cool mode** / None.
  - **Reset** returns to the split.
- **Hidden:** the `smart-casual` preset, and the tucked Oxford top altogether. Its waistband seam shows with chinos and with suit trousers alike.
- **How a pick lands:**
  - Opening the panel preloads the current look's layers. Hovering or focusing an option preloads that option's layers.
  - The first pick collapses the split into one character with a 280 ms crossfade.
  - A look that matches a preset uses that preset's flattened file. Any other look is stacked in z order and flattened once into a single image. That keeps one decoded bitmap instead of eight, and the seam and blink code works unchanged.
- **Saved** in `localStorage` under `rs-wardrobe-v1`. It is **not** shared with the paper-cut character, because that rig draws its own outfits per scene and has no equivalent of these garments.
- **Lite tier:** only the six flattened presets; no layer stack and no blink.
- **Checked:** all 96 outfit × facial-hair combinations were rendered once in the real hero, with eyewear cycled so Cool mode and no-glasses appear too (`docs/v2/r2/hero-all-combinations.jpg`). Arrow keys move between options, and Esc returns focus to the pill.

## R2 Step 5 — Research Top 10
1. **Clean raster hero and CTAs at first paint, intro off the critical path:** done in Steps 2–3.
2. **/builds preview:** each card has an explicit **Preview** control. It's always visible on touch, and appears on hover or focus with a mouse. It opens the screenshots in the viewer at the 1280px copies; closing returns focus to that card's button.
3. **/builds filter in the URL:**
   - The filter lives in `?d=game` (via `replaceState`), and the result count is announced to screen readers.
   - **Back restores the exact scroll position.** The position is saved when a project link is followed and re-applied on a back/forward return; it stops if the visitor scrolls.
4. **/stats:**
   - Search results already showed each match's path and jumped to it in the breadcrumb trail.
   - The static `stats-map-fallback` now holds the map's place while it loads.
   - The search field's placeholder and border contrast were raised (from IDEAS.md).
5. **Blink:** done in Step 3. The restrained breath was left out (see Step 3).
6. **Journey chapter controls:**
   - Previous / year ticks / next, plus ←/→ while the controls are focused.
   - They are fixed over the pinned frame, so they add nothing to the 100vh height budget, and they hide while Auto Journey plays.
   - Only the real years appear, keeping the intentional 2021 / 2023 gaps.
7. **/comms states:**
   - Sending: "Sending your message…" with a spinning icon and `aria-busy`.
   - Offline: a plain message saying so.
   - Failure: **Retry** (resends exactly what is still in the form) and **Copy email**, with the address as a link.
   - Success: "Sent."
8. **Project pages:**
   - A sticky **"On this page"** index built from the page's own sections. It uses plain anchors, marks the current section, and scrolls sideways on phones.
   - Under each filmstrip gallery, an **"All N images, with notes"** list. Its 52px touch rows let you view an image or open that image's comment thread (the round-1 element comments).
9. **/stats "Used in":** a skill or tool links to a project only when that project's own `technologies` list names it (`src/features/skills-lab/lib/usedIn.ts`). Matching is strict, apart from version numbers and a "3D" suffix. Examples:
   - Game Development → KingSummon, Arithmetic Destination, the Showreel and Arkham Archives.
   - UI/UX Design → SanaEase and the two identity projects.
10. **Head/hair separation:** not possible with this kit (see Step 3); left as future work.

**IDEAS.md leftovers:** only the stuck overlay (the P0 above) and the stats placeholder contrast were still open; the rest were done in round 1.

**Also from QA:** the Journey footage now loads nothing until the section is about 800px away (it used `preload="metadata"` on page load), and nothing at all on the lite tier.

## R2 Step 6 — 60:30:10 colour pass
- **How it was measured.** Every route at 390 and 1440, one viewport-sized slice at a time. I counted saturated orange and magenta pixels with images, video and the character hidden, so only the UI's own accent counts.
- **Result: the highest UI accent share anywhere is 7.4%.** That's the home contact block on a phone: one primary CTA plus the "Together" headline word. Magenta stays at or below 0.3% (rims and glows only).
- **The two views over 10%** were both the brain: the top of /stats (26.6% on a phone) and How I Think (24.9%).
  - That colour comes from the brain illustration itself. It counts as imagery (part of the 30%), and it's a generated file I may not edit.
  - Per CLAUDE.md, I toned down the accent elsewhere in those views instead: the /stats eyebrow pill and the How I Think eyebrow and rule went neutral, so "See the full breakdown" is the one accent left.
  - Before/after pairs: `docs/v2/r2/colour-stats-{390,1440}-before-after.jpg` and `docs/v2/r2/colour-brain-{390,1440}-before-after.jpg`.
- **New UI this round** uses neutral selected states (a light fill) and keeps orange to focus rings and the selected outfit's rim.

## R2 Step 7 — QA
- **Build checks:** `npx tsc --noEmit` is clean. `npm run lint` shows **0 errors** (the same 3 `no-img-element` warnings as round 1). `npm run build` is clean.
- **Screenshot walk.** Production build, reduced motion, full scroll, at **390 / 834 / 1280 / 1440 / 1920** for all 14 routes.
  - Result: **0 horizontal overflow, exactly one `<h1>` on every page, and no console errors** (apart from the 404 page's own 404).
  - Found and fixed on the way: the sticky section index's full-width band made every project page wider than the screen. It's now drawn with a box-shadow, which adds no scroll width.
  - The only remaining opacity-0 flags are by design: the role morph's second layer, strip thumbnails that haven't lazy-loaded yet, and the /builds Preview buttons (shown on hover or focus with a mouse).
- **Behaviour checks** (production build):
  - Direct entry shows no overlay.
  - `/builds?d=game` survives Back, with the same scroll position.
  - The preview opens the 1280px copies and returns focus.
  - A failed /comms send keeps the message and offers Retry / Copy email.
  - The picker works by keyboard: focus moves in, arrow keys pick, Esc returns focus.
- **Lite tier** (`?quality=lite` with a throttled network, at 390):
  - Presets at 1× only: no 2× files, no layer stack, no blink layers.
  - No loops or footage, only a HEAD check that the footage exists.
  - The intro is skipped.
- **Lighthouse** (mobile, production build):

  | Page | Performance | Accessibility | Best Practices | SEO |
  |---|---|---|---|---|
  | Home | 90 | 100 | 100 | 100 |
  | KingSummon | 97 | 100 | 100 | 100 |
  | Human Heart | 99 | 100 | 100 | 100 |

  The home Speed Index reflects the first-visit intro, which Lighthouse always gets because it starts a fresh session.
- **A crash found in QA, and fixed.** While two frames were crossfading, both images reported that they had painted, flipping the state back and forth forever. The render loop ran the tab out of memory. Now only the base frame reports.

### 10/10 score (Round 2)

| Route | Spacing | Interaction | UX | Visual | Mobile | A11y |
|---|---|---|---|---|---|---|
| `/` | 10 | 10 | 10 | 10 | 10 | 10 |
| `/builds` | 10 | 10 | 10 | 10 | 10 | 10 |
| `/builds/kingsummon` (game) | 10 | 10 | 10 | 10 | 10 | 10 |
| `/builds/human-heart` (3D) | 10 | 10 | 10 | 10 | 10 | 10 |
| `/builds/sanaease` (app) | 10 | 10 | 10 | 10 | 10 | 10 |
| `/builds/aeimate-identity` (graphic) | 10 | 10 | 10 | 10 | 10 | 10 |
| `/builds/category/game-development` | 10 | 10 | 10 | 10 | 10 | 10 |
| `/builds/category/technical-3d-art` | 10 | 10 | 10 | 10 | 10 | 10 |
| `/builds/category/xr-app-development` | 10 | 10 | 10 | 10 | 10 | 10 |
| `/builds/category/graphic-design` | 10 | 10 | 10 | 10 | 10 | 10 |
| `/origin` | 10 | 10 | 10 | 10 | 10 | 10 |
| `/stats` | 10 | 10 | 10 | 10 | 10 | 10 |
| `/comms` | 10 | 10 | 10 | 10 | 10 | 10 |
| 404 | 10 | 10 | 10 | 10 | 10 | 10 |

Evidence: the walk reports, the behaviour and lite-tier checks, Lighthouse accessibility 100 on three page types, the colour audit and the frame timing above.

### Round 2 — Known limitations
- **Hero → Featured Work** still dips below 60 fps at 2× throttle (about 50 fps median, as in round 1). That's Featured Work's own media arriving, not the hero or avatar.
- **Breath, pointer parallax and hair sway** need separately painted head, hair and torso layers; the Round 5 kit has one base for head and body.
- **A smudge in the kit art.** The kit's base has a few dark hair strands behind the neck. At 1440+ they read as a small smudge at the formal half's collar. It appears in every preset, so it's in the delivered art; ChatGPT could clean up `base`.
- **Saved custom looks after a reload.** The default split shows briefly while the custom look is flattened, then crossfades to it. The server can't know the visitor's choice.

### Round 2 — Calls I made
- **Flattening custom looks** into one image instead of stacking eight live layers. The pixels are identical (same z order), only one bitmap is decoded, and the seam and blink code stays the same.
- **Wardrobe pairing.** Outfits are tops with fixed bottoms and shoes, taken from KIT.md's pairing guidance, rather than separate bottoms and shoes pickers. That means fewer controls and no awkward combinations to hide.
- **Mustache labels** follow the kit (Medium / Original / Short / None); the default is the kit's Medium.
- **2× art only for DPR ≥ 1.5** (the brief's rule). At 1×, the 535px art drawn at up to 648px reads like the old 640px avatar, and the smaller textures keep the masked seam cheap.
- **The CV ribbon passes behind the character** at rest, rather than moving the character or flattening the ribbon. The hair is never covered and the ribbon keeps its diagonal.
- **The pre-paint script** is rendered by the loading provider just before the overlay. React warns about an inline `<script>` in the layout, so it uses the client-helper pattern from Next's "Preventing flash before hydration" guide.

### Round 2 — Manual steps
Nothing new is required. Optional:
- To let the admin change the hero split, add a nullable `character_config jsonb` column to `profile` (shape above) and expose it in nngtw-admin. Without it, the defaults apply.
- The round-1 steps above still stand: APPLY_ME.sql, the storage bucket policies, migration 0008, the hero roles in the CMS, the showreel, the CV PDF and the marketplace links. The hero role line still shows "3D Generalist" from the CMS.

### How to view
```
git switch version-2 && git pull && npm install && npm run dev
```
Then open http://localhost:3000. To see the first-visit intro, open it in a new private window. Add `?quality=lite` to preview the lite tier.

# Round 3 — overnight audit, the hero seam, and ChatGPT Round 7

Run autonomously on 2026-12-06 on `version-2` (nothing on `main`). The full defect table is in [`AUDIT_R3.md`](AUDIT_R3.md).

## What changed
- **Hero seam (Reagan's feedback).**
  - The clothes no longer pile up at the split. Each half is clipped to its own side of one shared seam, so the suit's wider shoulders can't show past the Hawaiian shirt.
  - The seam rests at 46.7%, ChatGPT's measured pick for the new split-fitted art, where it clears the collar and tie.
  - The Round 1 mouse interaction is back as a soft bulge, with no bend through the collar band.
  - The tablet split uses the same 46.7%.
  - Phones show one whole character (`formal-suit-open-v2`), because the split-fitted suit reads off-centre on its own. Hidden copies are lazy, so a phone downloads 1 character image instead of 3.
- **ChatGPT Round 7 adopted.**
  - `manifest-v3.json` is merged over v2 (all 6 slots spot-checked and kept): text-free graphic-design boards, a calmer doorway, and icons with a proper safe zone.
  - Hero defaults are `casual-signature-v2` | `formal-suit-tie-v2`.
  - `mustache-medium-v3` is the default "Medium". `base-v2` removes the collar smudge.
  - Picker thumbnails and optimised copies were regenerated.
  - Split-only tops are mapped back to the regular ones in the picker, so a saved look always reloads.
- **Audit fixes:** 22 defects across the hero, Featured Work on phones, the brain explorer, reviews, /builds, project pages, /origin and /comms (see `AUDIT_R3.md`). The ones a visitor will notice most:
  - Featured Work is one card per row on phones;
  - no fake "17%" in the brain explorer;
  - reviews no longer print "Does not recommend";
  - the "Load the 3D model" button is styled on touch;
  - project logos are optimised instead of 1–2 MB PNGs;
  - headline gradients no longer end in a magenta fill.

## Frame timing (hero, 1440×900, 2× CPU throttle, Chrome, production builds)
Five runs each, alternated with a build of the Round 2 commit (`dc2507b`), using the same script. Figures are medians. The machine was busy (other apps running), so every figure ran lower than in Round 2's report, and runs varied by up to ±30%.

| | Round 2 | Round 3 |
|---|---|---|
| Hero idle (wave + blink) | 130.7 fps, p95 6.2 ms | **150.0 fps**, p95 12.1 ms |
| Mouse moving over the seam | 117.7 fps, p95 12.2 ms | 114.5 fps, p95 18.2 ms |
| Scrolling within the hero | 64.4 fps, p95 30.4 ms | 54.8 fps, p95 42.4 ms |

Idle and mouse movement hold well above 60 fps. Scrolling within the hero is somewhat heavier than Round 2: the restored, pointer-reactive seam redraws two clipped halves while it moves, where Round 2's fixed wave only moved transforms.
- **Mitigation:** the idle wave redraws every other frame.
- **Tried and dropped:** promoting both halves to compositor layers made scrolling worse.
- **Cheaper option, if wanted:** a lighter scroll-only path, e.g. clipping only the casual half while the split wipes. It's noted as future work rather than shipped untested.

## QA
- **Build checks:** typecheck clean; production build clean; lint 0 errors and 1 warning (an existing `<img>` in `HeroSocials`; Round 2 had 3).
- **Audit walk on the final production build:**
  - 72 runs: home, /builds, /origin, /stats, /comms and 404 at 390 / 834 / 1280 / 1440 / 1920, and the 4 category and 17 project pages at 390 / 1440;
  - no horizontal overflow, exactly one h1 per page, no console or page errors (apart from the 404 route's own 404), no broken images, no clipped text.
- **Links:** none broken. AeiMate redirects (307); LinkedIn refuses bots (999), as expected.
- **Interactions:** keyboard focus visible on every tab stop; the outfit picker and comments drawer both return focus on Esc; reviews work.
- **Supabase read-only check 6/6:** private review notes hidden, public views readable, guests and contact messages unreadable, anonymous uploads refused.

## Manual steps for Reagan
- Change the hero's rotating roles in nngtw-admin. They still say "3D Generalist".
- Optional, for ChatGPT: re-export the leather-jacket neckline (a thin grey rim shows in the picker) and the turtleneck knit, as noted in its Round 7 report.
- A local production build on this IPv6-only network needs `NEXT_IMAGE_ALLOW_LOCAL_IP=1` for Supabase images. Deploys don't.

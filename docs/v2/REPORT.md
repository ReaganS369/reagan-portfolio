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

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


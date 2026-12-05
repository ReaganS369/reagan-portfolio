# Brief: character v5 (the v3 low-poly look on the v4 rig), switchable with v4

Reagan prefers the **v3 look** (the flat low-poly style first made with
ChatGPT) to v4's more detailed, traced style. Make a **v5** that looks like v3
but keeps the v4 improvements he likes, and let the site switch between v4 and
v5. **Do not delete or overwrite anything from v4.** It stays as the fallback.

## Read first

- `AGENTS.md`: this Next.js version has breaking changes. Read the relevant
  guide in `node_modules/next/dist/docs/` before writing Next.js code.
- The v3 look to bring back: `formal/character-v3-body-rig.svg`,
  `formal/character-v3.svg`, `casual/character-v3-body-rig.svg`,
  `casual/character-v3.svg`.
- v4, the rig to keep: `tools/build-v4.mjs` and its modules (`head.mjs`,
  `outfits.mjs`, `poses.mjs`, `lib.mjs`, `traced.mjs`),
  `formal/character-v4-rig.svg`, `formal/character-v4-poses.json`,
  `casual/character-v4-rig.svg`, and the notes in `FABLE-BRIEF.md`.
- The site side: `src/features/paper-character/` (the generated
  `data/rig.generated.ts` and `data/rig-casual.generated.ts`, `lib/rig.ts`,
  `components/PaperCharacter.tsx`), `src/components/home/HomeCharacter.tsx`,
  and the `/stats` page, which uses the same character.

## What v5 looks like

**From v3 (keep this look):**
- The low-poly style: fewer, bigger flat facets, clean simple shapes, and a
  calm face that is not carved into many planes.
- v3's face shape, eyes, brows, nose, mustache, goatee and hair silhouette, as
  close to v3 as possible. v4 departed from these on purpose; v5 goes back.
- The simpler coat with fewer sheen strips.

**From v4 (keep these):**
- The silver wire glasses, lens tint and glint. He likes the new glasses
  better.
- True neutral blacks, never v3's plum or maroon. Keep every colour as a CSS
  variable on the root, as in v4.
- The slim proportions and the measured limb widths.
- The lighter edge on the sleeves (`--coat-edge`).
- The casual outfit's arm gaps.
- All five expressions, at least as readable at 150 px as v4's, including the
  `teeth` part. Redraw them in v3's face style.

Minor adjustments are welcome where something looks off, but v5 should be
recognisably the v3 character.

## Rig rules (so nothing on the site breaks)

- Same viewBox `0 0 920 1840`, the same ids, `joint-*` groups,
  `data-pivot-x/y` and morph part names, with the same point structure inside
  each morph part.
- The same `character-v4-poses.json` must work for v5 unchanged. If a pose
  truly needs a different value, add a v5 override rather than editing v4's
  data.
- Formal and casual v5 share the identical rig, as in v4.
- Build v5 from a generator in `tools/` (e.g. `build-v5.mjs`, or a style
  option on the v4 build) and run the same validation. Do not hand-edit the
  generated output, and do not change what the v4 build produces.

## Output

1. `formal/character-v5-rig.svg` and `casual/character-v5-rig.svg`.
2. `formal/character-v5-expression-sheet.svg` and
   `formal/character-v5-pose-sheet.svg`.
3. Generated site data for v5 next to v4's (e.g.
   `data/rig-v5.generated.ts` and `data/rig-casual-v5.generated.ts`). Keep
   the v4 files.
4. **A one-line switch** in `src/features/paper-character/` (e.g.
   `CHARACTER_VERSION = 'v5' | 'v4'`) that both the homepage and `/stats`
   read. The default is `'v5'`, and changing it back to `'v4'` restores the
   current character exactly.

## Also: remove the brain from his head

The small brain drawn inside his head (the `brain-slot` / `brain-window`
fill in `PaperCharacter.tsx`) floats, is too small and does not match. Remove
it on the homepage and on `/stats`. Keep the big brain explorer on the left
and everything else in the How I Think section. Keep the hover look-at and
the "aha" reaction. The rig may keep the empty `brain-slot` group so the ids
stay stable; just draw nothing into it.

## Finish what the animation session left unchecked

That session hit its usage limit. While you have the site open, also check:
- reduced motion across the whole homepage sequence;
- the small still figure in Contact on a phone (390×844) and a portrait
  tablet;
- that `/stats` still works with the shared character.

One bug was found in review at 1920×1080: when the footer comes in, he is
still in the leaning pose with his head scrolled off the top, and the wave is
not visible. Make the wave happen while his upper body is still on screen.

## Check it by looking

Render v5 next to v3, v4 and the reference PNG, then fix and render again.
Scripted Chrome works on this machine: put `playwright-core` in a temp folder
(not the repo) and launch
`C:/Program Files/Google/Chrome/Application/chrome.exe`.

On the site, with the dev server on port 3000 (`.claude/launch.json`,
`portfolio-dev`), check at 1920×1080 and 1280×800:
- the hand-off at How I Think;
- the review popup at ratings 1 to 5;
- the contact lean and outfit wipe;
- the footer wave;
- `/stats`.

Then flip the switch to `'v4'` once to prove the revert works, and set it back
to `'v5'`. Set `sessionStorage['reagan-intro-watched'] = '1'` before loading
to skip the intro video.

Do not commit. Report what you changed, what you could not match to v3, and
the file sizes.

# ChatGPT — Round 8: bare-neck base and seam-fitted tops

Same rules as always:
- never delete or overwrite existing files; new versions get a new name (`-v3`, `-hero-v2`);
- write only in `public/v2-assets/` and `design/v2-lab/`, and never in `public/v2-assets/_opt/`;
- no code;
- commit with `assets:` messages to `version-2` and push;
- no questions; reply once at the end.

Claude picks up your files when you finish, so **the last thing you do is commit `design/v2-lab/R8_DONE.md`** (see the end).

Kit canvas: 1070×3618 transparent, origin (0,0), aligned with `public/v2-assets/character/kit/index.json`. Every layer must be halo-free, checked at 400% on `#1d1010` and `#000`. For every new layer or preset, ship the usual set: 1× PNG, 1× WebP, 2× WebP in `public/v2-assets/character/kit/`, plus the 2× PNG master in `design/v2-lab/character/kit/`.

**Do not touch the mustache.** `mustache-medium-v3` is final: no new mustache files, no edits, no re-exports. The same goes for the hair, beard, eyewear and blink layers. This round is only the base body and the tops.

## Background: what is wrong now

The hero now rotates: every visit shows a different casual top on the left of the seam and a different formal top on the right, all on the same face. Two problems show up (see `design/v2-lab/character/kit/base-v3-ref-upper.png` for the current base):

1. **Grey neck.** `base-v2` wears a fitted grey tee. Its back collar sticks up behind the neck above every jacket, and its front shows as a grey patch inside every open neckline (Hawaiian, hoodie, dress shirt, open-collar suit). Reagan reads it as "the neck is missing".
2. **Clashing seam.** Only `top-hawaiian-hero-v2` and `top-suit-tie-hero-v2` were fitted to meet at the seam. Every other casual | formal pair is two whole tops cut in half, so collars, zips and lapels land at different heights on each side of the cut (e.g. hoodie | turtleneck looks broken).

## 1. `base-v3`: bare neck and torso (priority)

Make a new base layer, `base-v3`, from `base-v2`:
- Remove the grey tee entirely. Show bare skin: neck, collarbones, shoulders, chest and torso down to the waistband. Slim build matching his neck and arms; plain (no chest hair, tattoos, jewellery or strong muscle definition). Skin tone, lighting and render style must match his face and arms.
- Keep the grey shorts, legs, feet, arms and hands exactly as in `base-v2`.
- **The head must be pixel-identical to `base-v2`** (scalp, ears, face; from the chin up). Verify with a pixel diff of the head region and report the result.
- Same registration: every body part on the same pixels as `base-v2`. Nothing else moves.
- Check every existing top over `base-v3` (all 13 in `index.json`) and fix any place where skin now shows where it shouldn't (e.g. under a sleeve or at a hem). Fixed tops get a `-v3` name.
- Register `base-v3` in `index.json` (group `base`, z 10, same shape as `base-v2`).

## 2. Seam-fitted tops for every pair

The site's resting seam is at **x = 500 at 2×** (46.7% of the width). It drifts slightly with the mouse, roughly x 470–530.

Make split-fitted versions of these tops, like the existing `-hero-v2` pair, all on `base-v3`:
- casual (left half): `top-leather-jacket-hero-v2`, `top-hoodie-hero-v2`, `top-studio-tee-hero-v2`, `top-dress-shirt-hero-v2`;
- formal (right half): `top-suit-open-hero-v2`, `top-turtleneck-blazer-hero-v2`, `top-blazer-hero-v2`;
- re-check `top-hawaiian-hero-v2` and `top-suit-tie-hero-v2` on `base-v3`, and fix them as `-hero-v3` if needed.

The goal: **any** casual top on the left and **any** formal top on the right meet cleanly at the seam. In the centre strip (x 470–530, from the collarbone to the waist), each top should end in a clean vertical edge or open neckline showing bare skin, with no collar, zip, lapel or tie crossing the centre line, and the neckline heights should match closely between the casual and formal tops.

Register every new top in `index.json` (group `top`, z 16).

## 3. Proofs

- `design/v2-lab/character/kit/base-v3-proof.png`: `base-v2` and `base-v3` side by side, full body and a 200% neck crop, on `#1d1010`; plus every top stacked on `base-v3`.
- `design/v2-lab/character/kit/hero-pairs-proof.png`: a grid of every casual × formal pair (5 × 4 = 20) split at x = 500 (2×), showing the chest and head, on `#1d1010`. Each pair uses the same face: `hair-current`, `mustache-medium-v3`, `beard-goatee`, `eyewear-round-clear`.

## 4. Done marker (last step)

When everything is committed, create `design/v2-lab/R8_DONE.md` containing:
- the file table (file, pixels, KB);
- the head pixel-diff result for `base-v3` vs `base-v2`;
- which of the 20 pairs look clean at the seam, and which still don't;
- anything you couldn't fix.

Commit it as the final `assets: R8 done` commit and push. Don't change any defaults on the live site: Claude switches the hero to `base-v3` and the new tops once your marker exists.

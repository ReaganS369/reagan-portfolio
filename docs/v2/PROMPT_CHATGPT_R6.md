# ChatGPT — Round 6: mustache tip, default presets, collar smudge

Same rules as before:
- never delete or overwrite existing files (new files get a `-v3` or new name);
- write only in `public/v2-assets/` and `design/v2-lab/`, and never in `public/v2-assets/_opt/`;
- no code;
- commit with `assets:` messages to `version-2`;
- no questions; reply once at the end.

Same canvas as the Round 5 kit: 1070×3618 transparent, origin (0,0), aligned with `public/v2-assets/character/kit/index.json`. Use the same edge standard: halo-free, checked at 400% on `#1d1010` and `#000`.

The site now offers `mustache-medium-v2` in the picker as "Trimmed", and `smart-casual-v2` as the "Smart casual" outfit. The hero's two default halves are still the Round 5 flattened presets `casual-signature` and `formal-suit-tie`, which have the old, longer `mustache-medium` baked in.

## 1. Clean the medium mustache → `mustache-medium-v3`
`mustache-medium-v2` has the right length: the tips end at the mouth corners, and it reads as shorter at full-body size. Keep that length and shape. Fix two things:
- **The left tip (the wearer's right, on the viewer's left) has a jagged, torn-looking edge** in the close-up of `smart-casual-refinement/mustache-medium-v2-proof.png`. Redraw it as a clean, tapered tip with a slight curl, mirroring the right tip.
- **It looks thin and patchy** next to `mustache-current`. Match the original's density, hair direction and dark tone, so it reads as the same mustache trimmed shorter, not a different one.

Deliver `mustache-medium-v3`:
- a transparent master in `design/v2-lab/character/kit/`;
- a 1× PNG, plus 1× and 2× WebP, in `public/v2-assets/character/kit/`;
- a proof sheet, `design/v2-lab/character/kit/mustache-medium-v3-proof.png`, showing current / v2 / v3, each at full-body size and as a 400% face crop on `#1d1010`, labelled.

## 2. Clean the collar smudge → `base-v2`
A few dark hair strands behind the neck in the `base` layer show as a small dark smudge at the suit collar, on the formal half's right shoulder, on wide screens. They show in every preset.
- Remove those strands from behind the neck. Change nothing else in the base: skin, pose and silhouette stay pixel-identical.
- Make sure no hair strands show through at the collar of **any** top, especially `top-suit-tie`, `top-suit-open`, `top-turtleneck-blazer` and `top-dress-shirt-v2`.
- Deliver `base-v2` in the same formats as above, with a before/after proof at the collar, `base-v2-collar-proof.png`.

## 3. Re-export the default presets
Rebuild these two flattened presets from the kit layers, using **`base-v2` and `mustache-medium-v3`**. Every other layer stays exactly as in the Round 5 preset:
- `casual-signature-v2`: hawaiian + shorts + sandals + hair-current + mustache-medium-v3 + goatee + round clear.
- `formal-suit-tie-v2`: suit-tie + suit trousers + formal shoes + hair-current + mustache-medium-v3 + goatee + round clear.

Optional, only if time allows: the same `-v2` re-export for `formal-suit-open`, `cool` and `creative-director`, which also use the medium mustache.

Each preset gets: a PNG, 1× and 2× WebP, and a lqip. The lqip is the same 27×90 size as the existing ones.

## 4. Register
Add new entries to `public/v2-assets/character/kit/index.json`. Keep every existing entry and default untouched, and keep the JSON valid:
- layers `mustache-medium-v3` (group `mustache`) and `base-v2` (group `base`), each with `"default": false` and the same `zIndex` as the item it replaces;
- presets `casual-signature-v2` and `formal-suit-tie-v2` (plus any optional ones), each with its `layers` list naming the exact layer ids used, including `base-v2` and `mustache-medium-v3`.

Note the changes in `design/v2-lab/character/kit/KIT_V2.md`.

## 5. Proof
Make `design/v2-lab/character/kit/hero-split-v2-proof.png`. It shows the hero split (casual half on the left, formal half on the right, the seam at the centre) twice, old presets vs the new `-v2` presets, at full-body size and as face and collar crops at 400%, on `#1d1010`.

## Final reply
1. A file table: file, pixels, KB.
2. Whether `mustache-medium-v3` should replace the medium mustache as the default, and whether the `-v2` presets are ready to become the hero's defaults.
3. Anything that couldn't be matched cleanly.

Don't change any defaults on the live site. Claude switches the hero to the new presets after Reagan approves.

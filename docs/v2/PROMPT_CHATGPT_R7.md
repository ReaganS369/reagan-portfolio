# ChatGPT — Round 7: final art pass (supersedes Round 6)

Same rules as always:
- never delete or overwrite existing files; new versions get a new name (`-v3`, `-v2`);
- write only in `public/v2-assets/` and `design/v2-lab/`, and never in `public/v2-assets/_opt/`;
- no code;
- commit with `assets:` messages to `version-2` and push;
- no questions; reply once at the end.

Claude is fixing code at the same time and will pick up your files automatically when you finish, so **the last thing you do is commit `design/v2-lab/R7_DONE.md`** (see the end).

Kit canvas: 1070×3618 transparent, origin (0,0), aligned with `public/v2-assets/character/kit/index.json`. Every layer and image must be halo-free, checked at 400% on `#1d1010` and `#000`.

## 1. Everything in Round 6
Do all of `docs/v2/PROMPT_CHATGPT_R6.md`:
- `mustache-medium-v3`: same short length as v2, a clean tapered left tip, and the same density and dark tone as the original;
- `base-v2`: remove the hair strands behind the neck that smudge the suit collar;
- re-exported presets `casual-signature-v2` and `formal-suit-tie-v2`, and if possible `formal-suit-open-v2`, `cool-v2` and `creative-director-v2`;
- register them all in `index.json` and add proofs.

## 2. The hero split must look clean
The hero shows one character split down the middle: the casual half (Hawaiian shirt) on the left and the formal half (suit and tie) on the right. A soft, slightly wavy seam runs vertically near the centre and drifts with the mouse. Reagan's feedback: **the clothes look like they're piled on top of each other at the seam.** The formal half's white collar and tie sit right on the centre line, so the seam cuts through the tie and collar, next to the Hawaiian collar.

Fix it in the art, for the `-v2` presets:
- **Head, hair, neck, glasses and facial hair must be pixel-identical in both presets**, so the seam is invisible above the shoulders. Verify with a pixel diff of the head region and report the result.
- Make the centre strip of the chest (about x 470–600 at 2×, from the collarbone to the waist) read cleanly from both sides:
  - Formal: keep the tie and white collar fully to the right of x ≈ 560, or make the knot and tie narrower and centred so a seam at x 535 doesn't slice them.
  - Casual: the open Hawaiian collar and the undershirt should end cleanly near the centre.
- Make a proof, `design/v2-lab/character/kit/hero-seam-proof.png`, showing the split composite with the seam at x = 535, 500 and 470 (2×), for the old and the new presets, at full-body size plus a 200% chest crop, on `#1d1010`.
- In your reply, give the **seam x position (2×) that looks cleanest**. Claude will set the site's resting seam there.

## 3. Visual audit of every image on the site
Go through every slot in `public/v2-assets/manifest-v2.json` (and the live `manifest.json`) and every image in `public/v2-assets/**`: covers, cards, bento tiles, category heroes, project boards, OG images, icons, 404 art, empty states, textures and loop posters. Check each one at its delivery size and at 200% for:
- halos, fringes, compression blocks or banding;
- low resolution or upscaling blur;
- bad crops: cut-off heads, logos or key subjects, or subjects off-centre for their slot's aspect ratio;
- baked-in text where the slot should be text-free (`-clean` slots), misspelled text, or text that duplicates the page title;
- colours that break the palette: warm dark `#1d1010` 60%, cream `#f2efe7` 30%, orange `#f58a1f` 10%, and magenta `#df138a` only as a tiny rim or glow. Too much orange or any magenta fill counts as a defect.
- mismatched style between sibling images (one card that looks unlike the rest).

For each defect, deliver a fixed file next to the original with a `-v3` suffix, in the same pixel sizes and formats, including the `sm` 640 / `md` 1280 variants where the original has them.

Then write a proposed **`public/v2-assets/manifest-v3.json`**, in the same shape as `manifest-v2.json`. It contains only the slots you changed, each pointing at the `-v3` file, with `previous` set to the file it replaces. Don't edit `manifest.json` or `manifest-v2.json`.

Write the audit itself to `design/v2-lab/AUDIT_R7.md` as a table: slot / file, defect, fix, new file. Include images that passed, marked "OK", so it's clear everything was checked.

## 4. Done marker (last step)
When everything is committed, create `design/v2-lab/R7_DONE.md` containing:
- the file table (file, pixels, KB);
- the cleanest seam x position (2×);
- whether `mustache-medium-v3` and the `-v2` presets are ready to become the hero defaults;
- anything you couldn't fix.

Commit it as the final `assets: R7 done` commit and push. Don't change any defaults on the live site: Claude switches them once your marker exists.

# Brief: final formal paper-cut character (v4)

You are producing the final 2D SVG version of Reagan's formal character for the
portfolio site. It will be animated in code (React + `motion`), driven by the
star rating and "Would you recommend me?" answer in the review form. Your job is
the **art and the rig only**. Do not write any animation code.

## Where he will be used (design the rig for all of these)

The homepage hero keeps the 3D images. From Section 03 ("How I Think")
downwards, this SVG character **replaces** the 3D image, so he has to carry
every lower section and feel like a living, interactive character, not a
sticker. At first glance he should look like a still illustration; motion is
subtle and appears when the visitor interacts.

| Where | What he does |
|---|---|
| **How I Think** (brain explorer, left of him) | Thinking pose (one hand to chin or temple). Eyes and head turn toward the brain region the visitor hovers. **Brain view:** the site can show a brain inside his head, so the head needs a `brain-window` clip path (the upper skull area under the hair) where the site will draw the brain and highlight the hovered region. |
| **What Others Say** (reviews) | Listening pose, slight head tilt. |
| **Review form** (stands left of the popup) | Reacts to the star rating and the recommend answer using the five expressions below. |
| **Contact ("Let's build something together")** | Leans casually against the big heading (elbow resting on it, legs crossed at the ankle), then an open-palm presenting gesture toward the buttons. **Outfit swap:** when the cursor comes near him, his outfit wipes from formal to casual (and back when it leaves). |
| **Footer** | Small friendly wave or nod as the page ends. |
| **Everywhere** | Idle breathing, blinking, eyes following the cursor within a small range. |

So beyond the face, his **arms must be able to come out of the pockets**.
Reuse the finger joints from `formal/character-v3-t-pose-cutouts.svg` so hands
can form these gestures.

## Inputs (read all of these first)

- **Likeness reference (the source of truth):**
  https://mmppezzzykbbfiqturvz.supabase.co/storage/v1/object/public/nngtw-assets/avatars/3d-formal.png
- **Base file to start from:** `formal/character-v3-body-rig.svg`
  (best rig so far: joints with `data-pivot-x/y`, coat tails, lapels, eyelids,
  pupils, mouth and goatee as separate groups, hands-in-pockets pose).
- **Expression targets:** `formal/character-v3-expression-sheet.svg`
  (sad, unsure, neutral, pleased, very-happy).
- **Eye detail:** `formal/character-v3-eye-rig.svg`.
- **Hair shape reference:** `formal/character.svg` (v1). Its curved, hooked
  locks are closer to the reference than v3's straight spikes.
- Ignore `character-v3-hair-variants.svg` (alternatives, not him) and the
  T-pose file except for checking that every part is a clean separate cutout.

## Style rules (keep)

- Flat fills, hard sharp edges, layered cut-paper look. 2 to 3 tone steps per
  material (base, shadow, highlight) as hard-edged shapes.
- No gradients, no filters, no blur, no textures, no raster images.
- Strokes only for the glasses wire (or convert to fills). Everything else is fills.
- Front-facing, standing, hands in pockets, same pose as the reference.

## What to fix (v3 vs the reference, in priority order)

1. **Colours drifted to plum/maroon.** The coat and joggers are true black
   leather, not purple, and the t-shirt is black, not grey. Use neutral cool
   blacks, e.g. coat `#0E0E11` base / `#1A1A1F` shadow planes / `#2C2D33` sharp
   leather highlights; t-shirt `#17171A`; joggers `#121215`; boots `#0B0B0D`
   with grey laces. Put every colour in a CSS variable on the root `<svg>`
   (`--coat`, `--coat-hi`, `--skin`, `--skin-shadow`, `--hair`, ...) so the site
   can retint without editing paths.
2. **Face too short and square.** His face is a long narrow oval with a pointed
   chin and a high forehead. Lengthen roughly 10 to 12 percent, narrow the jaw.
   Keep the long thin neck.
3. **Nose almost missing.** Long straight nose with a defined tip: one sharp
   shadow plane down one side and a small nostril shadow.
4. **Glasses are the wrong colour and too small.** Thin silver-grey wire
   (`#9AA0A6`), larger round lenses sitting a little lower on the nose, light
   grey lens tint (`#C9CDD2` at ~0.3 opacity) with one sharp diagonal glint
   shape per lens as its own group (`glasses-glint`).
5. **Eyebrows:** thicker, arched, with an angled outer tail, sitting close to
   the top of the lenses.
6. **Eyes:** heavy half-closed lids covering the top half of a dark brown iris
   (`#3A2418`, not pure black dots), a soft lower-lid line. This sleepy look is
   his signature: keep it in every expression except where noted below.
7. **Mustache:** handlebar. Thick in the middle, sweeping out, tips curling
   upward into hooks.
8. **Lower lip:** small, visible under the mustache, slightly darker than skin.
9. **Goatee is too small.** In the reference it is a long spade/teardrop
   starting just under the lip, narrow at the top, widening, then pointed,
   about as long as the nose.
10. **Hair:** big wild volume, wider than the shoulders' midpoint, made of
    curved flame-like locks flaring up and out with hooked curling tips, a
    tuft falling over the centre of the forehead, sides covering the top of
    the ears. Sharp-edged, 2 to 3 tones. Use v1's curvature, not v3's spikes.
11. **Ears** visible below the hair at glasses height.
12. **Coat:** tall popped stand-collar reaching ear height, wide notched
    lapels, a few sharp leather sheen strips, length to mid-calf with a
    slight flare. **Joggers:** drawstring visible, tapered. **Boots:** lace-up
    combat boots.

## Rig requirements (for animation)

- Keep every existing `id`, `joint-*` group and `data-pivot-x/y` from v3 so the
  animation code can target them. Add new ids, never rename old ones.
- Separate groups, each with a sensible pivot:
  `hair-back`, `hair-front` (front locks can sway a little), `eyebrow-left`,
  `eyebrow-right`, `eyelid-left`, `eyelid-right`, `pupil-left`,
  `pupil-right` (clipped to the eye), `glasses`, `glasses-glint`, `mustache`,
  `mouth`, `goatee`, `chest` (for breathing), `shoulder-left`,
  `shoulder-right`.
- **Expressions as morph targets.** Put five variants of the mouth, each
  eyebrow and each eyelid in `<defs>` as paths with ids like
  `mouth--sad`, `mouth--unsure`, `mouth--neutral`, `mouth--pleased`,
  `mouth--very-happy` (same pattern for `eyebrow-left--*`, `eyelid-left--*`
  and so on). **All five variants of one part must have the identical
  command sequence and point count** so they can be interpolated smoothly.
  The visible part uses the neutral path.
- Expression meaning (match the expression sheet, but stay in character):
  - `sad`: brows pulled in and tilted up at the centre, eyes looking down and
    away, mouth corners down, mustache tips slightly dropped.
  - `unsure`: one brow raised, small flat mouth.
  - `neutral`: exactly the reference.
  - `pleased`: lids lifted a little, small closed smile, mustache tips lifted.
  - `very-happy`: lids lifted further with the lower lids pushed up (a smile
    in the eyes; **not** round dot eyes, they read as a different person),
    warm wider smile, brows raised.
- Also export pupil offsets per expression as `data-` attributes on
  `pupil-left` / `pupil-right` (e.g. `data-sad-dx="-6" data-sad-dy="5"`).
- **Head turn without 3D:** put the inner face features (eyes, brows,
  glasses, nose, mustache, mouth, goatee) in one `face-features` group so the
  code can slide it a few px left/right/up/down over the head to fake a turn,
  with `hair-front` sliding slightly less (parallax). Note the safe range in
  `data-turn-max-x` / `data-turn-max-y` so features never leave the face.
- **Brain window:** a `<clipPath id="brain-window">` covering the upper skull
  under the hair, plus an empty `<g id="brain-slot">` inside the head, drawn
  above the skin and below `hair-front`. Leave it empty; the site fills it.
- **Arms and hands:** each arm as shoulder, elbow and wrist joints with
  pivots, plus a full hand with finger joints, so the arm can leave the
  pocket. In the neutral file the hands stay in the pockets (hand groups
  present but hidden with `display="none"`, pocket-hand shapes visible).

## Output

Write two files next to the old ones (do not overwrite v1 to v3):

1. `formal/character-v4-rig.svg`: full body, standing, hands in pockets,
   neutral expression, with all morph targets in `<defs>`.
2. `formal/character-v4-expression-sheet.svg`: five head-and-shoulders
   portraits side by side, built by swapping in the morph target paths, so
   it proves every target renders correctly.
3. `formal/character-v4-poses.json`: joint rotations (degrees, per `joint-*`
   id), small joint offsets where a rotation alone is not enough, and which
   hand shapes are shown, for these poses: `idle` (hands in pockets),
   `thinking`, `listening`, `presenting`, `wave`, `leaning` (weight on one
   leg, elbow out to the side at chest height resting on an invisible ledge
   at the screen-left, ankles crossed). Pose data only, applied by the site's
   code to the rig.
4. `formal/character-v4-pose-sheet.svg`: the six poses rendered side by side
   from that data, to prove the joints bend cleanly with no gaps or broken
   cutouts at the elbows, wrists, knees and shoulders.
5. `casual/character-v4-rig.svg`: the casual outfit (pink floral shirt,
   cream shorts, flip-flops; reference
   https://mmppezzzykbbfiqturvz.supabase.co/storage/v1/object/public/nngtw-assets/avatars/3d-casual.png)
   built on **the exact same rig**: same viewBox, same ids, same joints and
   pivots, same head and face (only clothes, skin showing on arms and legs,
   and footwear differ). The site overlays the two and wipes between them, so
   the silhouettes must line up at every joint. The same `poses.json` must
   work for both; check that by rendering `leaning` in both outfits.

Constraints: viewBox `0 0 920 1840` for the rig (same as v3), under 90 KB,
no `<script>`, no external references, no `<foreignObject>`, no `<image>`.

## Check your work by looking at it

Do not finish from code alone. Render the SVGs and compare them side by side
with the reference PNG, then fix and render again until the likeness holds.
One way on this Windows machine: install `playwright-core` into a temp folder
(not the repo) and launch the installed Chrome at
`C:/Program Files/Google/Chrome/Application/chrome.exe`, then screenshot each
SVG. Compare in particular: face length, nose, glasses size and colour,
goatee size, hair silhouette, and coat colour.

When done, report what you changed, anything you could not match, and the
final file sizes.

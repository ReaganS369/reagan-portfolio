# ChatGPT — Round 4: mustache lengths + formal outfits

This builds on the Round 3 layered character (`public/v2-assets/character/layers/`, `design/v2-lab/character/layers/`). Same rules as before:
- never delete or overwrite anything;
- write only in `public/v2-assets/` and `design/v2-lab/`;
- same 1070×3618 canvas, pixel-aligned with the existing layers;
- clean halo-free edges;
- commit with `assets:` messages to `version-2`;
- no questions; reply once at the end.

Claude is still writing code at the same time, so don't touch anything outside your two folders.

## 1. Mustache length variants
Reagan thinks the current mustache (in `facial-hair-mustache-goatee` and `facial-hair-mustache`) is **a bit too long**. They still want a noticeable, stylish mustache, just not as long. Make new facial-hair layers on the same canvas, aligned to `base-head`:
- `facial-hair-mustache-medium`: about 30–35% shorter than the current mustache. Tips end around the corners of the mouth, with a slight curl, and the same thickness and colour.
- `facial-hair-mustache-medium-goatee`: the medium mustache plus the current goatee.
- `facial-hair-mustache-short`: about 55% shorter: a neat, trimmed mustache with no curl, ending inside the mouth corners.
- `facial-hair-mustache-short-goatee`: the short mustache plus the goatee.

Then make a comparison sheet, `design/v2-lab/character/mustache-lengths.jpg`. It shows the face crop at 2× for: current, medium, short, stubble and clean-shaven, each with and without the goatee. Label each one.

## 2. Formal outfits
New outfit layers that fit the shared base body exactly. Same arms and stance, and no gaps at the collar, cuffs or hem.
- `outfit-suit-tie`: dark charcoal or deep brown two-piece suit, crisp white or light-warm dress shirt, slim tie (dark burgundy or muted orange that fits the site palette), shoes instead of sandals.
- `outfit-suit-open`: the same suit with no tie, top button of the dress shirt open. Smart, relaxed.
- `outfit-dress-shirt`: dress shirt with no jacket, sleeves neatly rolled, tucked into tailored trousers with a belt and shoes. Business casual.
- `outfit-turtleneck-blazer`: black turtleneck under a dark blazer, with tailored trousers. A modern creative-director look.

If the shared sandals/shorts base gets in the way of formal trousers and shoes:
- Make the formal outfit layers cover the legs and feet completely, with trousers and shoes painted in the layer.
- Make sure no base-body leg pixels show through at any edge.

For each outfit, also export:
- the flattened composite (`composite-<name>-1x.webp`, `-2x.webp`, `-lqip.webp`) using the default head, hair and glasses, with the **medium mustache + goatee**;
- a full-res PNG in `design/v2-lab/character/layers/`.

## 3. Register everything
- Add every new layer and composite to `public/v2-assets/character/layers/index.json`:
  - correct `group` (`facialHair` or `outfit`), `zIndex` and a short `label` for the picker (e.g. "Suit & tie", "Suit, no tie", "Dress shirt", "Turtleneck & blazer", "Medium mustache", "Short mustache");
  - keep every existing entry and default unchanged.
  - Keep the JSON valid.
- Update `design/v2-lab/character/LAYERS.md` with the new combinations and any clashes.
- Make a new contact sheet, `design/v2-lab/character/layers-combinations-formal.jpg`: the 4 formal outfits × {current, medium, short} mustache (with goatee), labelled.

## 4. Your recommendation
In your final reply, after checking everything on the dark `#1d1010` background:
- **Mustache:** which length looks best as the new default, and why. Don't change the default in `index.json` yourself. Reagan decides.
- **Formal look:** which formal outfit works best as the **formal** half of the hero split (it pairs with a casual half), and which is the best single "professional" look.
- The file table: file, pixels, KB.

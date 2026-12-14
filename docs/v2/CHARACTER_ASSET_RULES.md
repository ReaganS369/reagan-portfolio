# Character assets: no edits on visible areas

Standing rule for every future character round (ChatGPT, Claude or anyone else). It overrides anything older in `PROMPT_CHATGPT_R*.md` or `KIT*.md`.

## The rule

**Every layer is generated clean. Nothing that shows on screen is cut out, patched, repainted, warped or retouched.**

- **Tops, bottoms, shoes, hair, beards, glasses:** generate the item **on its own**, as a garment-only PNG on a transparent background. Never generate the whole character wearing it and then cut the item out.
- **The avatar (`base` body, face, neck, hands, skin):** never edit, paint over, heal, blur or patch it in any area that can be seen. If the body is wrong, generate a new base. Don't fix the old one by hand.
- **No clipping or masking** where a garment meets skin (collar, neckline, cuffs, sleeves, waistband, hem). Those edges must come straight from the generation, clean.
- **No leftover pixels:** no faint or semi-transparent strips, ghost lines, halos or fringes outside the item.

## Why

The current kit was made by cutting clothes out of full-character images and repainting the joins. That left visible defects:

- hard seam lines down both sides of the neck on `base-v5-hero`;
- a faint ghost strip beside the left collar of `top-hawaiian-hero-v4`;
- warm marks on the studio tee cuffs, a bright rim on the grey shorts hem, and a skin edge on the suit-tie hero sleeve (listed in `design/v2-lab/R8_DONE.md`).

Patching these one by one never ends. Clean generation avoids them at the source.

## What "clean" means (acceptance checks)

Each new layer must pass all of these before it's registered in `public/v2-assets/character/kit/index.json`:

1. **Canvas:** 1070 × 3618 transparent PNG master, origin (0, 0), registered to `base-v5-hero` (same pose, scale and position).
2. **Alpha:** fully opaque inside the item, fully transparent outside. Only a thin antialiased edge (1–2 px at 2×). No partly transparent areas away from the edge.
3. **Fit:** stacked on `base-v5-hero`, no body skin shows where the garment should cover it, and the garment doesn't float off the body.
4. **Edges:** checked at 400% on `#1d1010` and on `#000`. No halos, ghost lines, seams or colour fringes.
5. **Untouched avatar:** a pixel diff of the base against the last approved base shows **zero changes** in visible areas. Report the result.
6. **Proof:** a side-by-side PNG in `design/v2-lab/character/kit/` showing the item alone (on a checkerboard) and stacked on the avatar.

## Allowed

- Generating a whole new layer again, under a new name (`-v6`, `-hero-v5`, …).
- Lossless export to the 1× PNG, 1× WebP and 2× WebP set.
- Moving a whole layer as a unit to line it up, if every pixel of the item stays unchanged.
- **Paper-doll layers (2026-12-09):** body parts, front/back garment parts and shadow layers generated *in place* on the anchor canvas, per [CHARACTER_LAYER_PROMPTS.md](CHARACTER_LAYER_PROMPTS.md). Joins between body parts must sit where a garment always covers them, and each part runs about 50 px past its join.
- **Shadow layers** are the one exception to "fully opaque": black only, soft alpha, kept as their own `-shadow` file. Never baked into the skin.

## Not allowed

- Cutting, clipping or masking an item out of a full-character image.
- Painting, healing, cloning, blurring or warping visible pixels on the avatar or a garment.
- "Fixing" a defect by hand on an existing file. Generate a new one instead.

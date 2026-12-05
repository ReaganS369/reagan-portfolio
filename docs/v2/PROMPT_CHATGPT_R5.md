# ChatGPT — Round 5: the complete modular character kit (all PNG)

**This supersedes Round 4.** If you already ran Round 4, reuse its mustache and formal-outfit work wherever it fits this structure. If not, everything Round 4 asked for is included here.

Same rules as before:
- never delete or overwrite existing files (new kit = new folder);
- write only in `public/v2-assets/` and `design/v2-lab/`;
- no code;
- commit with `assets:` messages to `version-2`;
- no questions; reply once at the end.

## Goal
One plain base character, with **every** feature as a separate transparent PNG that stacks on top of it like paper dolls: facial hair, eyewear, hair, tops, bottoms and shoes. Any combination must look like one consistent, naturally drawn character. Consistency matters more than detail: if a part can't match the base, simplify it until it does.

## Canvas and registration (non-negotiable)
- Every layer is a **1070×3618 transparent PNG**, origin (0,0), the same canvas as the existing kit (`design/v2-lab/character/layers/`).
- Keep the approved pose, framing and lighting.
- Clean, halo-free, anti-aliased edges on every layer (the Round 2 standard). Check every layer on `#1d1010` and `#000` at 400%.
- **Build every layer from the same base master in one consistent pass**, so faces, skin tone and line quality never drift between parts.
- Where layers meet, the upper layer overlaps the lower by 3–4 px (at 2×), so no seam or gap can appear in any combination.

## Folder
- Masters: `design/v2-lab/character/kit/` (PNG).
- Site files: `public/v2-assets/character/kit/`:
  - PNG at 1× (535×1809), the format Reagan wants;
  - WebP 1× and 2× for speed;
  - one lqip per preset composite.
- Registry: `public/v2-assets/character/kit/index.json`, in the same shape as `layers/index.json` (canvas, sizes, layers[] with id, files {png, 1x, 2x}, group, zIndex, default, label). Add `"exclusive": true` per group, meaning one item at a time. Also add a `"presets"` list (see below).
- **The existing `character/layers/` kit stays untouched.**

## Layers and stacking order (bottom → top)
| z | Group | Items |
|---|---|---|
| 10 | `base` | `base`: the plain character. Skin, head, ears, neck, arms, hands, bare feet. **Clean-shaven, no glasses, no hair.** Body covered by a plain, fitted, neutral warm-grey base layer (simple short-sleeve fitted tee + fitted knee-length shorts), so it's always tasteful and every outfit has something opaque underneath. |
| 12 | `shoes` | `shoes-sandals` (current), `shoes-sneakers` (dark, minimal), `shoes-formal` (dark brown or black leather), `shoes-none` (transparent) |
| 14 | `bottom` | `bottom-shorts` (current shorts), `bottom-jeans` (dark), `bottom-chinos` (warm khaki or charcoal), `bottom-suit-trousers` (matches the suit) |
| 16 | `top` | `top-hawaiian`, `top-leather-jacket`, `top-hoodie`, `top-studio-tee`, `top-blazer` (the existing five, re-fitted to this base), plus formal: `top-suit-tie`, `top-suit-open` (no tie, top button open), `top-dress-shirt` (rolled sleeves, tucked), `top-turtleneck-blazer` |
| 20 | `hair` | `hair-current` (the approved wild hair). Optional: `hair-tidy`, a neater, shorter version of the same hairstyle, if it matches. |
| 22 | `blink` | `eyes-closed` (same rectangle as before: 2× (372, 478, 318, 110)) |
| 24 | `mustache` | `mustache-current`, `mustache-medium` (~30–35% shorter, tips at the mouth corners, slight curl), `mustache-short` (~55% shorter, neat, no curl), `mustache-none` |
| 25 | `beard` | `beard-goatee` (current), `beard-stubble`, `beard-none`. Separate from the mustache, so any mustache works with any beard. |
| 30 | `eyewear` | `eyewear-round-clear` (the current round glasses), `eyewear-round-sun` (**round sunglasses**: same round wire frame, dark warm-tinted lenses with a subtle orange-brown gradient and a soft highlight; eyes faintly visible or not at all), `eyewear-none` |

Rules:
- Formal tops should look right with `bottom-suit-trousers` + `shoes-formal`. Note in `KIT.md` which tops need which bottoms. For example, a tucked dress shirt needs trousers or chinos, not shorts.
- Garments must follow the base silhouette exactly: the same arms, hands and stance.

## Presets (flattened composites, for instant first paint)
Export each preset as PNG + WebP 1×/2× + lqip, and list it in `presets` with the layer ids it uses:
1. `casual-signature`: hawaiian + shorts + sandals + current hair + mustache-medium + goatee + round clear.
2. `casual-original`: the same with mustache-current (today's look).
3. `formal-suit-tie`: suit-tie + suit trousers + formal shoes + mustache-medium + goatee + round clear.
4. `formal-suit-open`: suit-open + suit trousers + formal shoes + mustache-medium + goatee + round clear.
5. `smart-casual`: dress-shirt + chinos + sneakers + mustache-short + stubble + round clear.
6. `cool`: leather-jacket + jeans + sneakers + mustache-medium + goatee + **round sunglasses**.
7. `creative-director`: turtleneck-blazer + suit trousers + formal shoes + mustache-medium + no beard + round clear.

## Proof sheets (in `design/v2-lab/character/kit/`)
- `kit-parts.jpg`: every individual layer on its own, labelled, on `#1d1010`.
- `kit-presets.jpg`: all 7 presets side by side.
- `kit-faces.jpg`: face crops at 2× for every mustache × beard × eyewear combination (4 × 3 × 3 = 36), labelled.
- `kit-stress.jpg`: the 6 riskiest combinations (e.g. tucked shirt + shorts, hoodie + suit trousers, sunglasses + blink), so clashes are visible.
- `KIT.md`: the stacking order, which combinations to avoid, edge-overlap notes, and file sizes.

## Final reply
1. A file table: file, pixels, KB.
2. Your pick for the **default casual** and **default formal** preset (the hero shows a casual half and a formal half), with reasons.
3. Whether the sunglasses version works well enough as a "cool mode" toggle.
4. Any combinations you recommend hiding from the picker.

Don't change any defaults on the live site. Reagan and Claude decide.

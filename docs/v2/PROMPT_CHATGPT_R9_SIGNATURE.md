# ChatGPT Round 9: the signature split, clean (v3, 2026-12-15)

## Why this round

Since v3 the homepage hero is the casual | formal split again, with one fixed pair:

- **casual:** Hawaiian shirt, pale yellow shorts, yellow sandals
- **formal:** black leather over a black tee, dark trousers, dark shoes
- **face (both halves):** signature hair, the **original curled mustache**, pointed goatee, thin round glasses with dark bronze wire

These are the two outfits of the old hero (`avatars/3d-casual.png`, `avatars/3d-formal.png`) and of the paper-cut character further down the page, so the visitor meets one person in two styles. Wiring: `SIGNATURE_SPLIT` in `src/config/character.ts`.

It is built from kit layers today: `base-v7-hero`, `top-hawaiian`, `bottom-shorts`, `shoes-sandals` | `top-leather-jacket-v3`, `bottom-suit-trousers`, `shoes-sneakers`, plus `hair-current`, `mustache-current`, `beard-goatee`, `eyewear-round-clear`. None of them passes [CHARACTER_ASSET_RULES.md](CHARACTER_ASSET_RULES.md) (they were cut out of whole images). What still shows in the hero:

| Where | Defect | Layer |
|---|---|---|
| right sleeve, elbow to cuff | dark semi-transparent smear outside the sleeve, hard horizontal cut at the cuff | `top-leather-jacket-v3` |
| tee neckline | bright copper rim along the collar (reads as a chain) | `top-leather-jacket-v3` |
| both forearms | hard horizontal step with a serrated edge | `base-v7-hero` |
| below the Hawaiian hem | grey tee baked into the base | `base-v7-hero` |
| leather vs paper-cut | the paper-cut figure wears a **long** coat with a tall popped collar; the kit only has a short jacket | missing layer |
| left and right ear, down the jaw | the hair's cut-out round the face is wider than the ears and jaw and filled with a flat, semi-transparent dark brown, so a "cut-out" halo shows round each ear and down the jaw line (Reagan's phone review, 2026-12-15) | `hair-current` |
| formal suit, right shoulder and right edge | faint dark ghost smear outside the suit outline | `top-suit-open-v3` |

**Live hero since v3 (2026-12-15):** while those wait, the hero shows Hawaiian | open-collar suit (`top-suit-open-v3`) with `mustache-medium-v3`. The curled `mustache-current` read as pasted on, and the short leather jacket read as a flat black block with a hard tee step at the seam.

The old whole avatars are **not** an option: their hair has light grey outline strokes round every curl (the "highlight edges"), many times the bright edge pixels of the kit hair.

## What to generate

Use the anchor workflow and the **shared header** from [CHARACTER_LAYER_PROMPTS.md](CHARACTER_LAYER_PROMPTS.md) for every request (one layer per request, 1070 × 3618, registered, opaque, no halo). Anchor: `public/v2-assets/character/kit/base-v7-bare-2x.webp` stacked with `hair-current`, `mustache-current`, `beard-goatee`, `eyewear-round-clear` (flatten once, attach to every request). Name new files with a new suffix; never overwrite.

### 1. `base-v8-hero` (body)

```
LAYER: the bare body only, in the anchor's exact pose: both hands in the trouser pockets, arms relaxed, weight even, feet slightly apart.
- Head, ears, neck, shoulders, arms, hands (only the parts outside the pockets), legs and bare feet, exactly where they are in the anchor.
- Wear only plain dark charcoal briefs. NO tee, NO shirt, NO shorts baked in.
- Forearms are smooth, continuous skin from elbow to pocket: no horizontal cuts, steps or serrated edges.
- Keep the face, skin tone, lighting and proportions identical to the anchor. Clean-shaven, bald (hair, beard, mustache and glasses are separate layers).
```

### 2. `top-leather-coat` (formal half, matches the paper-cut formal rig)

```
LAYER: a long black leather coat over a black crew-neck tee, worn open, on the anchor's body.
- Coat: matte-to-satin black leather, tall popped collar standing up behind the jaw, wide notched lapels, long body falling to mid-shin, long sleeves to the wrist, side pockets the hands go into.
- Tee: plain black crew neck, neckline sitting on the collarbone, no trim, no metallic or coloured rim, no chain.
- The coat front is open: the tee shows down the middle from neck to belt.
- Every edge (sleeves, hem, collar, lapels) is clean and opaque; nothing semi-transparent outside the garment, no smear, no shadow outside the silhouette.
- Must also work as the RIGHT half of a split at x = 500 (2x): from the collarbone down, the tee crosses x = 500, so the seam falls on plain black tee.
```

### 2b. `hair-v2` (fixes the ear and jaw halo)

```
LAYER: the anchor's hair only, same volume, curls, parting and silhouette as `hair-current`.
- The hole for the face hugs the face exactly: the hairline at the forehead and temples, then tight behind each ear (the ears stay fully visible and the hair sits right against their back edge), then the sideburn and nape curls.
- NO filled area round the ears or along the jaw: everything that is not a hair strand is fully transparent (alpha 0). No flat brown or dark fill, no soft shadow shape, no cut-out outline.
- Strand tips are opaque and dark; no light grey or bright outline on any curl.
```

### 3. `bottom-joggers-black` and `shoes-boots-black`

```
LAYER: black drawstring trousers (slim joggers, plain, no shine), waist hidden under the tee hem, hands in the side pockets, hems resting on the boots.
```

```
LAYER: black lace-up leather boots, ankle height, matte, laces visible, standing on the anchor's feet with their own soft floor contact shading only under the soles.
```

### 4. Shadows

`top-leather-coat-shadow` and `bottom-joggers-black-shadow`: black only, soft alpha, as their own files (see the layer prompts doc).

## Acceptance

All six checks in [CHARACTER_ASSET_RULES.md](CHARACTER_ASSET_RULES.md), plus: stacked on `base-v8-hero`, the split at x = 500 shows one continuous face across the seam (same base, hair, mustache, beard, glasses on both halves).

## Wiring once delivered

1. Register the files in `public/v2-assets/character/kit/index.json` (group, zIndex, label, 1×/2× WebP).
2. In `src/config/character.ts`, set `SIGNATURE_SPLIT.formal` to `top-leather-coat` / `bottom-joggers-black` / `shoes-boots-black`, and point `kit.groups.base.default` at `base-v8-hero`.
3. Check the hero at 390 and 1440 and the 3D card portrait.

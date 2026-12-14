# Character layer prompts (paper-doll kit)

Goal: generate the character as **separate layers** that, stacked in order, rebuild the **reference image exactly**. Same pose, same pixels, no gaps, no visible joins.

Rules: [CHARACTER_ASSET_RULES.md](CHARACTER_ASSET_RULES.md) still apply. Every layer is *generated*. Nothing is cut out or retouched.

---

## How it works

1. **Anchor = the reference image** (e.g. the Hawaiian look), upscaled to **1070 × 3618** once. Attach it to **every** request. Every layer is generated *in place* on that canvas, so all layers line up.
2. One request = one layer. Always paste the **shared header** first, then the layer block.
3. Parts hidden under clothes (chest under the shirt, thighs under the shorts) are invented by the generator. That's fine, because they never show.
4. Check: stacking all layers must match the anchor. Any layer that drifts more than ~3 px gets **regenerated**, not nudged by hand.

## Stack order (back → front)

| # | Layer | File name | What it holds |
|---|---|---|---|
| 1 | Top, back | `top-<name>-back` | inside of the collar behind the neck, back yoke, inside of the shirt seen through the open front, coat back hanging behind the legs |
| 2 | Bottom, back | `bottom-<name>-back` | inside of the pockets (dark pocket opening), back waistband |
| 3 | Body: lower torso + legs | `body-legs` | stomach, waist, plain grey briefs, thighs, knees, shins, bare feet |
| 4 | Body: head + chest | `body-head` | bald head, ears, face (clean-shaven), neck, chest down to a V at the 2nd button |
| 5 | Arms, back part | `body-arm-l-back` / `-r-back` | the hand **inside** the pocket (fingers, palm), which shows only through the pocket opening |
| 6 | Arms, front part | `body-arm-l` / `body-arm-r` | shoulder cap, upper arm, elbow, forearm, wrist up to where it enters the pocket |
| 7 | Bottom, front | `bottom-<name>` | shorts/trousers, with the pocket lip lying **over** the wrist |
| 8 | Bottom shadow | `bottom-<name>-shadow` | soft shadow the bottom casts on the legs and wrists |
| 9 | Shoes | `shoes-<name>` | sandals/shoes, with their own floor-contact shading |
| 10 | Top, front | `top-<name>` | shirt/jacket body, sleeves, front collar, buttons, untucked hem over the waistband |
| 11 | Top shadow | `top-<name>-shadow` | shadow of the collar on the neck, sleeves on the arms, hem on the shorts |
| 12 | Beard | `beard-goatee` | goatee only |
| 13 | Mustache | `mustache-<name>` | mustache only |
| 14 | Hair | `hair-<name>` | full hair volume, sitting on the bald head |
| 15 | Glasses | `eyewear-<name>` | frames + lenses, with lens glass semi-transparent |

**Shadows:** yes, include them, but as **their own layer** (8 and 11). That keeps the garment PNG fully opaque and lets the same garment be reused. A shadow layer is black only, and its alpha is the shadow strength. Folds and shading *inside* the garment stay in the garment itself.

---

## Shared header (paste first, every time)

```
Attached is the ANCHOR image (1070 x 3618). Generate ONLY the single layer described below, for a paper-doll avatar kit where all layers stacked in order must recreate the anchor EXACTLY.

REGISTRATION (critical):
- Output canvas exactly 1070 x 3618 px, origin top-left, same as the anchor.
- The layer must sit at EXACTLY the same position, scale, angle, pose and perspective as in the anchor: pixel-aligned. Do not move, resize, re-pose or restyle anything.
- Match the anchor's render style, colours, textures, materials and lighting exactly (same light direction, same softness, same exposure).

OUTPUT:
- Only this layer is drawn; everything else is fully transparent (alpha 0).
- The layer is fully opaque (alpha 255) inside, with only a 1-2 px antialiased edge. No semi-transparent areas, no halo, no fringe, no ghost pixels, no background, no floor shadow, no text, no border.
- Where this layer is hidden behind another layer in the stack, continue it naturally about 50 px past the visible edge (overlap), so stacked layers never show a gap.
- Exception: lens glass (eyewear) and SHADOW layers may be semi-transparent as described.
```

---

## Body

**`body-head` (head + chest)**
```
LAYER: HEAD + NECK + UPPER CHEST (bare skin).
Bald smooth scalp (no hair at all), both ears fully visible, face exactly like the anchor but clean-shaven (no mustache, no goatee, no stubble), no glasses and no nose marks. Neck, collarbones and chest down to a V point level with the anchor shirt's 2nd button; tops of the shoulders, stopping before the arms. The face, eyes, eyebrows, nose, lips, ears and skin tone must be identical to the anchor. Overlap 50 px below the V and at the shoulders.
```

**`body-legs` (lower torso + legs)**
```
LAYER: LOWER TORSO + LEGS (bare skin + plain briefs).
From behind the chest V down: stomach, waist, plain fitted neutral-grey boxer briefs, thighs, knees, shins, ankles and bare feet, standing exactly as in the anchor. Leg position, knee shape, ankle and feet must match the anchor exactly. No arms, no hands. Overlap 50 px up behind the chest V.
```

**`body-arm-l` (front part; repeat with `VIEWER-RIGHT` for `body-arm-r`)**
```
LAYER: VIEWER-LEFT ARM, VISIBLE PART (bare skin).
Shoulder cap, upper arm, elbow, forearm and wrist, exactly as in the anchor, ending where the wrist enters the trouser/shorts pocket. No fingers, no hand. Overlap 50 px up under the sleeve/shoulder and 50 px past the wrist into the pocket.
```

**`body-arm-l-back` (hand inside the pocket; repeat for right)**
```
LAYER: VIEWER-LEFT HAND INSIDE THE POCKET (bare skin).
Only the part of the hand that sits inside the front pocket: back of the hand, knuckles and fingers, slightly darker because it is inside the pocket, exactly where the anchor's hand is. This layer is seen only through the pocket opening, so it must fill that opening completely with no white or empty gap.
```

## Outfit (one set per look; Hawaiian shown)

**`top-hawaiian` (front)**
```
LAYER: SHIRT, FRONT PART.
The pink hibiscus Hawaiian shirt exactly as in the anchor: front panels, buttons, open front collar, short sleeves over the shoulders and upper arms, untucked hem over the shorts' waistband. Draw NOTHING where the forearms or wrists pass in front of the shirt; those areas stay transparent. No inside-of-collar behind the neck (that is the back layer). No skin, no neck.
```

**`top-hawaiian-back` (back)**
```
LAYER: SHIRT, BACK PART (behind the body).
Only the parts of the shirt that are BEHIND the neck and body: the inner back of the collar and collar stand visible behind the neck, the back yoke seen between the open collar points, and the inside of the shirt visible through the open front, in the same fabric and print as the anchor and slightly shaded as an interior. No front panels, no sleeves, no skin.
```

**`top-hawaiian-shadow`**
```
LAYER: SHADOW cast by the shirt onto the body.
Black only (#000), alpha = shadow strength (max ~45%), soft edges. Shadow of the collar on the neck and upper chest, of the sleeves on the upper arms, and of the hem on the shorts' waistband, matching the anchor's light. Nothing else.
```

**`bottom-shorts-yellow` (front)**
```
LAYER: SHORTS, FRONT PART.
The pale-yellow drawstring shorts exactly as in the anchor: waistband, drawstring, legs, hems, and the front pocket lips lying OVER the wrists so the hands look pushed into the pockets. Leave the pocket openings transparent where the dark pocket interior shows. No skin, no shirt.
```

**`bottom-shorts-yellow-back` (back)**
```
LAYER: SHORTS, BACK PART.
Only the inside of the two front pockets (dark fabric interior visible in the pocket opening around the wrist) and the inner back waistband, in the same fabric shaded as an interior. This sits BEHIND the hands and fills every gap in the pocket opening so no background or skin shows through.
```

**`bottom-shorts-yellow-shadow`**
```
LAYER: SHADOW cast by the shorts.
Black only, alpha = shadow strength (max ~45%), soft edges: shadow of the hems on the thighs, and of the pocket lips on the wrists. Nothing else.
```

**`shoes-flipflops-yellow`**
```
LAYER: FLIP-FLOPS.
Yellow flip-flops exactly as in the anchor, straps sitting between the toes, sole contact shading included within the sandal only. No feet, no floor shadow.
```

## Face add-ons

**`hair-wild`**
```
LAYER: HAIR ONLY.
The big wild black curly hair exactly as in the anchor: same volume, silhouette and strands, sitting on the bald head. Include hair that falls in front of the forehead and around the ears exactly as the anchor shows. No skin, no face, no scalp underneath.
```

**`beard-goatee`**
```
LAYER: GOATEE ONLY.
The pointed black goatee under the lower lip and on the chin, exactly as in the anchor. No skin, no mustache.
```

**`mustache-curled`**
```
LAYER: MUSTACHE ONLY.
The black mustache with curled tips exactly as in the anchor. No skin, no goatee.
```

**`eyewear-round`**
```
LAYER: GLASSES ONLY.
The thin round metal-rim glasses exactly as in the anchor: frames, bridge, nose pads and visible temple arms. Lens glass semi-transparent (alpha ~20%) with the anchor's soft reflections; frames fully opaque. Temple arms stop where they go behind the hair/ears. No eyes, no skin.
```

---

## Formal look (leather coat)

Use the formal reference as the anchor. Same body layers, then:

- `top-coat-black`: the coat front panels, lapels and sleeves. The cuffs end at the wrists.
- `top-coat-black-back`: the coat's inner lining and back of the collar behind the neck, plus the coat back hanging behind the legs.
- `top-tee-black`: the black tee seen between the coat panels. It sits under `top-coat-black`.
- `bottom-trousers-black` + `-back`: the pocket lips over the wrists, with dark pocket interiors filling the opening. **This fixes the gaps circled in red**, where the light background showed beside the hands.
- `-shadow` layers for the coat and the trousers.

## Check after generating

1. All files are 1070 × 3618 and line up with the anchor.
2. Stack them in the order above, then diff against the anchor. Differences should only be noise.
3. Inspect at 400% on `#1d1010` and `#000`, looking at the neck, collar back, pocket openings, shoulders and wrists.
4. Anything that fails: regenerate that one layer. Never fix it by hand.

# Round 5 character kit

One registered neutral base supports 30 layers and seven first-paint presets. Layer masters use transparent PNG on the original 1070 × 3618 canvas at origin (0, 0). The neutral base has the retained face and reconstructed bare scalp and toes, a fitted warm-grey tee and knee-length shorts, and no facial hair or eyewear. The hands, forearm positions, stance and crop follow the earlier Hawaiian registration.

The first five tops, hair, clear frames and blink reuse registered Round 3 artwork. The scalp, bare feet, closed shoes, long bottoms and formal clothes use newly rendered material aligned back to that common pose. Colors in the charcoal jackets and suit trousers share a warm-neutral grade. Image-generation fit studies were clipped and repainted where their source garments crossed a collar, sleeve or waistband. The existing Round 3 files remain intact.

For each layer, the public folder contains a transparent 535 × 1809 PNG, a 535 × 1809 WebP and a 1070 × 3618 WebP. Every preset has those same site formats, a full PNG in the lab, and a 27 × 90 WebP placeholder. `public/v2-assets/character/kit/index.json` is the integration registry. The live hero and its settings remain unchanged.

## Stack

| z | Group | Selectable items | Default in the kit registry |
| ---: | --- | --- | --- |
| 10 | base | Neutral base | Neutral base |
| 12 | shoes | Yellow sandals, dark sneakers, espresso Oxfords, bare feet | Sandals |
| 14 | bottom | Pale yellow shorts, dark jeans, warm khaki chinos, charcoal suit trousers | Shorts |
| 16 | top | Hawaiian, leather jacket, hoodie, studio tee, cocoa blazer, suit and tie, open-collar suit, tucked Oxford, turtleneck blazer | Hawaiian |
| 20 | hair | Signature hair, with no selection for the bare scalp | Signature hair |
| 22 | blink | Closed-eye frame, with no selection for the open state | Open |
| 24 | mustache | Original, medium, short, none | Medium |
| 25 | beard | Pointed goatee, light jaw stubble, none | Goatee |
| 30 | eyewear | Round clear, round sun, none | Round clear |

Each group is exclusive. Stack the selected files in z order without separate offsets. The blink content uses the original 318 × 110 region at (372, 478) on the full 2× canvas. It sits below the eyewear. The sunglasses reuse the round frames with a warm gradient and restrained reflection. The dark lenses mute the blink naturally.

The medium mustache is 68% of the original width, and the short is 45%. The goatee and jaw stubble masks stop below the lip so every beard can mix with every mustache. Signature hair is the sole hair asset in this kit. The bare scalp can be selected without introducing a replacement hair silhouette.

## Fit and picker rules

The underlying fabric is opaque across the garment joins. Clothing mattes use roughly 3–4 px of seam padding or fabric continuation at 2× where needed around cuffs and waist edges. Long trousers sit above the shoe layer, with coverage through the cuff and shoe opening. The tucked Oxford meets the waist at a fixed registration line. Keep the same density tier and object-fit settings across a stack. A larger hair or limb motion would require additional underpainting.

| Top or choice | Pairing guidance |
| --- | --- |
| Suit and tie, open-collar suit, turtleneck blazer | Pair with suit trousers and espresso Oxfords. Keep shorts, bare feet and sandals out of the formal preset picker. |
| Tucked Oxford | Pair with chinos or suit trousers. Hide the exposed, untailored drawstring-shorts version in the main picker. |
| Leather jacket, hoodie and studio tee | Jeans and chinos are the clearest casual pairings. Keep hoodie and suit trousers as an experimental mix. |
| Hawaiian shirt | The original shorts and sandals preserve the casual full-body silhouette. The neutral layer is visible as an undershirt in the open collar. |
| Round sunglasses | An optional eyewear toggle. It also works in the supplied Cool preset with black leather, jeans and sneakers. |
| Bare feet | Useful when inspecting the base and fitting shoes. Keep it out of the formal picker. |

The stress sheet includes deliberately awkward styling to make fit and silhouette limitations visible. The formal pieces are tailored to the original pocket-hands pose, so a few reconstructed sleeve and waist transitions read more clearly at 400% than at the homepage crop.

## Preset picks

- **Default casual half — Casual Signature.** The shorter curled mustache stays recognizable and gives the glasses more room. The floral shirt carries the color on the casual half.
- **Default formal half — Formal Suit and Tie.** The ivory collar reads immediately beside the floral shirt. The rust tie repeats its warmth and still reads in a split bust crop. Formal Open Collar is the quieter alternate.
- **Cool Mode.** The round tinted lenses register on the same frames, so this works as an optional toggle rather than a separate face.

## Proofs

- [All individual parts](kit-parts.jpg)
- [All seven presets](kit-presets.jpg)
- [All 36 mustache, beard and eyewear combinations at native 2× crop](kit-faces.jpg)
- [Six pairing and overlap stress tests](kit-stress.jpg)
- [400% edge audit, first half](kit-edges-400-1.jpg) and [second half](kit-edges-400-2.jpg), each shown on `#1d1010` and black

The lab keeps numbered fit studies alongside the selected masters. The public registry contains a single file set for each ID.

## Public file sizes

Sizes are decimal KB. The [complete file table](KIT_FILES_V2.md) includes the full-resolution PNG masters, previews, and lab studies.

| Layer or preset | 1× PNG | 1× WebP | 2× WebP | Placeholder |
| --- | ---: | ---: | ---: | ---: |
| `base` | 451.8 | 102.3 | 245.8 | — |
| `shoes-sandals` | 36.2 | 20.1 | 43.8 | — |
| `shoes-sneakers` | 46.3 | 14.0 | 39.8 | — |
| `shoes-formal` | 53.9 | 15.3 | 41.4 | — |
| `shoes-none` | 3.8 | 1.9 | 7.2 | — |
| `bottom-shorts` | 165.7 | 32.4 | 80.2 | — |
| `bottom-jeans` | 316.6 | 50.0 | 157.8 | — |
| `bottom-chinos` | 293.9 | 48.5 | 129.9 | — |
| `bottom-suit-trousers` | 247.0 | 34.9 | 81.3 | — |
| `top-hawaiian` | 357.5 | 76.4 | 164.7 | — |
| `top-leather-jacket` | 274.3 | 45.2 | 131.9 | — |
| `top-hoodie` | 270.9 | 44.1 | 153.7 | — |
| `top-studio-tee` | 223.6 | 29.8 | 85.5 | — |
| `top-blazer` | 263.2 | 43.0 | 137.2 | — |
| `top-suit-tie` | 278.8 | 46.0 | 151.8 | — |
| `top-suit-open` | 275.9 | 45.9 | 154.0 | — |
| `top-dress-shirt` | 266.1 | 48.7 | 196.5 | — |
| `top-turtleneck-blazer` | 282.5 | 46.1 | 167.4 | — |
| `hair-current` | 116.4 | 43.0 | 114.9 | — |
| `eyes-closed` | 19.6 | 8.3 | 21.6 | — |
| `mustache-current` | 11.2 | 6.7 | 20.3 | — |
| `mustache-medium` | 9.5 | 6.5 | 18.1 | — |
| `mustache-short` | 8.0 | 5.2 | 16.4 | — |
| `mustache-none` | 3.8 | 1.9 | 7.2 | — |
| `beard-goatee` | 13.9 | 8.6 | 26.6 | — |
| `beard-stubble` | 14.9 | 9.3 | 25.9 | — |
| `beard-none` | 3.8 | 1.9 | 7.2 | — |
| `eyewear-round-clear` | 15.0 | 10.8 | 19.8 | — |
| `eyewear-round-sun` | 15.4 | 9.6 | 22.6 | — |
| `eyewear-none` | 3.8 | 1.9 | 7.2 | — |
| `casual-signature` | 879.0 | 153.8 | 375.3 | 2.0 |
| `casual-original` | 879.1 | 153.8 | 374.8 | 2.0 |
| `formal-suit-tie` | 712.5 | 133.4 | 375.0 | 1.8 |
| `formal-suit-open` | 714.3 | 134.2 | 371.2 | 1.8 |
| `smart-casual` | 789.7 | 150.9 | 375.1 | 2.0 |
| `cool` | 814.7 | 157.0 | 340.1 | 1.8 |
| `creative-director` | 711.0 | 135.1 | 385.1 | 1.8 |

## Smart-casual tuck and medium mustache refinement

`top-dress-shirt-v2` adds a curved leather belt and a tucked Oxford hem aligned to the existing `bottom-chinos`. It uses top z-index 16, above chinos at 14. Pair it with the chinos so the khaki belt loops sit over matching fabric.

`smart-casual-v2` uses that Oxford layer and keeps the original Smart Casual selection of shoes, chinos, hair, short mustache, stubble, and clear glasses.

`mustache-medium-v2` keeps the curled profile and brings the tips to the mouth corners. It is a separate mustache choice at z-index 24. Existing preset IDs and group defaults are preserved.

- [Waist comparison on #1d1010 at native scale, 400% and site size](smart-casual-refinement/smart-casual-v2-tuck-proof.png)
- [Current and revised medium mustache at full-body size with face crops](smart-casual-refinement/mustache-medium-v2-proof.png)


## Round 7 refinements

The registry adds `base-v2` and `mustache-medium-v3` as alternate layers, plus split-specific Hawaiian and suit tops and a cleaned turtleneck collar. The `base-v2-r7.png` lab master has a distinct name from the earlier `base-v2.png` study. All five refreshed presets use the new base and mustache. The hero pair uses the split tops so layered and flattened delivery can share the exact garment artwork. Creative Director uses the cleaned turtleneck collar.

The resting seam is cleanest at **x = 500 at 2×** (about **46.7%** of the kit canvas). The 2× comparison finds 0 differing RGBA pixels through the head or in the shared upper neck core. The 1× PNG and lossless WebP match in the corresponding rectangles.

- [Split comparison at x = 535, 500 and 470](hero-seam-proof.png)
- [Centered full-body, face and collar comparison](hero-split-v2-proof.png)
- [Original, v2 and v3 mustache comparison](mustache-medium-v3-proof.png)
- [Base and outfit collar comparison](base-v2-collar-proof.png)
- [400% edge crops on warm dark](r7-edges-400-warm.png) and [black](r7-edges-400-black.png)

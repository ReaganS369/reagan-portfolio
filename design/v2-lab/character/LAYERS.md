# Modular hero layers

The raster system uses the approved Round 2 Hawaiian pose as its common registration master. Every layer master is a transparent 1070 × 3618 PNG with origin (0, 0). Both WebP tiers use that whole canvas, so the UI can stack them without per-layer offsets. The site registry is `public/v2-assets/character/layers/index.json`.

[Every outfit and facial-hair combination](layers-combinations.jpg) · [Default outfit cutouts](layers-outfit-preview.jpg) · [Glasses and blink verification](layers-eyewear-blink-review.jpg)

## Stack and defaults

| zIndex | Group | Layer | Default |
| --- | --- | --- | --- |
| 10 | body | `base-body` | Yes |
| 15 | outfit | One of `outfit-hawaiian`, `outfit-jacket`, `outfit-hoodie`, `outfit-studio-tee`, `outfit-blazer` | Hawaiian |
| 20 | head | `base-head` | Yes |
| 30 | hair | `hair` | Yes |
| 35 | blink | `eyes-closed` | Off |
| 38 | facialHair | One of `facial-hair-mustache-goatee`, `facial-hair-mustache`, `facial-hair-stubble`, `facial-hair-none` | Mustache and goatee |
| 40 | glasses | `glasses` | Yes |

Use one outfit and one facial-hair style at a time. The `none` layer is deliberately transparent. Any of the four facial-hair styles can be combined with each of the five tops. Stacking two outfits or two facial-hair styles at rest creates duplicate edges. For an outfit transition, crossfade the two garment layers over the opaque undershirt or crossfade the matching flattened composites.

## Construction and fit

- The arms, hands, lower body and pose come from the approved Hawaiian source. The neutral warm-black undershirt fills the same shoulder and upper-arm footprint. The original shorts and sandals stay fixed.
- The Hawaiian overlay uses the actual shirt pixels. The standing-collar leather jacket adapts the original design into rolled sleeves to fit the common upper arms. The charcoal zip hoodie, marked studio tee, and cocoa blazer are new tops fitted to the same pose. The black undershirt shows in open necklines, including the floral shirt. The jacket and blazer share the base shorts and sandals.
- The face and ears use the same framing. The area behind the glasses is a localized reconstruction and the glasses have matched, separate rims and lens shading. The selected face styling does not move the mouth or eyes. The three facial-hair overlays are cut from the Round 2 retouches.
- The blink inherits the Round 2 Hawaiian eyelids with a small exposure adjustment for the glasses-free base. It occupies the same eye rectangle, (372, 478, 318, 110) at 2×, inside the full-canvas layer. It sits below the glasses and can be used with them on or off. The full-canvas `eyes-closed` state needs no positioning at runtime.
- The head/neck and hairline assemblies use overlapping cut lines. Most garment joins use about 3–4 px of underpaint at 2×. The neutral body remains opaque under the garment at the shoulder and hem. Thin original antialiasing and a few baked-in hair-tip edges remain visible on close inspection. The contact sheets include the cuffs, collar, and hem on the warm background.
- The hair is independently selectable. For motion, keep the attachment at the hairline and move just the tips by roughly 1–2 px. Larger movement would need additional painted underlap and a rig. A full turn would need additional authored views.

## Delivery and switching

`index.json` lists the default 1× file alongside both size variants, plus label, group, stacking order, and default flag. Paths are relative to its own folder. Give all layer instances the same rendered dimensions and object position. Layers in a crossfade should retain the same resolution tier.

The five `composite-<outfit>.png` masters and WebP exports are flattened from the exact default layer stack. Each has a 27 × 90 placeholder. Show the Hawaiian composite first, then enable raster-layer switching after the relevant assets have decoded. Fetch only the selected outfit and facial-hair style on a slow connection. The flattened 1× paths keep the simple outfit-only UI available without waiting for the layer stack.

**Recommendation:** use the raster layers for wardrobe switching, with Hawaiian, the current mustache and goatee, and glasses as the default. Keep the single flattened portrait as the initial paint and fallback. The existing smooth vector concept is the better starting point if the site later needs large head turns, brow poses, independently deforming hair, or a heavily animated 2D character.

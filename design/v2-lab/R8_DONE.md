# Round 8 done

[Base and wardrobe proof](character/kit/base-v3-proof.png) · [20-pair hero proof](character/kit/hero-pairs-proof.png)

`base-v3` removes the grey tee and keeps the grey shorts and pocket pose. The torso has a slim build with softened chest and abdominal shading. `base-v3-hands` adds an optional wardrobe base with relaxed, fully visible hands and short charcoal boxer briefs. All 13 existing tops were checked on `base-v3`. The wardrobe proof identifies the versions used after the coverage repairs.

## Head pixel diff

Both bases match `base-v2` with **0 differing RGBA pixels** across the full head region, including the scalp, ears, face and chin. The 2× check compared all 833,530 pixels in x = 0–1069 and y = 0–778. The 1× PNG and WebP each matched across all 208,115 pixels in x = 0–534 and y = 0–388. On the primary 2× base, the entire canvas from y = 1932 down also matched exactly. The shoulder and cuff transitions and the previously covered portion of the waistband were composited to join the original limbs and shorts.

## Pair checks

All 20 combinations have a clean neckline join at the resting x = 500 seam. Each fitted top reaches opacity on row 1036 across x = 470–530 and provides continuous fabric coverage through y = 1810 in that strip. The matrix records the visual result at rest. Samples at x = 470 and x = 530 were also inspected during fitting.

| Casual top | Open-collar suit | Turtleneck blazer | Cocoa blazer | Suit with tie |
| --- | --- | --- | --- | --- |
| Hawaiian | Clean | Clean | Clean | Clean |
| Leather jacket | Clean | Clean | Clean | Clean |
| Hoodie | Clean | Clean | Clean | Clean |
| Studio tee | Clean | Clean | Clean | Clean |
| Dress shirt | Clean | Clean | Clean | Clean |

## Remaining limitations

- The 400% review used both `#1d1010` and `#000`. Small warm marks survive at a few source fabric edges, especially the studio tee cuffs and some original undershirt neck trim. The original grey shorts also retain a bright hem rim. The offset-tie hero top has a thin skin edge along part of the outer right sleeve below the proof grid crop.
- The hero tops are shaped for the split. In a full-width view, the closures and lapels can read off-center. The hands-visible alternate uses a different wrist and hand silhouette. The coverage audit used the primary `base-v3`.
- Older lab files already occupied four master filenames. Their Round 8 masters use the `-r8` suffix, with the registered public names shown below.

## Delivered files

KB uses 1,000 bytes.

| File | Pixels | KB |
| --- | ---: | ---: |
| `design/v2-lab/R8_DONE.md` | — | 9.3 |
| `design/v2-lab/character/kit/base-v3-hands.png` | 1070 × 3618 | 1,786.1 |
| `design/v2-lab/character/kit/base-v3-proof.png` | 2384 × 2622 | 2,365.8 |
| `design/v2-lab/character/kit/base-v3-r8.png` | 1070 × 3618 | 1,549.3 |
| `design/v2-lab/character/kit/hero-pairs-proof.png` | 2076 × 3450 | 2,056.3 |
| `design/v2-lab/character/kit/top-blazer-hero-v2.png` | 1070 × 3618 | 712.5 |
| `design/v2-lab/character/kit/top-blazer-v3.png` | 1070 × 3618 | 807.2 |
| `design/v2-lab/character/kit/top-dress-shirt-hero-v2.png` | 1070 × 3618 | 837.4 |
| `design/v2-lab/character/kit/top-hawaiian-hero-v3.png` | 1070 × 3618 | 1,053.6 |
| `design/v2-lab/character/kit/top-hoodie-hero-v2.png` | 1070 × 3618 | 857.4 |
| `design/v2-lab/character/kit/top-hoodie-v3.png` | 1070 × 3618 | 899.5 |
| `design/v2-lab/character/kit/top-leather-jacket-hero-v2.png` | 1070 × 3618 | 715.1 |
| `design/v2-lab/character/kit/top-leather-jacket-v3.png` | 1070 × 3618 | 704.5 |
| `design/v2-lab/character/kit/top-studio-tee-hero-v2.png` | 1070 × 3618 | 473.1 |
| `design/v2-lab/character/kit/top-studio-tee-v3.png` | 1070 × 3618 | 436.3 |
| `design/v2-lab/character/kit/top-suit-open-hero-v2.png` | 1070 × 3618 | 725.4 |
| `design/v2-lab/character/kit/top-suit-open-v3-r8.png` | 1070 × 3618 | 810.4 |
| `design/v2-lab/character/kit/top-suit-tie-hero-v3.png` | 1070 × 3618 | 848.3 |
| `design/v2-lab/character/kit/top-suit-tie-v3-r8.png` | 1070 × 3618 | 831.3 |
| `design/v2-lab/character/kit/top-turtleneck-blazer-collar-v3.png` | 1070 × 3618 | 1,026.5 |
| `design/v2-lab/character/kit/top-turtleneck-blazer-hero-v2.png` | 1070 × 3618 | 858.7 |
| `design/v2-lab/character/kit/top-turtleneck-blazer-v3-r8.png` | 1070 × 3618 | 882.9 |
| `public/v2-assets/character/kit/base-v3-1x.webp` | 535 × 1809 | 351.8 |
| `public/v2-assets/character/kit/base-v3-2x.webp` | 1070 × 3618 | 1,002.7 |
| `public/v2-assets/character/kit/base-v3-hands-1x.webp` | 535 × 1809 | 400.1 |
| `public/v2-assets/character/kit/base-v3-hands-2x.webp` | 1070 × 3618 | 1,149.7 |
| `public/v2-assets/character/kit/base-v3-hands.png` | 535 × 1809 | 584.4 |
| `public/v2-assets/character/kit/base-v3.png` | 535 × 1809 | 520.9 |
| `public/v2-assets/character/kit/index.json` | — | 28.4 |
| `public/v2-assets/character/kit/top-blazer-hero-v2-1x.webp` | 535 × 1809 | 153.3 |
| `public/v2-assets/character/kit/top-blazer-hero-v2-2x.webp` | 1070 × 3618 | 450.6 |
| `public/v2-assets/character/kit/top-blazer-hero-v2.png` | 535 × 1809 | 233.4 |
| `public/v2-assets/character/kit/top-blazer-v3-1x.webp` | 535 × 1809 | 171.2 |
| `public/v2-assets/character/kit/top-blazer-v3-2x.webp` | 1070 × 3618 | 508.0 |
| `public/v2-assets/character/kit/top-blazer-v3.png` | 535 × 1809 | 258.0 |
| `public/v2-assets/character/kit/top-dress-shirt-hero-v2-1x.webp` | 535 × 1809 | 170.8 |
| `public/v2-assets/character/kit/top-dress-shirt-hero-v2-2x.webp` | 1070 × 3618 | 512.7 |
| `public/v2-assets/character/kit/top-dress-shirt-hero-v2.png` | 535 × 1809 | 263.3 |
| `public/v2-assets/character/kit/top-hawaiian-hero-v3-1x.webp` | 535 × 1809 | 243.7 |
| `public/v2-assets/character/kit/top-hawaiian-hero-v3-2x.webp` | 1070 × 3618 | 685.6 |
| `public/v2-assets/character/kit/top-hawaiian-hero-v3.png` | 535 × 1809 | 347.4 |
| `public/v2-assets/character/kit/top-hoodie-hero-v2-1x.webp` | 535 × 1809 | 167.8 |
| `public/v2-assets/character/kit/top-hoodie-hero-v2-2x.webp` | 1070 × 3618 | 529.2 |
| `public/v2-assets/character/kit/top-hoodie-hero-v2.png` | 535 × 1809 | 262.6 |
| `public/v2-assets/character/kit/top-hoodie-v3-1x.webp` | 535 × 1809 | 175.2 |
| `public/v2-assets/character/kit/top-hoodie-v3-2x.webp` | 1070 × 3618 | 549.8 |
| `public/v2-assets/character/kit/top-hoodie-v3.png` | 535 × 1809 | 271.7 |
| `public/v2-assets/character/kit/top-leather-jacket-hero-v2-1x.webp` | 535 × 1809 | 158.3 |
| `public/v2-assets/character/kit/top-leather-jacket-hero-v2-2x.webp` | 1070 × 3618 | 420.4 |
| `public/v2-assets/character/kit/top-leather-jacket-hero-v2.png` | 535 × 1809 | 248.8 |
| `public/v2-assets/character/kit/top-leather-jacket-v3-1x.webp` | 535 × 1809 | 159.6 |
| `public/v2-assets/character/kit/top-leather-jacket-v3-2x.webp` | 1070 × 3618 | 412.7 |
| `public/v2-assets/character/kit/top-leather-jacket-v3.png` | 535 × 1809 | 251.4 |
| `public/v2-assets/character/kit/top-studio-tee-hero-v2-1x.webp` | 535 × 1809 | 127.0 |
| `public/v2-assets/character/kit/top-studio-tee-hero-v2-2x.webp` | 1070 × 3618 | 292.4 |
| `public/v2-assets/character/kit/top-studio-tee-hero-v2.png` | 535 × 1809 | 189.8 |
| `public/v2-assets/character/kit/top-studio-tee-v3-1x.webp` | 535 × 1809 | 124.4 |
| `public/v2-assets/character/kit/top-studio-tee-v3-2x.webp` | 1070 × 3618 | 266.4 |
| `public/v2-assets/character/kit/top-studio-tee-v3.png` | 535 × 1809 | 188.1 |
| `public/v2-assets/character/kit/top-suit-open-hero-v2-1x.webp` | 535 × 1809 | 157.6 |
| `public/v2-assets/character/kit/top-suit-open-hero-v2-2x.webp` | 1070 × 3618 | 447.4 |
| `public/v2-assets/character/kit/top-suit-open-hero-v2.png` | 535 × 1809 | 243.1 |
| `public/v2-assets/character/kit/top-suit-open-v3-1x.webp` | 535 × 1809 | 177.5 |
| `public/v2-assets/character/kit/top-suit-open-v3-2x.webp` | 1070 × 3618 | 500.8 |
| `public/v2-assets/character/kit/top-suit-open-v3.png` | 535 × 1809 | 268.4 |
| `public/v2-assets/character/kit/top-suit-tie-hero-v3-1x.webp` | 535 × 1809 | 157.8 |
| `public/v2-assets/character/kit/top-suit-tie-hero-v3-2x.webp` | 1070 × 3618 | 512.9 |
| `public/v2-assets/character/kit/top-suit-tie-hero-v3.png` | 535 × 1809 | 252.2 |
| `public/v2-assets/character/kit/top-suit-tie-v3-1x.webp` | 535 × 1809 | 176.2 |
| `public/v2-assets/character/kit/top-suit-tie-v3-2x.webp` | 1070 × 3618 | 499.9 |
| `public/v2-assets/character/kit/top-suit-tie-v3.png` | 535 × 1809 | 267.9 |
| `public/v2-assets/character/kit/top-turtleneck-blazer-collar-v3-1x.webp` | 535 × 1809 | 178.1 |
| `public/v2-assets/character/kit/top-turtleneck-blazer-collar-v3-2x.webp` | 1070 × 3618 | 651.3 |
| `public/v2-assets/character/kit/top-turtleneck-blazer-collar-v3.png` | 535 × 1809 | 281.4 |
| `public/v2-assets/character/kit/top-turtleneck-blazer-hero-v2-1x.webp` | 535 × 1809 | 158.7 |
| `public/v2-assets/character/kit/top-turtleneck-blazer-hero-v2-2x.webp` | 1070 × 3618 | 519.5 |
| `public/v2-assets/character/kit/top-turtleneck-blazer-hero-v2.png` | 535 × 1809 | 253.3 |
| `public/v2-assets/character/kit/top-turtleneck-blazer-v3-1x.webp` | 535 × 1809 | 178.1 |
| `public/v2-assets/character/kit/top-turtleneck-blazer-v3-2x.webp` | 1070 × 3618 | 540.6 |
| `public/v2-assets/character/kit/top-turtleneck-blazer-v3.png` | 535 × 1809 | 273.3 |

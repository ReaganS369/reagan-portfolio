# Hero cutout alignment

The approved masters for integration are `hero-hawaiian-clean-master-v3.png` and `hero-jacket-clean-master-v3.png`. The requested unversioned masters and intermediate v2 matte trials are retained as comparison files. Both approved masters are 1070 × 3618 RGBA, exactly 2× the supplied frames.

The masters use the original pixels with edge color decontamination, selective suppression of residual neutral matte, and alpha-aware upscaling. There is no source recrop, repositioning, landmark warp, or regenerated face in these files. New micro-detail cannot be recovered from the 535 px originals.

I downsampled each master to 535 × 1809 and compared thresholded alpha bounds at 50% coverage within fixed height bands. Each delta below is for [left, top, right, bottom] and is in original pixels.

| Region | Source y range | Hawaiian delta | Jacket delta |
| --- | --- | --- | --- |
| Hair / upper head | 10–169 | 0, 0, 0, 0 | +1, +1, −1, 0 |
| Head at glasses height | 245–308 | 0, 0, 0, 0 | +2, 0, 0, 0 |
| Shoulders | 470–599 | 0, 0, 0, 0 | +1, 0, 0, 0 |

The opacity change at the left of the jacket glasses-height band is outer hair, with no shift to the glasses. The comparison crop around both lenses changed by a mean of 0.33 gray levels out of 255 for Hawaiian and 0.20 for Jacket after downsampling, consistent with resampling noise from the same framing. All measured bounds are within 2 px.

Review `*-proof-dark-v3.jpg` and `*-proof-black-v3.jpg` for the full composites and `*-hair-400-*-v3.jpg` for the 400% crops. The continuous light outline is gone on both backgrounds. A few very fine edge pixels still show the source’s baked-in texture at 400%, especially around isolated hair tips and beneath the ears.

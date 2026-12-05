# Hero blink placement

Both outfits use the same rectangle relative to the top-left corner of the full transparent character canvas.

| Outfit | Asset | 1× (x, y, w, h) | 2× (x, y, w, h) | 2× payload |
| --- | --- | --- | --- | --- |
| Hawaiian | `character/hero-hawaiian-blink-patch.webp` | 186, 239, 159, 55 | 372, 478, 318, 110 | 9.1 KB |
| Jacket | `character/hero-jacket-blink-patch.webp` | 186, 239, 159, 55 | 372, 478, 318, 110 | 9.2 KB |

The single 318 × 110 transparent patch per outfit can be displayed at either size. Use a shared transform and the same crop as the underlying sprite. In the split outfit treatment, clip each patch to its corresponding half with the same seam as the neutral portrait. The two feathered masks conceal only the eyelids and nearby shading. The outside of the rectangle is pixel-identical between the v3 neutral and closed master. Keep the neutral image loaded continuously and apply the patch for roughly 120 ms, including both fades.

The full closed masters `hero-hawaiian-eyes-closed-master-v3.png` and `hero-jacket-eyes-closed-master-v3.png` use the shipped overlays. They are the registration references. The unversioned closed masters and the local eye-retouch comparison are useful for inspection.

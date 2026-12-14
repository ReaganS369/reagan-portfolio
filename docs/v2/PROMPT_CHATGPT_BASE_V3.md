# ChatGPT — base-v3 (bare neck and chest)

Attach **one** of these as the reference image:
- `design/v2-lab/character/kit/base-v3-ref-upper.png` (1070 × 1400, head to waist) — recommended, easier for the model to hold the framing
- `design/v2-lab/character/kit/base-v3-ref-full.png` (1070 × 3618, full body)

Then paste the prompt below.

---

Edit this image. It is the base body of a stylised 3D cartoon character that clothing layers are stacked on, so the framing must not move.

**Change only one thing: remove the grey t-shirt.** Show his bare skin instead: neck, collarbones, shoulders, upper chest and torso, with the arms exactly where they are now (relaxed, hands in pockets). He is slim, matching the neck and arms already in the image. The skin tone, lighting direction and soft 3D render style must match his face and arms exactly. Keep it plain and simple: no chest hair, tattoos, necklace or strong muscle definition.

Keep **everything else identical**:
- the same canvas size, same scale, same position of every body part (the head, shoulders, arms and waist must land on the same pixels as in the reference);
- the head untouched: bald scalp, eyebrows, eyes, nose, mouth and ears exactly as they are (hair, glasses and facial hair are separate layers added later);
- the grey shorts and legs as they are, if they are in the image;
- the pose, the camera angle and the lighting.

Background: plain flat pure white `#ffffff`, no shadow, no floor, no gradient.

Output one image at the same size as the reference. Do not crop, zoom, re-centre or add anything.

---

## What happens next (Claude)

Save the result anywhere in `design/v2-lab/character/kit/` (e.g. `base-v3-raw.png`). Claude then:
1. keys out the white background and aligns the image to `base-v2` (it scales and nudges it if the model drifted);
2. takes **only the neck down** from the new image and keeps the head from `base-v2`, so the face stays pixel-identical across the hero seam;
3. registers it as `base-v3` in `public/v2-assets/character/kit/index.json` and checks every top over it for leftover gaps.

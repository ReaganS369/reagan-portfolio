# Brief for Codex: Hawaiian paper-doll kit, attempt 2

Read this whole brief before you generate anything. The last attempt failed every registration check (see `FILES.txt`). This attempt is accepted only when the self-check in section 10 prints `RESULT: PASS`.

Rules that also apply: `docs/v2/CHARACTER_ASSET_RULES.md` and `docs/v2/CHARACTER_LAYER_PROMPTS.md` (its per-layer prompt blocks). Where they disagree with this brief, this brief wins.

## 1. What went wrong last time (don't repeat it)

1. All 17 layers came back at 724 × 2172 instead of 1070 × 3618.
2. Layers drifted 15–163 px from the anchor, which left gaps at the wrists and feet.
3. The sandals were a separate shape floating below bare feet.
4. The shadow layers went up to 250/255 alpha. The limit is 114.
5. The face, hair and beard shapes drifted from the anchor.
6. The anchor still had its white photo background.

## 2. Canvas: 1070 × 3618 RGBA, no exceptions

1. Every layer PNG is exactly **1070 × 3618**, mode **RGBA**, origin top-left, the same canvas as the anchor.
2. A file of any other size is **rejected and regenerated**. Never resize, rescale, crop, pad or map a wrong-size output onto the canvas. A resized layer fails even if it looks right.
3. If the generator keeps returning another size, stop and report it. Don't deliver a kit of converted files.

## 3. The anchor: transparent and fixed

1. `anchor.png` is the reference only. It never ships, and none of its pixels go into a layer.
2. Before generating anything, make the anchor **transparent**: alpha 0 on everything that isn't the character. No white rectangle, no white fringe. The character's own pixels stay unchanged and in the same place (fit to 1070 × 2231 at y = 693, as now).
3. Removing the background from the anchor is allowed because the anchor is never shown. Removing a background from a *layer* is not (section 7).
4. Use the transparent anchor for every request and for the self-check. Keep the original as `anchor-source.png`.

## 4. Layer list and z-order

The groups and z values come from `design/v2-lab/character/kit/KIT.md`: base 10, shoes 12, bottom 14, top 16, hair 20, mustache 24, beard 25, eyewear 30. Back parts sit below the base. Body parts and shadows are steps inside their group. Stack back to front in this order, with no offsets:

| # | File | Group (KIT.md z) | Holds |
|---:|---|---|---|
| 01 | `01-top-hawaiian-back.png` | top, back (below base) | inner collar behind the neck, back yoke, shirt interior seen through the open front |
| 02 | `02-bottom-shorts-yellow-back.png` | bottom, back (below base) | dark pocket interiors, inner back waistband |
| 03 | `03-body-legs.png` | base 10 | stomach, waist, grey briefs, legs, bare feet |
| 04 | `04-body-head.png` | base 10 | bald head, ears, clean-shaven face, neck, chest to the 2nd-button V |
| 05 | `05-body-hand-l-back.png` | base 10 | viewer-left hand inside the pocket |
| 06 | `06-body-hand-r-back.png` | base 10 | viewer-right hand inside the pocket |
| 07 | `07-body-arm-l.png` | base 10 | viewer-left shoulder cap to wrist |
| 08 | `08-body-arm-r.png` | base 10 | viewer-right shoulder cap to wrist |
| 09 | `09-shoes-sandals-yellow.png` | shoes 12 | yellow flip-flops **on the feet** (section 6) |
| 10 | `10-bottom-shorts-yellow.png` | bottom 14 | shorts front, pocket lips over the wrists |
| 11 | `11-bottom-shorts-yellow-shadow.png` | bottom 14, shadow | hem shadow on the thighs, pocket-lip shadow on the wrists |
| 12 | `12-top-hawaiian.png` | top 16 | shirt front, sleeves, front collar, hem over the waistband |
| 13 | `13-top-hawaiian-shadow.png` | top 16, shadow | collar on the neck, sleeves on the arms, hem on the shorts |
| 14 | `14-hair-wild.png` | hair 20 | full hair volume |
| 15 | `15-mustache-curled.png` | mustache 24 | mustache only |
| 16 | `16-beard-goatee.png` | beard 25 | goatee only |
| 17 | `17-eyewear-round.png` | eyewear 30 | frames opaque, lenses about 20% alpha |

This order differs from the last attempt: the shoes now sit below the shorts (09), and the hair below the mustache and beard (14–16), to match KIT.md. Use these exact file names, because the self-check looks for them.

## 5. Registration: within 3 px of the anchor

1. Generate every layer *in place* on the transparent anchor: same position, scale, angle, pose and perspective.
2. Each layer's visible pixels line up with the anchor within **3 px** in x and y. The self-check measures this for every layer.
3. A layer more than 3 px off is **regenerated**. You may move a whole layer as one unit only if every pixel stays unchanged. Never warp, stretch or nudge parts of a layer.
4. Where a layer sits under another, continue it about 50 px past the visible edge so the stack has no gaps. Check the wrists in the pocket openings, the neck inside the collar and the shoulders under the sleeves.

## 6. Shoes are drawn on the feet

1. Generate the flip-flops in place on the anchor's feet: soles under the feet, straps over the feet and between the toes, exactly as the anchor shows them.
2. The shoe layer holds only the sandal pixels that show. It is transparent where toes and feet show; those come from `03-body-legs`. The stack must look like the anchor's feet in their sandals.
3. No sandal below, beside or apart from the feet. No floor shadow.

## 7. Clean assets (CHARACTER_ASSET_RULES.md)

1. Generate every layer as that layer alone. Never generate the whole character and cut a part out.
2. No clipping or masking where a garment meets skin. No painting, healing, cloning, blurring or warping of visible pixels.
3. Opaque layers: alpha 255 inside, only a 1–2 px antialiased edge. No haze, halo, ghost strips or fringes.
4. Fix a defect by generating that layer again, never by hand.

## 8. Shadow layers: 114/255 alpha at most

1. `11-…-shadow.png` and `13-…-shadow.png` are **pure black** (RGB 0, 0, 0). Only the alpha varies.
2. Alpha is at most **114/255** (45%), with soft edges. Anything higher is rejected.
3. Shading inside a garment stays in the garment layer. The shadow layers hold only shadows cast onto other layers.

## 9. Identity: locked to the anchor

1. The face matches the anchor exactly: eyes, brows, nose, lips, ears, skin tone and proportions.
2. The hair silhouette, the curl of the mustache, the shape and length of the goatee, and the round frames and their size all match the anchor. No restyling, no "cleaner" version.
3. The self-check compares the head area of the stack with the anchor. If it fails, regenerate the layer that drifted (hair, beard, mustache, glasses or head).

## 10. Self-check: run it and report it before you call the kit done

Save the script below as `design/v2-lab/kit-hawaiian/kit_check.py` and run it from that folder with `python kit_check.py` (needs Pillow and numpy). It checks:

1. the anchor's size and its transparent background;
2. every layer's size and mode (1070 × 3618 RGBA);
3. the alpha maximum of each layer: shadows at most 114 and pure black, and no semi-transparent haze in opaque layers;
4. registration of each layer (best shift at most 3 px);
5. the stack against the anchor: gaps at most 500 px, spill at most 2000 px, and a mean RGB difference over the head area of at most 12.

It writes `check/stacked.png`, `check/diff.png` (magenta = gap, cyan = spill) and `check/report.txt`.

**Report it in `FILES.txt`:** paste `check/report.txt` in full, with its `RESULT` line, and list the layers you regenerated and how many times.

The kit is **done** only at `RESULT: PASS`. If any check fails, regenerate the failing layer and run the check again. Don't deliver a failing kit as "raw candidates".

```python
# kit_check.py: self-check for the Hawaiian paper-doll kit. Run from design/v2-lab/kit-hawaiian/.
# Usage: python kit_check.py   (needs Pillow + numpy). Writes check/stacked.png, check/diff.png, check/report.txt.
import os, sys
import numpy as np
from PIL import Image

W, H = 1070, 3618
SHADOW_MAX = 114
LAYERS = [  # back -> front; must match section 4 of the brief
    "01-top-hawaiian-back", "02-bottom-shorts-yellow-back", "03-body-legs", "04-body-head",
    "05-body-hand-l-back", "06-body-hand-r-back", "07-body-arm-l", "08-body-arm-r",
    "09-shoes-sandals-yellow", "10-bottom-shorts-yellow", "11-bottom-shorts-yellow-shadow",
    "12-top-hawaiian", "13-top-hawaiian-shadow", "14-hair-wild", "15-mustache-curled",
    "16-beard-goatee", "17-eyewear-round",
]
SHADOWS = {"11-bottom-shorts-yellow-shadow", "13-top-hawaiian-shadow"}
SEMI_OK = SHADOWS | {"17-eyewear-round"}
FACE = (330, 690, 740, 1250)  # x0, y0, x1, y1 on the anchor: face + hair + beard + glasses
out, fails = [], []

def load(name):
    im = Image.open(name)
    return im, (np.asarray(im.convert("RGBA")).astype(np.float32) if im.size == (W, H) else None)

def say(s, ok=True):
    out.append(("PASS " if ok else "FAIL ") + s)
    if not ok: fails.append(s)

# 1. anchor
anchor_im, anchor = load("anchor.png")
say(f"anchor size {anchor_im.size} mode {anchor_im.mode}", anchor is not None and anchor_im.mode == "RGBA")
if anchor is None: sys.exit("anchor is not 1070x3618")
aA = anchor[..., 3] > 0
border = np.concatenate([aA[0], aA[-1], aA[:, 0], aA[:, -1]])
say(f"anchor background transparent (opaque border pixels: {int(border.sum())})", border.sum() == 0)

# 2. sizes, alpha, colour of shadows
layers = {}
for n in LAYERS:
    f = n + ".png"
    if not os.path.exists(f):
        say(f"{f} missing", False); continue
    im, a = load(f)
    if a is None or im.mode != "RGBA":
        say(f"{f} size {im.size} mode {im.mode}: must be 1070x3618 RGBA (regenerate, never resize)", False); continue
    al = a[..., 3]
    amax = int(al.max())
    if n in SHADOWS:
        rgbmax = int(a[..., :3][al > 0].max()) if (al > 0).any() else 0
        say(f"{f} shadow alpha max {amax}/255 (limit {SHADOW_MAX}), rgb max {rgbmax} (must be 0)", amax <= SHADOW_MAX and rgbmax == 0)
    else:
        say(f"{f} size ok, alpha max {amax}", True)
        if n not in SEMI_OK:
            # semi-transparent pixels further than 2 px from the edge = haze / ghost pixels
            solid = al >= 250
            semi = (al > 0) & ~solid
            grow = np.zeros_like(semi)
            empty = al == 0
            for dy in range(-2, 3):
                for dx in range(-2, 3):
                    grow |= np.roll(np.roll(empty, dy, 0), dx, 1)
            stray = int((semi & ~grow).sum())
            say(f"{f} semi-transparent pixels away from the edge: {stray} (limit 0)", stray == 0)
    layers[n] = a

# 3. registration: best shift (within +-10 px) of each layer's visible pixels vs the anchor
def over(dst, src):
    sa = src[..., 3:4] / 255.0
    rgb = src[..., :3] * sa + dst[..., :3] * (1 - sa)
    al = sa[..., 0] * 255 + dst[..., 3] * (1 - sa[..., 0])
    return np.dstack([rgb, al])

if len(layers) == len(LAYERS):
    stack = np.zeros((H, W, 4), np.float32)
    owner = np.full((H, W), -1)
    for i, n in enumerate(LAYERS):
        stack = over(stack, layers[n])
        if n not in SEMI_OK:
            owner[layers[n][..., 3] >= 250] = i
    for i, n in enumerate(LAYERS):
        if n in SEMI_OK: continue
        vis = (owner == i) & aA
        if vis.sum() < 200:
            say(f"{n} visible pixels in stack: {int(vis.sum())}", True); continue
        ys, xs = np.where(vis)
        sel = np.random.default_rng(0).choice(len(ys), min(20000, len(ys)), replace=False)
        ys, xs = ys[sel], xs[sel]
        src = layers[n][ys, xs, :3]
        best = None
        for dy in range(-10, 11):
            for dx in range(-10, 11):
                yy, xx = np.clip(ys + dy, 0, H - 1), np.clip(xs + dx, 0, W - 1)
                e = np.abs(anchor[yy, xx, :3] - src).mean()
                if best is None or e < best[0]: best = (e, dx, dy)
        e, dx, dy = best
        say(f"{n} best shift dx={dx} dy={dy} (limit 3 px), mean RGB error {e:.1f}", abs(dx) <= 3 and abs(dy) <= 3)
    # 4. gaps / spill / identity
    sA = stack[..., 3] > 127
    gaps = aA & ~sA
    spill = sA & ~aA
    say(f"gaps (anchor opaque, stack empty): {int(gaps.sum())} px (limit 500)", gaps.sum() <= 500)
    say(f"spill (stack opaque, anchor empty): {int(spill.sum())} px (limit 2000)", spill.sum() <= 2000)
    x0, y0, x1, y1 = FACE
    m = aA[y0:y1, x0:x1]
    fd = np.abs(stack[y0:y1, x0:x1, :3] - anchor[y0:y1, x0:x1, :3])[m].mean()
    say(f"face/hair/beard/glasses mean RGB diff {fd:.1f} (limit 12)", fd <= 12)
    os.makedirs("check", exist_ok=True)
    Image.fromarray(stack.clip(0, 255).astype(np.uint8), "RGBA").save("check/stacked.png")
    diff = np.abs(stack[..., :3] - anchor[..., :3]).max(-1)
    vis = np.dstack([diff, diff, diff]).clip(0, 255).astype(np.uint8)
    vis[gaps] = (255, 0, 255); vis[spill] = (0, 255, 255)
    Image.fromarray(vis).save("check/diff.png")
else:
    say("stack/diff skipped: not every layer passed the size check", False)

with open("check_report.txt" if not os.path.isdir("check") else "check/report.txt", "w") as fh:
    fh.write("\n".join(out) + f"\n\nRESULT: {'PASS' if not fails else 'FAIL'} ({len(fails)} failing checks)\n")
print("\n".join(out)); print(f"\nRESULT: {'PASS' if not fails else 'FAIL'} ({len(fails)} failing checks)")
sys.exit(1 if fails else 0)
```

## 11. Deliverables

1. `anchor.png` (transparent) and `anchor-source.png` (the original).
2. The 17 layer PNGs, named as in section 4, all 1070 × 3618 RGBA.
3. `kit_check.py`, `check/stacked.png`, `check/diff.png` and `check/report.txt`.
4. `FILES.txt` with the report from section 10.
5. Move last attempt's files and the `attempt-*` folders into `old-attempt-1/`. Don't delete them.

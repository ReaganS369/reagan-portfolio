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

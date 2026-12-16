# Avatar regeneration: Nano Banana Pro prompts (v3, 2026-12-15)

Copy-paste prompts for the **Gemini app** (Nano Banana Pro), run by hand on the phone. One block = one message. Nothing here touches the site.

Goal: one clean version of his MASTER image (pack 04, only the ears changed), made in **4 priorities**:
1. **Two full characters**: the 2 main looks, **F0** formal (exactly image 04) and **C0** casual (exactly image 03's outfit). Nothing else until they look right.
2. **Layers of those 2 main looks** for the homepage hero (2D), in the same pocket pose: body pieces, hair, the default mustache, glasses, F0 clothes and C0 clothes.
3. **One A-pose turnaround** (4 separate views) of F0, as a test for the 3D body.
4. **Variants**: 5 more mustaches, 3 sunglasses, and 6 new outfit combos (F1–F3, C1–C3), each as a full look plus its clothing layers.

Every prompt below is written out in full, ready to paste. The same prompts are in the pack's `chats/` text files, one file per chat.

Every image is generated on a **flat solid key colour** (chroma green, or magenta for anything with green in it) and made transparent on the PC.

Rules that still apply: [../v2/CHARACTER_ASSET_RULES.md](../v2/CHARACTER_ASSET_RULES.md) (every layer generated clean, nothing visible cut out or retouched).

---

## 0. Before you start

### The files (the reference pack, on your phone)

Attach them in this order every time, so the image number in a chat = the file number.

| # | File | What it's for |
|---|---|---|
| 01 | `01-ears-only-base-v7.png` | **ears only** (shape to copy, a bit smaller, subtly pointed) |
| 02 | `02-turnaround-body.png` | **body guide only**: the slim, straight August sheet (front, side, back). Follow its overall proportions loosely, never exactly; where it differs from 04 or 03, they win. Never its face or hair. |
| 03 | `03-original-casual-white-bg.png` | **casual outfit and body hair only** (shirt, shorts, sandals; more hair on the legs, light on arms, hands, chest). Never its face, hair style, glasses or mustache. Its mustache has defects. Ignore it completely; use 03 only for the outfit and body hair. |
| 04 | `04-original-formal-white-bg.png` | **MASTER image**: copy exactly (face, hair, glasses, mustache + goatee, outfit, proportions, stance); only the ears change |
| 05 | `05-face-main-formal.png` | close-up of 04's face, for detail |
| 06 | `06-mustache-ori-long.png` | mustache option: original long, curled, joined to the goatee (**default**). Mustache shape only. |
| 07 | `07-mustache-1-short-stubble.png` | mustache option: short stubble. Mustache shape only. |
| 08 | `08-mustache-0-clean-shave.png` | mustache option: clean shave. Mustache shape only. |

Notes on the references:
- 04 is the master; everything else only adds one thing to it.
- 02's face and hair are **not** his. Gemini follows only its overall body proportions, loosely, adjusted to match 04 and 03.
- 03's face is **not** the master face. Gemini takes only the casual outfit and the body hair from it. Its mustache has defects. Ignore it completely; use 03 only for the outfit and body hair.
- 06–08: MUSTACHE SHAPE ONLY. Ignore everything else in these crops, including the defects around the cheeks and edges (jagged halo, grey or white smears).
- 01 is a cut-out with a grey background and rough edges. Only the ear shape counts.

### Gemini settings
- Pick the **Thinking / Pro** model and the **Create images** tool (that is Nano Banana Pro).
- Always **download** the full image (⋮ → Download). Never screenshot.
- Gemini may add a small sparkle mark bottom-right. Every prompt keeps a wide margin, so it never touches the character.

### Backgrounds: chroma green or magenta
Nano Banana Pro can't output real transparency: asked for "transparent", it paints a fake checkerboard into the picture. So every image is generated on a **flat solid key colour**, named in every prompt:
- **CHROMA GREEN #00FF00** for everything by default;
- **MAGENTA #FF00FF** for anything with green in it. C0's Hawaiian shirt has green leaves, so **1b and every C0 layer** go on magenta. None of the 6 Priority 4 combos, mustaches or sunglasses has green, so they all go on green.

Always flat: no shadow, no gradient, no floor.

**After generating:** the background colour is removed on the PC (tell Claude "process the Gemini kit"), which makes the final transparent PNG. Nobody paints or erases visible pixels (see the asset rules).

### Save generations (they're limited)
1. Each image's background colour is fixed in advance (listed above and in every prompt). Never ask for a different one.
2. Generate **Priority 1 first** and check it before anything else.
3. Every later image uses the approved Priority 1 images as references (in Chat 1 they're already in the chat; in every later chat attach `p1a-formal-full.png`), so nothing drifts.
4. Don't regenerate anything already approved. Fix small issues with a one-line edit ("the collar is cut flat; give it a real collar, change nothing else"), not a full redo.

### Chats
- **Chat 1**: Priority 1 and Priority 2 (the 2 main looks and their layers).
- **Chat 2**: Priority 3 (the F0 turnaround).
- **Chat 3**: Priority 4a + 4b (mustache variants and sunglasses).
- **Chats 4–9**: Priority 4c, one fresh chat per outfit combo (F1, F2, F3, C1, C2, C3), so a long chat never drifts.

Every chat after Chat 1 starts the same way: the identity lock, then attach your approved `p1a-formal-full.png` as **image 9** and say "Image 9 is 1a, the approved formal look. Use it as the base."

---

## The identity lock (paste as the FIRST message of each chat)

Attach in this exact order: **01, 02, 03, 04, 05, 06, 07, 08**. Then paste:

```
These 8 images show ONE character, called REAGAN.

Who he is (this describes image 4, it changes nothing in it):
REAGAN, about 25:
- small ears (like image 1);
- a long neck that leans forward and is slightly curved, as in image 2's side view. This is his signature: keep it;
- slim, not muscular;
- normal skin with a slight reddish warmth, copied exactly from image 4, not too white;
- lazy, heavy-lidded sleepy eyes;
- round glasses with a slight smoky tint, with his eyes still visible through them;
- mood: lazy, dull, low-energy, never bright or cheerful.

Each image has one job.

Image 4 = the MASTER image. Everything in it is carefully measured: copy it exactly (face, hair, glasses, mustache and goatee, outfit, proportions, stance). The ONLY change is the ears, which are replaced with the ears from image 1.

Image 5 = a close-up of image 4's face, for detail. Same face as image 4.

Image 1 = EARS ONLY. In every image you make, replace his current ears with these: same shape, slightly smaller, subtly pointed at the top. Copy nothing else from image 1; ignore its grey background and edges.

Image 3 = CASUAL OUTFIT and BODY HAIR only. Copy the shirt, shorts and sandals, and the body hair pattern: more hair on the legs (as shown), light hair on the arms, hands and chest. Never copy the face, hair style, glasses or mustache from image 3. Its mustache has defects. Ignore it completely; use image 3 only for the outfit and body hair.

Image 2 = BODY GUIDE only. Follow its overall proportions loosely; don't copy it exactly. Where it differs from image 4 (the master) or image 3, those win: adjust the body to match images 4 and 3. NEVER copy its face, ears, hair or facial hair.

BODY: keep image 2's signature: the slouch, the long forward-bending neck and how he stands. Proportions can shift slightly to match image 4, so it doesn't have to be exact. Never make him a fit, muscular, sharp or bright-looking guy. FRONT view = image 4 exactly. SIDE and BACK views (image 4 doesn't show them) = follow image 2 as closely as possible, adjusting only slightly so he stays the same person as image 4.

Images 6, 7, 8 = MUSTACHE OPTIONS, MUSTACHE SHAPE ONLY. Ignore everything else in these crops, including the defects around the cheeks and edges (jagged halo, grey or white smears). Default is image 6: his original long black mustache with curled tips, at its original size, JOINED at both mouth corners to the pointed black goatee, one continuous shape, no gap of bare skin. Use 7 (short stubble) or 8 (clean shave) only when I ask.

Keep a natural hairline with fine baby hairs, hair growing from the scalp, never a wig edge. Stylised 3D animated-film look, soft studio light from the front-left.
Reply "locked" and wait.
```

---

## Priority 1: two full characters (Chat 1)

Make these first. Nothing else until both look right: every layer is split from them.

### 1a. Formal full (F0)

Attach: nothing new (the lock images are already in the chat).

```
Make REAGAN full body, FRONT view: image 4 EXACTLY, in its pocket pose and its exact outfit. Same face, hair, glasses, mustache and goatee, proportions, stance and every detail; image 5 for face detail.
The ONLY change: his ears are replaced with the ears from image 1 (slightly smaller, subtly pointed at the top).
Whole body visible, head to toe, centred, 8% empty margin on every side. Portrait 9:16.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor. No text. Crisp, no blur.
```

Check: is it image 4 with only the ears changed? If not, one fix per message ("the face changed; put back image 4's face exactly, change nothing else"). Save as `p1a-formal-full.png`.

### 1b. Casual full (C0)

```
Make the EXACT same character as your last image (1a): same face, hair, glasses, mustache and goatee, body, pose, position, scale, framing and every detail.
The ONLY change is the outfit: image 3's outfit EXACTLY (its shirt, shorts and flip-flops), with a full collar round the neck and a clean straight hem. Hands stay in the pockets.
Body hair like image 3 where skin shows: more on the legs, light on the arms and hands. Take nothing else from image 3 (not its face, hair, glasses or mustache).
Flat solid MAGENTA #FF00FF background: no shadow, no gradient, no floor. (The shirt has green leaves.) No text. Crisp, no blur.
```

Save as `p1b-casual-full.png`.

---

## Priority 2: layers of the 2 main looks (Chat 1)

Split 1a (F0) and 1b (C0) into layers, in the same pocket pose. It's only a layer setup, nothing redesigned. Only these two looks are layered here; the variants are in Priority 4.

**Merge check: ALL Priority 2 pieces stacked must look EXACTLY like 1a (formal) and 1b (casual).** Nothing added, nothing missing, no gap, no seam.

Boss's split (drawn on the casual full image):
- **head + neck + torso** (red): head, neck and chest down through the open-collar V, plus the small plain shorts;
- **each arm** (blue): from the shoulder down to the hand in the pocket;
- **each leg** (green): from the waist down to the foot.

The body comes in these 5 pieces, and every garment is split the same way so its parts move with their body piece: **sleeves go with the arms, trouser and short legs go with the legs, the garment's body goes with the torso.** Each part is still a FRONT layer (with the shadow it casts) and a BACK layer.

### Layer rules (paste once, before the first layer)

```
Now I'll ask for LAYERS of image 1a (formal) and image 1b (casual). Rules for every layer:
- Same canvas size, same position, same scale and same pocket pose as 1a. Never move, resize, re-pose or redesign anything.
- Draw ONLY the named piece. Everything else is the flat solid background colour named in that layer's prompt (CHROMA GREEN #00FF00, or MAGENTA #FF00FF for casual pieces), with no shadow, no gradient, no floor.
- FRONT layer = the part of the piece in front of the body, INCLUDING the soft shadow it casts on him.
- BACK layer = only the parts of the piece behind the body: the inside of a collar behind the neck, the coat lining and back hem, hair behind the head, a shoe sole under the foot.
- The body and clothes are split into sections: HEAD+NECK+TORSO, LEFT ARM, RIGHT ARM, LEFT LEG, RIGHT LEG. A garment's sleeves go with the arms, its legs go with the legs, its body goes with the torso.
- Every piece EXTENDS past its joint and OVERLAPS its neighbour a little (arms reach into the shoulder and torso, legs reach up past the waist and hip), fully drawn in the overlap, so no gap or seam ever shows.
- MERGE CHECK: ALL pieces stacked in order must look EXACTLY like 1a (formal) or 1b (casual).
- Clean edges: no halo, no smear, no grey or white fringe, no cut-out look.
Reply "ok" and wait.
```

Each layer below is one message.

### 2.1 Base body: 5 separate pieces

All five in the same pocket pose, on the same canvas and position, so they stack. All in **full bare skin** with body hair like image 3 (more on the legs, light on the arms, hands and chest), so short sleeves, shorts and an open collar show correct skin underneath. Bald, no mustache, no goatee, no glasses. "Left" and "right" are HIS left and right.

**BODY TORSO** → save as `p2-body-torso.png`
```
LAYER: BODY TORSO, from 1a. Only the HEAD + NECK + TORSO: completely bald head (ears like image 1), clean-shaven face exactly like 1a, NO glasses, neck, the whole chest and stomach fully drawn in bare skin with light chest hair like image 3, and the small plain dark shorts. No arms, no legs below the shorts.
Extend a little into the shoulders (under where the arms attach) and down past the shorts' hem, so the arms and legs overlap it. Same canvas, position, scale and pocket pose as 1a.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**BODY LEFT ARM** → save as `p2-body-arm-l.png`
```
LAYER: BODY LEFT ARM, from 1a. Only his LEFT arm (on the viewer's right) in bare skin, from the shoulder down to the hand: same pocket pose, the hand fully VISIBLE (as if in the pocket, not hidden). Light arm and hand hair like image 3.
Extend up into the shoulder and a little onto the torso, so it overlaps with no gap. Draw nothing else. Same canvas, position and scale as 1a.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**BODY RIGHT ARM** → save as `p2-body-arm-r.png`
```
LAYER: BODY RIGHT ARM, from 1a. Only his RIGHT arm (on the viewer's left) in bare skin, from the shoulder down to the hand: same pocket pose, the hand fully VISIBLE (as if in the pocket, not hidden). Light arm and hand hair like image 3.
Extend up into the shoulder and a little onto the torso, so it overlaps with no gap. Draw nothing else. Same canvas, position and scale as 1a.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**BODY LEFT LEG** → save as `p2-body-leg-l.png`
```
LAYER: BODY LEFT LEG, from 1a. Only his LEFT leg (on the viewer's right) in bare skin, from the waist down to the bare foot, same stance. Leg hair like image 3 (more on the legs).
Extend up past the waist and hip, under the shorts, so it overlaps the torso with no gap. Draw nothing else. Same canvas, position and scale as 1a.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**BODY RIGHT LEG** → save as `p2-body-leg-r.png`
```
LAYER: BODY RIGHT LEG, from 1a. Only his RIGHT leg (on the viewer's left) in bare skin, from the waist down to the bare foot, same stance. Leg hair like image 3 (more on the legs).
Extend up past the waist and hip, under the shorts, so it overlaps the torso with no gap. Draw nothing else. Same canvas, position and scale as 1a.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

### 2.2 Hair (front + back)

**HAIR FRONT** → save as `p2-hair-front.png`
```
LAYER: HAIR FRONT, from 1a. Only the part of his big wild black curly hair in front of and around the head: natural hairline with fine baby hairs, tight against the ears, no filled shape round the ears or jaw, dark soft strand tips, no grey outlines. Includes the soft shadow it casts on his forehead. Same canvas, position and scale as 1a.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**HAIR BACK** → save as `p2-hair-back.png`
```
LAYER: HAIR BACK, from 1a. Only the hair behind the head and neck (the volume seen around and behind the head). Same canvas, position and scale as 1a.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

### 2.3 F0 formal clothes (from 1a, all on CHROMA GREEN #00FF00)

9 parts × front + back = **18 layers**. Sleeves go with the arms, trouser legs and boots with the legs, the rest with the torso. The tee's sleeves are hidden under the coat, so the tee has no sleeve parts.

**COAT BODY front** → save as `p2-coat-body-front.png`
```
LAYER: COAT BODY FRONT, from 1a. It moves with the TORSO piece. Only: the long black leather coat's front panels, lapels, popped collar, pocket flaps and hem. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**COAT BODY back** → save as `p2-coat-body-back.png`
```
LAYER: COAT BODY BACK, from 1a. It moves with the TORSO piece. Only the parts of it BEHIND the body: the inside of the collar behind the neck, the coat lining, and the back hem seen behind the legs. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**COAT LEFT SLEEVE front** → save as `p2-coat-sleeve-l-front.png`
```
LAYER: COAT LEFT SLEEVE FRONT, from 1a. It moves with the LEFT ARM piece. Only: the coat's LEFT sleeve (on the viewer's right) from the shoulder seam to the wrist. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**COAT LEFT SLEEVE back** → save as `p2-coat-sleeve-l-back.png`
```
LAYER: COAT LEFT SLEEVE BACK, from 1a. It moves with the LEFT ARM piece. Only the parts of it BEHIND the body: the inside of the coat's LEFT sleeve (on the viewer's right) at the cuff. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**COAT RIGHT SLEEVE front** → save as `p2-coat-sleeve-r-front.png`
```
LAYER: COAT RIGHT SLEEVE FRONT, from 1a. It moves with the RIGHT ARM piece. Only: the coat's RIGHT sleeve (on the viewer's left) from the shoulder seam to the wrist. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**COAT RIGHT SLEEVE back** → save as `p2-coat-sleeve-r-back.png`
```
LAYER: COAT RIGHT SLEEVE BACK, from 1a. It moves with the RIGHT ARM piece. Only the parts of it BEHIND the body: the inside of the coat's RIGHT sleeve (on the viewer's left) at the cuff. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**TEE BODY front** → save as `p2-tee-body-front.png`
```
LAYER: TEE BODY FRONT, from 1a. It moves with the TORSO piece. Only: the black tee's neckline on the collarbone (a real neckline, never a flat cut), its chest and its hem. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**TEE BODY back** → save as `p2-tee-body-back.png`
```
LAYER: TEE BODY BACK, from 1a. It moves with the TORSO piece. Only the parts of it BEHIND the body: the inside back of the tee's neckline behind the neck. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**TROUSERS WAIST front** → save as `p2-trousers-waist-front.png`
```
LAYER: TROUSERS WAIST FRONT, from 1a. It moves with the TORSO piece. Only: the black trousers' waistband, hips and pocket openings over the wrists. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**TROUSERS WAIST back** → save as `p2-trousers-waist-back.png`
```
LAYER: TROUSERS WAIST BACK, from 1a. It moves with the TORSO piece. Only the parts of it BEHIND the body: the dark pocket insides and the inner back waistband. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**TROUSERS LEFT LEG front** → save as `p2-trousers-leg-l-front.png`
```
LAYER: TROUSERS LEFT LEG FRONT, from 1a. It moves with the LEFT LEG piece. Only: the LEFT trouser leg (on the viewer's right) from the hip down to the hem over the boot. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**TROUSERS LEFT LEG back** → save as `p2-trousers-leg-l-back.png`
```
LAYER: TROUSERS LEFT LEG BACK, from 1a. It moves with the LEFT LEG piece. Only the parts of it BEHIND the body: the inside of the LEFT trouser leg's hem (on the viewer's right). Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**TROUSERS RIGHT LEG front** → save as `p2-trousers-leg-r-front.png`
```
LAYER: TROUSERS RIGHT LEG FRONT, from 1a. It moves with the RIGHT LEG piece. Only: the RIGHT trouser leg (on the viewer's left) from the hip down to the hem over the boot. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**TROUSERS RIGHT LEG back** → save as `p2-trousers-leg-r-back.png`
```
LAYER: TROUSERS RIGHT LEG BACK, from 1a. It moves with the RIGHT LEG piece. Only the parts of it BEHIND the body: the inside of the RIGHT trouser leg's hem (on the viewer's left). Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**LEFT BOOT front** → save as `p2-boot-l-front.png`
```
LAYER: LEFT BOOT FRONT, from 1a. It moves with the LEFT LEG piece. Only: the LEFT black boot (on the viewer's right): its upper and laces. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**LEFT BOOT back** → save as `p2-boot-l-back.png`
```
LAYER: LEFT BOOT BACK, from 1a. It moves with the LEFT LEG piece. Only the parts of it BEHIND the body: the LEFT boot's sole and heel under the foot (on the viewer's right). Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**RIGHT BOOT front** → save as `p2-boot-r-front.png`
```
LAYER: RIGHT BOOT FRONT, from 1a. It moves with the RIGHT LEG piece. Only: the RIGHT black boot (on the viewer's left): its upper and laces. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**RIGHT BOOT back** → save as `p2-boot-r-back.png`
```
LAYER: RIGHT BOOT BACK, from 1a. It moves with the RIGHT LEG piece. Only the parts of it BEHIND the body: the RIGHT boot's sole and heel under the foot (on the viewer's left). Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

### 2.4 C0 casual clothes (from 1b, all on MAGENTA #FF00FF)

8 parts × front + back = **16 layers**.

**HAWAIIAN SHIRT BODY front** → save as `p2-hawaiian-body-front.png`
```
LAYER: HAWAIIAN SHIRT BODY FRONT, from 1b. It moves with the TORSO piece. Only: the Hawaiian shirt's front panels, buttons, collar points and clean straight hem. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid MAGENTA #FF00FF background: no shadow, no gradient, no floor.
```

**HAWAIIAN SHIRT BODY back** → save as `p2-hawaiian-body-back.png`
```
LAYER: HAWAIIAN SHIRT BODY BACK, from 1b. It moves with the TORSO piece. Only the parts of it BEHIND the body: the collar band and the inside of the collar behind the neck, and the shirt's inside seen through the open neck. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid MAGENTA #FF00FF background: no shadow, no gradient, no floor.
```

**HAWAIIAN LEFT SLEEVE front** → save as `p2-hawaiian-sleeve-l-front.png`
```
LAYER: HAWAIIAN LEFT SLEEVE FRONT, from 1b. It moves with the LEFT ARM piece. Only: the shirt's LEFT short sleeve (on the viewer's right) from the shoulder seam to its opening. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid MAGENTA #FF00FF background: no shadow, no gradient, no floor.
```

**HAWAIIAN LEFT SLEEVE back** → save as `p2-hawaiian-sleeve-l-back.png`
```
LAYER: HAWAIIAN LEFT SLEEVE BACK, from 1b. It moves with the LEFT ARM piece. Only the parts of it BEHIND the body: the inside of the shirt's LEFT sleeve (on the viewer's right) at its opening. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid MAGENTA #FF00FF background: no shadow, no gradient, no floor.
```

**HAWAIIAN RIGHT SLEEVE front** → save as `p2-hawaiian-sleeve-r-front.png`
```
LAYER: HAWAIIAN RIGHT SLEEVE FRONT, from 1b. It moves with the RIGHT ARM piece. Only: the shirt's RIGHT short sleeve (on the viewer's left) from the shoulder seam to its opening. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid MAGENTA #FF00FF background: no shadow, no gradient, no floor.
```

**HAWAIIAN RIGHT SLEEVE back** → save as `p2-hawaiian-sleeve-r-back.png`
```
LAYER: HAWAIIAN RIGHT SLEEVE BACK, from 1b. It moves with the RIGHT ARM piece. Only the parts of it BEHIND the body: the inside of the shirt's RIGHT sleeve (on the viewer's left) at its opening. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid MAGENTA #FF00FF background: no shadow, no gradient, no floor.
```

**SHORTS WAIST front** → save as `p2-shorts-waist-front.png`
```
LAYER: SHORTS WAIST FRONT, from 1b. It moves with the TORSO piece. Only: the shorts' waistband, drawstring, hips and pocket openings over the wrists. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid MAGENTA #FF00FF background: no shadow, no gradient, no floor.
```

**SHORTS WAIST back** → save as `p2-shorts-waist-back.png`
```
LAYER: SHORTS WAIST BACK, from 1b. It moves with the TORSO piece. Only the parts of it BEHIND the body: the dark pocket insides and the inner back waistband. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid MAGENTA #FF00FF background: no shadow, no gradient, no floor.
```

**SHORTS LEFT LEG front** → save as `p2-shorts-leg-l-front.png`
```
LAYER: SHORTS LEFT LEG FRONT, from 1b. It moves with the LEFT LEG piece. Only: the LEFT leg of the shorts (on the viewer's right) from the hip to the hem. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid MAGENTA #FF00FF background: no shadow, no gradient, no floor.
```

**SHORTS LEFT LEG back** → save as `p2-shorts-leg-l-back.png`
```
LAYER: SHORTS LEFT LEG BACK, from 1b. It moves with the LEFT LEG piece. Only the parts of it BEHIND the body: the inside of the LEFT shorts leg's hem (on the viewer's right). Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid MAGENTA #FF00FF background: no shadow, no gradient, no floor.
```

**SHORTS RIGHT LEG front** → save as `p2-shorts-leg-r-front.png`
```
LAYER: SHORTS RIGHT LEG FRONT, from 1b. It moves with the RIGHT LEG piece. Only: the RIGHT leg of the shorts (on the viewer's left) from the hip to the hem. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid MAGENTA #FF00FF background: no shadow, no gradient, no floor.
```

**SHORTS RIGHT LEG back** → save as `p2-shorts-leg-r-back.png`
```
LAYER: SHORTS RIGHT LEG BACK, from 1b. It moves with the RIGHT LEG piece. Only the parts of it BEHIND the body: the inside of the RIGHT shorts leg's hem (on the viewer's left). Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid MAGENTA #FF00FF background: no shadow, no gradient, no floor.
```

**LEFT FLIP-FLOP front** → save as `p2-sandal-l-front.png`
```
LAYER: LEFT FLIP-FLOP FRONT, from 1b. It moves with the LEFT LEG piece. Only: the LEFT flip-flop (on the viewer's right): the strap over the foot and between the toes. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid MAGENTA #FF00FF background: no shadow, no gradient, no floor.
```

**LEFT FLIP-FLOP back** → save as `p2-sandal-l-back.png`
```
LAYER: LEFT FLIP-FLOP BACK, from 1b. It moves with the LEFT LEG piece. Only the parts of it BEHIND the body: the LEFT flip-flop's sole under the foot (on the viewer's right). Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid MAGENTA #FF00FF background: no shadow, no gradient, no floor.
```

**RIGHT FLIP-FLOP front** → save as `p2-sandal-r-front.png`
```
LAYER: RIGHT FLIP-FLOP FRONT, from 1b. It moves with the RIGHT LEG piece. Only: the RIGHT flip-flop (on the viewer's left): the strap over the foot and between the toes. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid MAGENTA #FF00FF background: no shadow, no gradient, no floor.
```

**RIGHT FLIP-FLOP back** → save as `p2-sandal-r-back.png`
```
LAYER: RIGHT FLIP-FLOP BACK, from 1b. It moves with the RIGHT LEG piece. Only the parts of it BEHIND the body: the RIGHT flip-flop's sole under the foot (on the viewer's left). Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid MAGENTA #FF00FF background: no shadow, no gradient, no floor.
```

### 2.5 Front-only: default mustache and glasses (from 1a)

**MUSTACHE (default)** → save as `p2-mustache-long.png`
```
LAYER: MUSTACHE (default, image 6's shape): his long black curled mustache JOINED at both mouth corners to the pointed goatee, one continuous piece, exactly 1a's size and position. Mustache shape only from image 6; ignore its cheeks and edges. Same canvas, position and scale as 1a.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**GLASSES** → save as `p2-glasses.png`
```
LAYER: GLASSES, from 1a. Only the round dark-bronze wire glasses: frames, bridge, nose pads, temple arms until they go behind the hair. Lenses with a slight smoky tint, still see-through. Same canvas, position and scale as 1a.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

### Stack order (back to front)
1. **Back layers:** hair back → coat/shirt body back → sleeve backs → tee back → trousers/shorts waist back → trouser/short leg backs → boot/sandal soles.
2. **Body:** left leg, right leg → torso → left arm, right arm.
3. **Front layers:** trouser/short legs → boots/sandal straps → trousers/shorts waist (pocket lips over the wrists) → tee → coat/shirt body → sleeves → hair front → mustache → glasses.

The PC check stacks them against 1a and 1b and may swap neighbours if a piece sits wrong; nothing is repainted.

### Save names
- Body: `p2-body-torso.png`, `p2-body-arm-l.png`, `p2-body-arm-r.png`, `p2-body-leg-l.png`, `p2-body-leg-r.png`
- Hair: `p2-hair-front.png`, `p2-hair-back.png`
- Formal: `p2-coat-body-front/back`, `p2-coat-sleeve-l-front/back`, `p2-coat-sleeve-r-front/back`, `p2-tee-body-front/back`, `p2-trousers-waist-front/back`, `p2-trousers-leg-l-front/back`, `p2-trousers-leg-r-front/back`, `p2-boot-l-front/back`, `p2-boot-r-front/back`
- Casual: `p2-hawaiian-body-front/back`, `p2-hawaiian-sleeve-l-front/back`, `p2-hawaiian-sleeve-r-front/back`, `p2-shorts-waist-front/back`, `p2-shorts-leg-l-front/back`, `p2-shorts-leg-r-front/back`, `p2-sandal-l-front/back`, `p2-sandal-r-front/back`
- Face: `p2-mustache-long.png`, `p2-glasses.png`

(`-front/back` = two files, e.g. `p2-coat-body-front.png` and `p2-coat-body-back.png`.)

**Size:** Gemini won't give the old kit's 1070 × 3618. Keep every layer at Gemini's own 9:16 size; the tool maps the whole set onto the kit canvas with **one identical move and scale for every layer**, so they stay aligned. (This replaces the "never resize" rule in `kit-hawaiian/BRIEF_CODEX.md`, which was about layers coming back at different sizes.)

Put them all in one folder on the PC (suggested: `reagan-portfolio/design/v3-lab/gemini-kit/`) and tell Claude "process the Gemini kit": it removes the green or magenta background, maps the set onto the kit canvas, stacks it against 1a and 1b and reports any gaps.

---

## Priority 3: F0 A-pose turnaround (Chat 2)

A test for the 3D body: only the main formal look (F0), in **4 separate images, one view each**: FRONT, LEFT 90°, BACK, RIGHT 90°. Same A-pose, scale, lighting and framing in all four; whole body head to toe; crisp, no blur, no extra objects.

Start Chat 2 with the identity lock, then attach `p1a-formal-full.png` as image 9 with this message:
```
Image 9 is 1a, the approved formal look of REAGAN (with the new ears). Use it as the base for everything in this chat: same face, hair, glasses, mustache and goatee, ears, body, slouch, pocket pose, position, scale and framing. Reply "ok" and wait.
```

**P3 FRONT** → save as `p3-f0-front.png`
```
P3 FRONT. Make REAGAN exactly as image 9 (1a): the same face, hair, smoky glasses, mustache and goatee, ears (like image 1), and image 4's outfit exactly.
A-POSE: arms straight, angled down about 45° from the body, palms facing his thighs, fingers relaxed and open, nothing in his hands, the coat hanging naturally from the arms. Feet hip-width apart, his natural slouch and long forward-leaning neck.
FRONT view, facing the camera.
Whole body head to toe, centred, 8% empty margin on every side. Portrait 9:16.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor, no text. Crisp and clear, no blur, no extra objects.
```

**P3 LEFT** → save as `p3-f0-left.png`
```
P3 LEFT. Make REAGAN exactly as image 9 (1a): the same face, hair, smoky glasses, mustache and goatee, ears (like image 1), and image 4's outfit exactly.
A-POSE: arms straight, angled down about 45° from the body, palms facing his thighs, fingers relaxed and open, nothing in his hands, the coat hanging naturally from the arms. Feet hip-width apart, his natural slouch and long forward-leaning neck.
Turned a TRUE 90° so we see his LEFT side in profile (he faces the left edge of the picture). Same scale, lighting and framing as the P3 front.
Body: follow image 2's side view as closely as possible (the slouch, the long neck bending forward, slightly curved, how he stands), adjusting only slightly so he stays the same person as image 4. Slim, never fit or muscular.
Whole body head to toe, centred, 8% empty margin on every side. Portrait 9:16.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor, no text. Crisp and clear, no blur, no extra objects.
```

**P3 BACK** → save as `p3-f0-back.png`
```
P3 BACK. Make REAGAN exactly as image 9 (1a): the same face, hair, smoky glasses, mustache and goatee, ears (like image 1), and image 4's outfit exactly.
A-POSE: arms straight, angled down about 45° from the body, palms facing his thighs, fingers relaxed and open, nothing in his hands, the coat hanging naturally from the arms. Feet hip-width apart, his natural slouch and long forward-leaning neck.
Seen from directly BEHIND: the back of the hair, the coat's back and hem, the heels. Same scale, lighting and framing as the P3 front.
Body: follow image 2's back view as closely as possible, with the same slouch and forward-leaning neck, adjusting only slightly so he stays the same person as image 4.
Whole body head to toe, centred, 8% empty margin on every side. Portrait 9:16.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor, no text. Crisp and clear, no blur, no extra objects.
```

**P3 RIGHT** → save as `p3-f0-right.png`
```
P3 RIGHT. Make REAGAN exactly as image 9 (1a): the same face, hair, smoky glasses, mustache and goatee, ears (like image 1), and image 4's outfit exactly.
A-POSE: arms straight, angled down about 45° from the body, palms facing his thighs, fingers relaxed and open, nothing in his hands, the coat hanging naturally from the arms. Feet hip-width apart, his natural slouch and long forward-leaning neck.
Turned a TRUE 90° so we see his RIGHT side in profile (he faces the right edge of the picture), with the coat details of his real right side. Same scale, lighting and framing as the P3 front.
Body: follow image 2's side view as closely as possible (the slouch, the long neck bending forward, slightly curved, how he stands), adjusting only slightly so he stays the same person as image 4. Slim, never fit or muscular.
Whole body head to toe, centred, 8% empty margin on every side. Portrait 9:16.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor, no text. Crisp and clear, no blur, no extra objects.
```

---

## Priority 4: variants (Chats 3–9)

Every variant is the same REAGAN as 1a: **his face, hair, smoky glasses and default mustache (image 6) stay**, unless the variant is a mustache or sunglasses. Same canvas, position and scale as 1a, so every variant layer stacks on the Priority 2 body pieces. None of the variants has green, so **everything in Priority 4 is on CHROMA GREEN #00FF00**.

Every chat in Priority 4 starts with the identity lock, then `p1a-formal-full.png` attached as image 9 with this message:
```
Image 9 is 1a, the approved formal look of REAGAN (with the new ears). Use it as the base for everything in this chat: same face, hair, glasses, mustache and goatee, ears, body, slouch, pocket pose, position, scale and framing. Reply "ok" and wait.
```

### 4a. Mustache variants (Chat 3)

Front-only layers, at the same position as `p2-mustache-long.png`. Clean shave (image 8) = **no layer**: the base body is already clean-shaven.

First, the face-layer rules (one message):
```
Now I'll ask for single FACE LAYERS of image 9 (1a). Rules for every layer:
- Same canvas size, same position and same scale as image 9. Never move, resize or redesign anything.
- Draw ONLY the named piece, exactly where it sits on his face in image 9. Everything else is flat solid CHROMA GREEN #00FF00, with no shadow, no gradient, no floor.
- Clean edges: no halo, no smear, no grey or white fringe, no cut-out look.
Reply "ok" and wait.
```

**MUSTACHE SHORT STUBBLE** → save as `p4-mustache-stubble.png`
```
LAYER: MUSTACHE SHORT STUBBLE, image 7's shape: short even stubble on the upper lip and chin, at exactly image 9's (1a's) position and scale on his face. Same canvas as image 9. Mustache shape only from image 7; ignore its cheeks and edges. No other hair, no skin.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**MUSTACHE MEDIUM** → save as `p4-mustache-medium.png`
```
LAYER: MUSTACHE MEDIUM: the same black curled mustache as image 6 at about two-thirds of its length, joined at both mouth corners to a slightly shorter pointed black goatee, at exactly image 9's (1a's) position and scale on his face. Same canvas as image 9. No other hair, no skin.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**MUSTACHE SHORT** → save as `p4-mustache-short.png`
```
LAYER: MUSTACHE SHORT: a short, neat black mustache with no curl, plus a small pointed black goatee, at exactly image 9's (1a's) position and scale on his face. Same canvas as image 9. No other hair, no skin.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**MUSTACHE PENCIL** → save as `p4-mustache-pencil.png`
```
LAYER: MUSTACHE PENCIL: a thin, neat, clean-edged black line mustache just above the upper lip, NO goatee and no other facial hair, at exactly image 9's (1a's) position and scale on his face. Same canvas as image 9. No skin.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**MUSTACHE FULL** → save as `p4-mustache-full.png`
```
LAYER: MUSTACHE FULL: a thick, full black mustache covering the whole upper lip, straight-trimmed ends with NO curl, and NO goatee, at exactly image 9's (1a's) position and scale on his face. Same canvas as image 9. No other hair, no skin.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

### 4b. Sunglasses (Chat 3, after the mustaches)

Front-only layers that replace the smoky glasses, at 1a's exact eye position.

**SUNGLASSES ROUND GOLD** → save as `p4-glasses-round-gold.png`
```
LAYER: SUNGLASSES ROUND GOLD. Only a pair of sunglasses: round, thin polished GOLD wire frames, a thin gold bridge and nose pads, with fully DARK lenses (his eyes not visible). at EXACTLY image 9's (1a's) eye position and size: the lenses centred on his eyes, the bridge on his nose, the temple arms running back until they go behind the hair. Same canvas as image 9. No face, no skin, no hair.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**SUNGLASSES SQUARE BLACK** → save as `p4-glasses-square-black.png`
```
LAYER: SUNGLASSES SQUARE BLACK. Only a pair of sunglasses: thick BLACK square acetate frames with a slight gloss, with fully DARK lenses (his eyes not visible). at EXACTLY image 9's (1a's) eye position and size: the lenses centred on his eyes, the bridge on his nose, the temple arms running back until they go behind the hair. Same canvas as image 9. No face, no skin, no hair.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**SUNGLASSES AVIATOR GOLD** → save as `p4-glasses-aviator-gold.png`
```
LAYER: SUNGLASSES AVIATOR GOLD. Only a pair of sunglasses: GOLD metal aviator frames with a double bridge and nose pads, teardrop lenses with a DARK GRADIENT (darkest at the top, lighter at the bottom). at EXACTLY image 9's (1a's) eye position and size: the lenses centred on his eyes, the bridge on his nose, the temple arms running back until they go behind the hair. Same canvas as image 9. No face, no skin, no hair.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

### 4c. Outfit combos (Chats 4–9, one fresh chat each)

| Combo | Look | Outer layer | Top | Bottoms | Shoes | Extra |
|---|---|---|---|---|---|---|
| **F0** | main formal (Priority 1–2) | exactly image 04 | | | | |
| **C0** | main casual (Priority 1–2) | exactly image 03's outfit | | | | |
| **F1** | camel double-breasted suit | camel-tan brushed-wool DB jacket, peak lapels, 6 horn buttons, cream pocket square | cream shirt, soft open collar over the lapels | matching camel high-waisted pleated trousers, wide leg, small cuff | dark brown tassel loafers | no watch |
| **F2** | trench | ankle-length sand-khaki DB trench, belted | white shirt, top button undone | charcoal grey trousers | black leather oxfords | |
| **F3** | military leather | ankle-length black leather military coat, silver buttons and buckles | black turtleneck | black trousers | tall black leather military boots | black leather gloves |
| **C1** | grey denim | grey washed cropped denim jacket | washed black crew-neck tee | baggy very dark navy jeans | white leather sneakers | |
| **C2** | fur-collar leather | ankle-length distressed brown leather coat, brown-grey fur collar | dark charcoal tee | dark navy jeans | brown leather lace-up boots | |
| **C3** | cow print | wide boxy cow-print jacket | black tee | relaxed pale cream trousers | tan suede boots | thin black belt |

No brands, logos or text on any garment. Each combo = **1 full look**, then a **layer-rules** message, then **its clothing layers**, split per body section, front and back, like Priority 2. The body, hair, mustaches and glasses are reused; only the clothes are new. Part names are the same in every combo: `coat-body`, `coat-sleeve-l/r`, `top-body`, `trousers-waist`, `trousers-leg-l/r`, `shoe-l/r`, plus `glove-l/r` for F3. Tops have no sleeve parts (hidden under the outer layer).

| Combo | Parts | Layers |
|---|---|---|
| F1 | 9 | 18 |
| F2 | 9 | 18 |
| F3 | 11 | 22 |
| C1 | 9 | 18 |
| C2 | 9 | 18 |
| C3 | 9 | 18 |

#### F1 (Chat 4)

Check the full look and fix one thing per message before any layer. Stack order is the same as Priority 2.

**F1 FULL LOOK** → save as `p4-f1-full.png`
```
Make the EXACT same character as image 9 (1a): same face, hair, smoky round glasses, long curled mustache joined to the goatee, ears, body, slouch, pocket pose, position, scale and framing. Hands stay in the trouser pockets.
The ONLY change is the outfit, a camel-tan double-breasted suit in soft brushed wool with a gentle visible nap:
- JACKET: double-breasted, sharp structured shoulders, wide sharp PEAK lapels; 6 polished horn buttons in two rows, only 2 fastened; flap pockets at the hips; a softly puffed cream silk pocket square in the breast pocket.
- SHIRT: cream cotton, soft open collar spread out OVER the jacket lapels; only the top button undone, so no chest shows. No tie.
- TROUSERS: the same camel wool, high-waisted with 2 front pleats, wide straight leg falling cleanly, a small turned-up cuff.
- SHOES: dark brown polished leather tassel loafers.
No watch, no jewellery. No brands, logos or text anywhere.
Whole body head to toe, centred, 8% empty margin on every side. Portrait 9:16.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor. Crisp, no blur.
```

**F1 LAYER RULES**
```
Now I'll ask for clothing LAYERS of your F1 full look. Rules for every layer:
- Same canvas size, same position, same scale and same pocket pose as your F1 full look (which matches image 9). Never move, resize, re-pose or redesign anything.
- Draw ONLY the named piece. Everything else is flat solid CHROMA GREEN #00FF00, with no shadow, no gradient, no floor.
- FRONT layer = the part of the piece in front of the body, INCLUDING the soft shadow it casts on him.
- BACK layer = only the parts of the piece behind the body: the inside of a collar behind the neck, the lining and back hem, pocket insides, a shoe sole under the foot.
- The clothes are split into sections: TORSO, LEFT ARM, RIGHT ARM, LEFT LEG, RIGHT LEG. A garment's sleeves go with the arms, its legs go with the legs, its body goes with the torso. Left and right are HIS left and right.
- Every piece EXTENDS past its joint and OVERLAPS its neighbour a little, fully drawn in the overlap, so no gap or seam ever shows. Trouser legs are drawn in full even where a long coat covers them.
- MERGE CHECK: all F1 clothing layers stacked on REAGAN's bare body must look EXACTLY like your F1 full look.
- No brands, logos or text. Clean edges: no halo, no smear, no grey or white fringe, no cut-out look.
Reply "ok" and wait.
```

**F1 COAT BODY front** → save as `p4-f1-coat-body-front.png`
```
LAYER: F1 COAT BODY FRONT, from your F1 full look. It moves with the TORSO piece. Only: the camel-tan double-breasted brushed-wool jacket's front panels, wide sharp peak lapels, the 6 horn buttons (2 fastened), the flap pockets, the cream pocket square and the hem. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F1 COAT BODY back** → save as `p4-f1-coat-body-back.png`
```
LAYER: F1 COAT BODY BACK, from your F1 full look. It moves with the TORSO piece. Only the parts of it BEHIND the body: the inside of the jacket collar behind the neck, the jacket lining seen at the edges, and the back hem. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F1 COAT LEFT SLEEVE front** → save as `p4-f1-coat-sleeve-l-front.png`
```
LAYER: F1 COAT LEFT SLEEVE FRONT, from your F1 full look. It moves with the LEFT ARM piece. Only: the camel jacket's LEFT sleeve (on the viewer's right) from the shoulder seam to the cuff. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F1 COAT LEFT SLEEVE back** → save as `p4-f1-coat-sleeve-l-back.png`
```
LAYER: F1 COAT LEFT SLEEVE BACK, from your F1 full look. It moves with the LEFT ARM piece. Only the parts of it BEHIND the body: the inside of the camel jacket's LEFT sleeve (on the viewer's right) at the cuff. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F1 COAT RIGHT SLEEVE front** → save as `p4-f1-coat-sleeve-r-front.png`
```
LAYER: F1 COAT RIGHT SLEEVE FRONT, from your F1 full look. It moves with the RIGHT ARM piece. Only: the camel jacket's RIGHT sleeve (on the viewer's left) from the shoulder seam to the cuff. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F1 COAT RIGHT SLEEVE back** → save as `p4-f1-coat-sleeve-r-back.png`
```
LAYER: F1 COAT RIGHT SLEEVE BACK, from your F1 full look. It moves with the RIGHT ARM piece. Only the parts of it BEHIND the body: the inside of the camel jacket's RIGHT sleeve (on the viewer's left) at the cuff. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F1 TOP BODY front** → save as `p4-f1-top-body-front.png`
```
LAYER: F1 TOP BODY FRONT, from your F1 full look. It moves with the TORSO piece. Only: the cream shirt: its soft open collar spread OVER the jacket lapels and the shirt front between the lapels, only the top button undone, no chest showing, no tie. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F1 TOP BODY back** → save as `p4-f1-top-body-back.png`
```
LAYER: F1 TOP BODY BACK, from your F1 full look. It moves with the TORSO piece. Only the parts of it BEHIND the body: the inside back of the cream shirt collar behind the neck. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F1 TROUSERS WAIST front** → save as `p4-f1-trousers-waist-front.png`
```
LAYER: F1 TROUSERS WAIST FRONT, from your F1 full look. It moves with the TORSO piece. Only: t. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F1 TROUSERS WAIST back** → save as `p4-f1-trousers-waist-back.png`
```
LAYER: F1 TROUSERS WAIST BACK, from your F1 full look. It moves with the TORSO piece. Only the parts of it BEHIND the body: the dark pocket insides and the inner back waistband. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F1 TROUSERS LEFT LEG front** → save as `p4-f1-trousers-leg-l-front.png`
```
LAYER: F1 TROUSERS LEFT LEG FRONT, from your F1 full look. It moves with the LEFT LEG piece. Only: the LEFT camel trouser leg (on the viewer's right), wide and straight, from the hip down to the small turned-up cuff over the loafer. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F1 TROUSERS LEFT LEG back** → save as `p4-f1-trousers-leg-l-back.png`
```
LAYER: F1 TROUSERS LEFT LEG BACK, from your F1 full look. It moves with the LEFT LEG piece. Only the parts of it BEHIND the body: the inside of the LEFT trouser leg's cuff (on the viewer's right). Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F1 TROUSERS RIGHT LEG front** → save as `p4-f1-trousers-leg-r-front.png`
```
LAYER: F1 TROUSERS RIGHT LEG FRONT, from your F1 full look. It moves with the RIGHT LEG piece. Only: the RIGHT camel trouser leg (on the viewer's left), wide and straight, from the hip down to the small turned-up cuff over the loafer. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F1 TROUSERS RIGHT LEG back** → save as `p4-f1-trousers-leg-r-back.png`
```
LAYER: F1 TROUSERS RIGHT LEG BACK, from your F1 full look. It moves with the RIGHT LEG piece. Only the parts of it BEHIND the body: the inside of the RIGHT trouser leg's cuff (on the viewer's left). Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F1 LEFT SHOE front** → save as `p4-f1-shoe-l-front.png`
```
LAYER: F1 LEFT SHOE FRONT, from your F1 full look. It moves with the LEFT LEG piece. Only: the LEFT dark brown leather tassel loafer (on the viewer's right): its upper and tassel. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F1 LEFT SHOE back** → save as `p4-f1-shoe-l-back.png`
```
LAYER: F1 LEFT SHOE BACK, from your F1 full look. It moves with the LEFT LEG piece. Only the parts of it BEHIND the body: the LEFT loafer's sole and heel under the foot (on the viewer's right). Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F1 RIGHT SHOE front** → save as `p4-f1-shoe-r-front.png`
```
LAYER: F1 RIGHT SHOE FRONT, from your F1 full look. It moves with the RIGHT LEG piece. Only: the RIGHT dark brown leather tassel loafer (on the viewer's left): its upper and tassel. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F1 RIGHT SHOE back** → save as `p4-f1-shoe-r-back.png`
```
LAYER: F1 RIGHT SHOE BACK, from your F1 full look. It moves with the RIGHT LEG piece. Only the parts of it BEHIND the body: the RIGHT loafer's sole and heel under the foot (on the viewer's left). Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

#### F2 (Chat 5)

Check the full look and fix one thing per message before any layer. Stack order is the same as Priority 2.

**F2 FULL LOOK** → save as `p4-f2-full.png`
```
Make the EXACT same character as image 9 (1a): same face, hair, smoky round glasses, long curled mustache joined to the goatee, ears, body, slouch, pocket pose, position, scale and framing. Hands stay in the coat or trouser pockets as in 1a.
The ONLY change is the outfit, a classic ANKLE-LENGTH sand-khaki trench coat in dense cotton gabardine:
- COAT: double-breasted with dark brown buttons; wide notched lapels; a storm flap over the right shoulder; shoulder epaulettes with a button; a sand self-fabric belt TIED at the waist (not buckled), its buckle covered in the same fabric; buckled straps at the cuffs; a deep vent at the back; the hem reaching the ankles.
- SHIRT: crisp white, top button undone, no tie.
- TROUSERS: charcoal grey wool, straight leg, seen below and between the coat panels.
- SHOES: black polished leather oxfords.
No brands, logos or text anywhere.
Whole body head to toe, centred, 8% empty margin on every side. Portrait 9:16.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor. Crisp, no blur.
```

**F2 LAYER RULES**
```
Now I'll ask for clothing LAYERS of your F2 full look. Rules for every layer:
- Same canvas size, same position, same scale and same pocket pose as your F2 full look (which matches image 9). Never move, resize, re-pose or redesign anything.
- Draw ONLY the named piece. Everything else is flat solid CHROMA GREEN #00FF00, with no shadow, no gradient, no floor.
- FRONT layer = the part of the piece in front of the body, INCLUDING the soft shadow it casts on him.
- BACK layer = only the parts of the piece behind the body: the inside of a collar behind the neck, the lining and back hem, pocket insides, a shoe sole under the foot.
- The clothes are split into sections: TORSO, LEFT ARM, RIGHT ARM, LEFT LEG, RIGHT LEG. A garment's sleeves go with the arms, its legs go with the legs, its body goes with the torso. Left and right are HIS left and right.
- Every piece EXTENDS past its joint and OVERLAPS its neighbour a little, fully drawn in the overlap, so no gap or seam ever shows. Trouser legs are drawn in full even where a long coat covers them.
- MERGE CHECK: all F2 clothing layers stacked on REAGAN's bare body must look EXACTLY like your F2 full look.
- No brands, logos or text. Clean edges: no halo, no smear, no grey or white fringe, no cut-out look.
Reply "ok" and wait.
```

**F2 COAT BODY front** → save as `p4-f2-coat-body-front.png`
```
LAYER: F2 COAT BODY FRONT, from your F2 full look. It moves with the TORSO piece. Only: the ankle-length sand-khaki trench's front panels, the dark brown buttons, the wide notched lapels, the shoulder storm flap, the epaulettes, the tied sand belt with its covered buckle, and the hem at the ankles. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F2 COAT BODY back** → save as `p4-f2-coat-body-back.png`
```
LAYER: F2 COAT BODY BACK, from your F2 full look. It moves with the TORSO piece. Only the parts of it BEHIND the body: the inside of the trench collar behind the neck, the trench lining, the deep back vent and the back hem seen behind the legs. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F2 COAT LEFT SLEEVE front** → save as `p4-f2-coat-sleeve-l-front.png`
```
LAYER: F2 COAT LEFT SLEEVE FRONT, from your F2 full look. It moves with the LEFT ARM piece. Only: the trench's LEFT sleeve (on the viewer's right) from the shoulder seam to the cuff, with its buckled cuff strap. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F2 COAT LEFT SLEEVE back** → save as `p4-f2-coat-sleeve-l-back.png`
```
LAYER: F2 COAT LEFT SLEEVE BACK, from your F2 full look. It moves with the LEFT ARM piece. Only the parts of it BEHIND the body: the inside of the trench's LEFT sleeve (on the viewer's right) at the cuff. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F2 COAT RIGHT SLEEVE front** → save as `p4-f2-coat-sleeve-r-front.png`
```
LAYER: F2 COAT RIGHT SLEEVE FRONT, from your F2 full look. It moves with the RIGHT ARM piece. Only: the trench's RIGHT sleeve (on the viewer's left) from the shoulder seam to the cuff, with its buckled cuff strap. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F2 COAT RIGHT SLEEVE back** → save as `p4-f2-coat-sleeve-r-back.png`
```
LAYER: F2 COAT RIGHT SLEEVE BACK, from your F2 full look. It moves with the RIGHT ARM piece. Only the parts of it BEHIND the body: the inside of the trench's RIGHT sleeve (on the viewer's left) at the cuff. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F2 TOP BODY front** → save as `p4-f2-top-body-front.png`
```
LAYER: F2 TOP BODY FRONT, from your F2 full look. It moves with the TORSO piece. Only: the white shirt's collar and the shirt front visible between the lapels, top button undone, no tie. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F2 TOP BODY back** → save as `p4-f2-top-body-back.png`
```
LAYER: F2 TOP BODY BACK, from your F2 full look. It moves with the TORSO piece. Only the parts of it BEHIND the body: the inside back of the white shirt collar behind the neck. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F2 TROUSERS WAIST front** → save as `p4-f2-trousers-waist-front.png`
```
LAYER: F2 TROUSERS WAIST FRONT, from your F2 full look. It moves with the TORSO piece. Only: t. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F2 TROUSERS WAIST back** → save as `p4-f2-trousers-waist-back.png`
```
LAYER: F2 TROUSERS WAIST BACK, from your F2 full look. It moves with the TORSO piece. Only the parts of it BEHIND the body: the dark pocket insides and the inner back waistband. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F2 TROUSERS LEFT LEG front** → save as `p4-f2-trousers-leg-l-front.png`
```
LAYER: F2 TROUSERS LEFT LEG FRONT, from your F2 full look. It moves with the LEFT LEG piece. Only: the LEFT charcoal grey trouser leg (on the viewer's right) from the hip down to the hem over the oxford. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F2 TROUSERS LEFT LEG back** → save as `p4-f2-trousers-leg-l-back.png`
```
LAYER: F2 TROUSERS LEFT LEG BACK, from your F2 full look. It moves with the LEFT LEG piece. Only the parts of it BEHIND the body: the inside of the LEFT trouser leg's hem (on the viewer's right). Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F2 TROUSERS RIGHT LEG front** → save as `p4-f2-trousers-leg-r-front.png`
```
LAYER: F2 TROUSERS RIGHT LEG FRONT, from your F2 full look. It moves with the RIGHT LEG piece. Only: the RIGHT charcoal grey trouser leg (on the viewer's left) from the hip down to the hem over the oxford. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F2 TROUSERS RIGHT LEG back** → save as `p4-f2-trousers-leg-r-back.png`
```
LAYER: F2 TROUSERS RIGHT LEG BACK, from your F2 full look. It moves with the RIGHT LEG piece. Only the parts of it BEHIND the body: the inside of the RIGHT trouser leg's hem (on the viewer's left). Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F2 LEFT SHOE front** → save as `p4-f2-shoe-l-front.png`
```
LAYER: F2 LEFT SHOE FRONT, from your F2 full look. It moves with the LEFT LEG piece. Only: the LEFT black leather oxford (on the viewer's right): its upper and laces. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F2 LEFT SHOE back** → save as `p4-f2-shoe-l-back.png`
```
LAYER: F2 LEFT SHOE BACK, from your F2 full look. It moves with the LEFT LEG piece. Only the parts of it BEHIND the body: the LEFT oxford's sole and heel under the foot (on the viewer's right). Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F2 RIGHT SHOE front** → save as `p4-f2-shoe-r-front.png`
```
LAYER: F2 RIGHT SHOE FRONT, from your F2 full look. It moves with the RIGHT LEG piece. Only: the RIGHT black leather oxford (on the viewer's left): its upper and laces. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F2 RIGHT SHOE back** → save as `p4-f2-shoe-r-back.png`
```
LAYER: F2 RIGHT SHOE BACK, from your F2 full look. It moves with the RIGHT LEG piece. Only the parts of it BEHIND the body: the RIGHT oxford's sole and heel under the foot (on the viewer's left). Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

#### F3 (Chat 6)

Check the full look and fix one thing per message before any layer. Stack order is the same as Priority 2.

**F3 FULL LOOK** → save as `p4-f3-full.png`
```
Make the EXACT same character as image 9 (1a): same face, hair, smoky round glasses, long curled mustache joined to the goatee, ears, body, slouch, pocket pose, position, scale and framing. Hands stay in the pockets as in 1a.
The ONLY change is the outfit, an ANKLE-LENGTH black leather military coat in smooth heavy leather with a soft sheen:
- COAT: a tall stand collar with wide lapels folded below it; TWO rows of silver domed buttons down the front; shoulder epaulettes; a buckled leather waist belt with a silver buckle; buckled straps at the cuffs with silver buckles; visible stitched seams; the skirt flares below the waist, with a long split at the back; the hem reaching the ankles.
- UNDER: a fine black knit turtleneck showing at the neck, black trousers.
- BOOTS: tall black leather military riding boots up to just below the knee, trousers tucked in.
- GLOVES: black leather gloves on both hands.
No brands, logos, insignia or text anywhere.
Whole body head to toe, centred, 8% empty margin on every side. Portrait 9:16.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor. Crisp, no blur.
```

**F3 LAYER RULES**
```
Now I'll ask for clothing LAYERS of your F3 full look. Rules for every layer:
- Same canvas size, same position, same scale and same pocket pose as your F3 full look (which matches image 9). Never move, resize, re-pose or redesign anything.
- Draw ONLY the named piece. Everything else is flat solid CHROMA GREEN #00FF00, with no shadow, no gradient, no floor.
- FRONT layer = the part of the piece in front of the body, INCLUDING the soft shadow it casts on him.
- BACK layer = only the parts of the piece behind the body: the inside of a collar behind the neck, the lining and back hem, pocket insides, a shoe sole under the foot.
- The clothes are split into sections: TORSO, LEFT ARM, RIGHT ARM, LEFT LEG, RIGHT LEG. A garment's sleeves go with the arms, its legs go with the legs, its body goes with the torso. Left and right are HIS left and right.
- Every piece EXTENDS past its joint and OVERLAPS its neighbour a little, fully drawn in the overlap, so no gap or seam ever shows. Trouser legs are drawn in full even where a long coat covers them.
- MERGE CHECK: all F3 clothing layers stacked on REAGAN's bare body must look EXACTLY like your F3 full look.
- No brands, logos or text. Clean edges: no halo, no smear, no grey or white fringe, no cut-out look.
Reply "ok" and wait.
```

**F3 COAT BODY front** → save as `p4-f3-coat-body-front.png`
```
LAYER: F3 COAT BODY FRONT, from your F3 full look. It moves with the TORSO piece. Only: the ankle-length black leather military coat's front panels, the tall stand collar and wide lapels, the two rows of silver domed buttons, the epaulettes, the buckled waist belt with its silver buckle, the stitched seams, and the flared skirt down to the hem at the ankles. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F3 COAT BODY back** → save as `p4-f3-coat-body-back.png`
```
LAYER: F3 COAT BODY BACK, from your F3 full look. It moves with the TORSO piece. Only the parts of it BEHIND the body: the inside of the stand collar behind the neck, the coat lining, the back split and the back hem seen behind the legs. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F3 COAT LEFT SLEEVE front** → save as `p4-f3-coat-sleeve-l-front.png`
```
LAYER: F3 COAT LEFT SLEEVE FRONT, from your F3 full look. It moves with the LEFT ARM piece. Only: the leather coat's LEFT sleeve (on the viewer's right) from the shoulder seam to the cuff, with its buckled cuff strap and silver buckle. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F3 COAT LEFT SLEEVE back** → save as `p4-f3-coat-sleeve-l-back.png`
```
LAYER: F3 COAT LEFT SLEEVE BACK, from your F3 full look. It moves with the LEFT ARM piece. Only the parts of it BEHIND the body: the inside of the leather coat's LEFT sleeve (on the viewer's right) at the cuff. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F3 COAT RIGHT SLEEVE front** → save as `p4-f3-coat-sleeve-r-front.png`
```
LAYER: F3 COAT RIGHT SLEEVE FRONT, from your F3 full look. It moves with the RIGHT ARM piece. Only: the leather coat's RIGHT sleeve (on the viewer's left) from the shoulder seam to the cuff, with its buckled cuff strap and silver buckle. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F3 COAT RIGHT SLEEVE back** → save as `p4-f3-coat-sleeve-r-back.png`
```
LAYER: F3 COAT RIGHT SLEEVE BACK, from your F3 full look. It moves with the RIGHT ARM piece. Only the parts of it BEHIND the body: the inside of the leather coat's RIGHT sleeve (on the viewer's left) at the cuff. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F3 LEFT GLOVE front** → save as `p4-f3-glove-l-front.png`
```
LAYER: F3 LEFT GLOVE FRONT, from your F3 full look. It moves with the LEFT ARM piece. Only: the black leather glove on his LEFT hand (on the viewer's right), fully drawn as if in the pocket, not hidden, up to its cuff at the wrist. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F3 LEFT GLOVE back** → save as `p4-f3-glove-l-back.png`
```
LAYER: F3 LEFT GLOVE BACK, from your F3 full look. It moves with the LEFT ARM piece. Only the parts of it BEHIND the body: the inside of the LEFT glove's cuff at the wrist (on the viewer's right). Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F3 RIGHT GLOVE front** → save as `p4-f3-glove-r-front.png`
```
LAYER: F3 RIGHT GLOVE FRONT, from your F3 full look. It moves with the RIGHT ARM piece. Only: the black leather glove on his RIGHT hand (on the viewer's left), fully drawn as if in the pocket, not hidden, up to its cuff at the wrist. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F3 RIGHT GLOVE back** → save as `p4-f3-glove-r-back.png`
```
LAYER: F3 RIGHT GLOVE BACK, from your F3 full look. It moves with the RIGHT ARM piece. Only the parts of it BEHIND the body: the inside of the RIGHT glove's cuff at the wrist (on the viewer's left). Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F3 TOP BODY front** → save as `p4-f3-top-body-front.png`
```
LAYER: F3 TOP BODY FRONT, from your F3 full look. It moves with the TORSO piece. Only: the fine black knit turtleneck: its high neck around the neck and the knit visible between the lapels. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F3 TOP BODY back** → save as `p4-f3-top-body-back.png`
```
LAYER: F3 TOP BODY BACK, from your F3 full look. It moves with the TORSO piece. Only the parts of it BEHIND the body: the inside back of the turtleneck's neck behind the neck. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F3 TROUSERS WAIST front** → save as `p4-f3-trousers-waist-front.png`
```
LAYER: F3 TROUSERS WAIST FRONT, from your F3 full look. It moves with the TORSO piece. Only: t. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F3 TROUSERS WAIST back** → save as `p4-f3-trousers-waist-back.png`
```
LAYER: F3 TROUSERS WAIST BACK, from your F3 full look. It moves with the TORSO piece. Only the parts of it BEHIND the body: the dark pocket insides and the inner back waistband. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F3 TROUSERS LEFT LEG front** → save as `p4-f3-trousers-leg-l-front.png`
```
LAYER: F3 TROUSERS LEFT LEG FRONT, from your F3 full look. It moves with the LEFT LEG piece. Only: the LEFT black trouser leg (on the viewer's right) from the hip down to where it tucks into the tall boot. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F3 TROUSERS LEFT LEG back** → save as `p4-f3-trousers-leg-l-back.png`
```
LAYER: F3 TROUSERS LEFT LEG BACK, from your F3 full look. It moves with the LEFT LEG piece. Only the parts of it BEHIND the body: the back of the LEFT trouser leg (on the viewer's right) where it tucks inside the boot top. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F3 TROUSERS RIGHT LEG front** → save as `p4-f3-trousers-leg-r-front.png`
```
LAYER: F3 TROUSERS RIGHT LEG FRONT, from your F3 full look. It moves with the RIGHT LEG piece. Only: the RIGHT black trouser leg (on the viewer's left) from the hip down to where it tucks into the tall boot. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F3 TROUSERS RIGHT LEG back** → save as `p4-f3-trousers-leg-r-back.png`
```
LAYER: F3 TROUSERS RIGHT LEG BACK, from your F3 full look. It moves with the RIGHT LEG piece. Only the parts of it BEHIND the body: the back of the RIGHT trouser leg (on the viewer's left) where it tucks inside the boot top. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F3 LEFT SHOE front** → save as `p4-f3-shoe-l-front.png`
```
LAYER: F3 LEFT SHOE FRONT, from your F3 full look. It moves with the LEFT LEG piece. Only: the LEFT tall black leather military boot (on the viewer's right), from just below the knee down to the toe. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F3 LEFT SHOE back** → save as `p4-f3-shoe-l-back.png`
```
LAYER: F3 LEFT SHOE BACK, from your F3 full look. It moves with the LEFT LEG piece. Only the parts of it BEHIND the body: the LEFT boot's sole and heel under the foot and the inside of its top opening (on the viewer's right). Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F3 RIGHT SHOE front** → save as `p4-f3-shoe-r-front.png`
```
LAYER: F3 RIGHT SHOE FRONT, from your F3 full look. It moves with the RIGHT LEG piece. Only: the RIGHT tall black leather military boot (on the viewer's left), from just below the knee down to the toe. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**F3 RIGHT SHOE back** → save as `p4-f3-shoe-r-back.png`
```
LAYER: F3 RIGHT SHOE BACK, from your F3 full look. It moves with the RIGHT LEG piece. Only the parts of it BEHIND the body: the RIGHT boot's sole and heel under the foot and the inside of its top opening (on the viewer's left). Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

#### C1 (Chat 7)

Check the full look and fix one thing per message before any layer. Stack order is the same as Priority 2.

**C1 FULL LOOK** → save as `p4-c1-full.png`
```
Make the EXACT same character as image 9 (1a): same face, hair, smoky round glasses, long curled mustache joined to the goatee, ears, body, slouch, pocket pose, position, scale and framing. Hands stay in the jeans pockets. Body hair like image 3 where skin shows.
The ONLY change is the outfit:
- JACKET: grey washed denim with soft fading at the seams and edges, slightly cropped to the waist, worn OPEN; two flap chest pockets; silver metal buttons; buttoned cuffs.
- TEE: a WASHED BLACK cotton crew-neck tee, soft and slightly faded (never white).
- JEANS: very dark navy denim, BAGGY, wide legs that stack in soft folds on top of the shoes.
- SHOES: clean white leather low-top sneakers.
No brands, logos or text anywhere.
Whole body head to toe, centred, 8% empty margin on every side. Portrait 9:16.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor. Crisp, no blur.
```

**C1 LAYER RULES**
```
Now I'll ask for clothing LAYERS of your C1 full look. Rules for every layer:
- Same canvas size, same position, same scale and same pocket pose as your C1 full look (which matches image 9). Never move, resize, re-pose or redesign anything.
- Draw ONLY the named piece. Everything else is flat solid CHROMA GREEN #00FF00, with no shadow, no gradient, no floor.
- FRONT layer = the part of the piece in front of the body, INCLUDING the soft shadow it casts on him.
- BACK layer = only the parts of the piece behind the body: the inside of a collar behind the neck, the lining and back hem, pocket insides, a shoe sole under the foot.
- The clothes are split into sections: TORSO, LEFT ARM, RIGHT ARM, LEFT LEG, RIGHT LEG. A garment's sleeves go with the arms, its legs go with the legs, its body goes with the torso. Left and right are HIS left and right.
- Every piece EXTENDS past its joint and OVERLAPS its neighbour a little, fully drawn in the overlap, so no gap or seam ever shows. Trouser legs are drawn in full even where a long coat covers them.
- MERGE CHECK: all C1 clothing layers stacked on REAGAN's bare body must look EXACTLY like your C1 full look.
- No brands, logos or text. Clean edges: no halo, no smear, no grey or white fringe, no cut-out look.
Reply "ok" and wait.
```

**C1 COAT BODY front** → save as `p4-c1-coat-body-front.png`
```
LAYER: C1 COAT BODY FRONT, from your C1 full look. It moves with the TORSO piece. Only: the grey washed denim jacket's open front panels, collar, the two flap chest pockets, the silver buttons and the cropped hem at the waist. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C1 COAT BODY back** → save as `p4-c1-coat-body-back.png`
```
LAYER: C1 COAT BODY BACK, from your C1 full look. It moves with the TORSO piece. Only the parts of it BEHIND the body: the inside of the denim collar behind the neck and the jacket's inside seen at the open front. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C1 COAT LEFT SLEEVE front** → save as `p4-c1-coat-sleeve-l-front.png`
```
LAYER: C1 COAT LEFT SLEEVE FRONT, from your C1 full look. It moves with the LEFT ARM piece. Only: the denim jacket's LEFT sleeve (on the viewer's right) from the shoulder seam to the buttoned cuff. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C1 COAT LEFT SLEEVE back** → save as `p4-c1-coat-sleeve-l-back.png`
```
LAYER: C1 COAT LEFT SLEEVE BACK, from your C1 full look. It moves with the LEFT ARM piece. Only the parts of it BEHIND the body: the inside of the denim jacket's LEFT sleeve (on the viewer's right) at the cuff. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C1 COAT RIGHT SLEEVE front** → save as `p4-c1-coat-sleeve-r-front.png`
```
LAYER: C1 COAT RIGHT SLEEVE FRONT, from your C1 full look. It moves with the RIGHT ARM piece. Only: the denim jacket's RIGHT sleeve (on the viewer's left) from the shoulder seam to the buttoned cuff. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C1 COAT RIGHT SLEEVE back** → save as `p4-c1-coat-sleeve-r-back.png`
```
LAYER: C1 COAT RIGHT SLEEVE BACK, from your C1 full look. It moves with the RIGHT ARM piece. Only the parts of it BEHIND the body: the inside of the denim jacket's RIGHT sleeve (on the viewer's left) at the cuff. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C1 TOP BODY front** → save as `p4-c1-top-body-front.png`
```
LAYER: C1 TOP BODY FRONT, from your C1 full look. It moves with the TORSO piece. Only: the washed black crew-neck tee's neckline, chest and hem, seen between the open jacket. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C1 TOP BODY back** → save as `p4-c1-top-body-back.png`
```
LAYER: C1 TOP BODY BACK, from your C1 full look. It moves with the TORSO piece. Only the parts of it BEHIND the body: the inside back of the tee's neckline behind the neck. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C1 TROUSERS WAIST front** → save as `p4-c1-trousers-waist-front.png`
```
LAYER: C1 TROUSERS WAIST FRONT, from your C1 full look. It moves with the TORSO piece. Only: t. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C1 TROUSERS WAIST back** → save as `p4-c1-trousers-waist-back.png`
```
LAYER: C1 TROUSERS WAIST BACK, from your C1 full look. It moves with the TORSO piece. Only the parts of it BEHIND the body: the dark pocket insides and the inner back waistband. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C1 TROUSERS LEFT LEG front** → save as `p4-c1-trousers-leg-l-front.png`
```
LAYER: C1 TROUSERS LEFT LEG FRONT, from your C1 full look. It moves with the LEFT LEG piece. Only: the LEFT leg of the baggy very dark navy jeans (on the viewer's right), wide, from the hip down to where it stacks in soft folds on the sneaker. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C1 TROUSERS LEFT LEG back** → save as `p4-c1-trousers-leg-l-back.png`
```
LAYER: C1 TROUSERS LEFT LEG BACK, from your C1 full look. It moves with the LEFT LEG piece. Only the parts of it BEHIND the body: the inside of the LEFT jeans hem (on the viewer's right). Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C1 TROUSERS RIGHT LEG front** → save as `p4-c1-trousers-leg-r-front.png`
```
LAYER: C1 TROUSERS RIGHT LEG FRONT, from your C1 full look. It moves with the RIGHT LEG piece. Only: the RIGHT leg of the baggy very dark navy jeans (on the viewer's left), wide, from the hip down to where it stacks in soft folds on the sneaker. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C1 TROUSERS RIGHT LEG back** → save as `p4-c1-trousers-leg-r-back.png`
```
LAYER: C1 TROUSERS RIGHT LEG BACK, from your C1 full look. It moves with the RIGHT LEG piece. Only the parts of it BEHIND the body: the inside of the RIGHT jeans hem (on the viewer's left). Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C1 LEFT SHOE front** → save as `p4-c1-shoe-l-front.png`
```
LAYER: C1 LEFT SHOE FRONT, from your C1 full look. It moves with the LEFT LEG piece. Only: the LEFT white leather low-top sneaker (on the viewer's right): its upper and laces. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C1 LEFT SHOE back** → save as `p4-c1-shoe-l-back.png`
```
LAYER: C1 LEFT SHOE BACK, from your C1 full look. It moves with the LEFT LEG piece. Only the parts of it BEHIND the body: the LEFT sneaker's sole and heel under the foot (on the viewer's right). Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C1 RIGHT SHOE front** → save as `p4-c1-shoe-r-front.png`
```
LAYER: C1 RIGHT SHOE FRONT, from your C1 full look. It moves with the RIGHT LEG piece. Only: the RIGHT white leather low-top sneaker (on the viewer's left): its upper and laces. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C1 RIGHT SHOE back** → save as `p4-c1-shoe-r-back.png`
```
LAYER: C1 RIGHT SHOE BACK, from your C1 full look. It moves with the RIGHT LEG piece. Only the parts of it BEHIND the body: the RIGHT sneaker's sole and heel under the foot (on the viewer's left). Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

#### C2 (Chat 8)

Check the full look and fix one thing per message before any layer. Stack order is the same as Priority 2.

**C2 FULL LOOK** → save as `p4-c2-full.png`
```
Make the EXACT same character as image 9 (1a): same face, hair, smoky round glasses, long curled mustache joined to the goatee, ears, body, slouch, pocket pose, position, scale and framing. Hands stay in the pockets as in 1a.
The ONLY change is the outfit, an ANKLE-LENGTH brown leather coat, worn OPEN:
- COAT: aged, DISTRESSED brown leather with a cracked, worn texture and lighter rubbed edges; double-breasted with brass buttons; buckled straps at the cuffs; the hem reaching the ankles.
- FUR: a BIG soft brown-grey fur collar over the shoulders, plus only a THIN fur edge running down both front openings (subtle, not heavy).
- UNDER: a dark charcoal cotton tee, dark navy jeans.
- BOOTS: brown leather lace-up boots.
No brands, logos or text anywhere.
Whole body head to toe, centred, 8% empty margin on every side. Portrait 9:16.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor. Crisp, no blur.
```

**C2 LAYER RULES**
```
Now I'll ask for clothing LAYERS of your C2 full look. Rules for every layer:
- Same canvas size, same position, same scale and same pocket pose as your C2 full look (which matches image 9). Never move, resize, re-pose or redesign anything.
- Draw ONLY the named piece. Everything else is flat solid CHROMA GREEN #00FF00, with no shadow, no gradient, no floor.
- FRONT layer = the part of the piece in front of the body, INCLUDING the soft shadow it casts on him.
- BACK layer = only the parts of the piece behind the body: the inside of a collar behind the neck, the lining and back hem, pocket insides, a shoe sole under the foot.
- The clothes are split into sections: TORSO, LEFT ARM, RIGHT ARM, LEFT LEG, RIGHT LEG. A garment's sleeves go with the arms, its legs go with the legs, its body goes with the torso. Left and right are HIS left and right.
- Every piece EXTENDS past its joint and OVERLAPS its neighbour a little, fully drawn in the overlap, so no gap or seam ever shows. Trouser legs are drawn in full even where a long coat covers them.
- MERGE CHECK: all C2 clothing layers stacked on REAGAN's bare body must look EXACTLY like your C2 full look.
- No brands, logos or text. Clean edges: no halo, no smear, no grey or white fringe, no cut-out look.
Reply "ok" and wait.
```

**C2 COAT BODY front** → save as `p4-c2-coat-body-front.png`
```
LAYER: C2 COAT BODY FRONT, from your C2 full look. It moves with the TORSO piece. Only: the ankle-length distressed brown leather coat's open front panels with the cracked, aged texture, the brass buttons, the big soft brown-grey fur collar over the shoulders, the THIN fur edge down both front openings, and the hem at the ankles. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C2 COAT BODY back** → save as `p4-c2-coat-body-back.png`
```
LAYER: C2 COAT BODY BACK, from your C2 full look. It moves with the TORSO piece. Only the parts of it BEHIND the body: the underside of the fur collar behind the neck, the coat lining and the back hem seen behind the legs. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C2 COAT LEFT SLEEVE front** → save as `p4-c2-coat-sleeve-l-front.png`
```
LAYER: C2 COAT LEFT SLEEVE FRONT, from your C2 full look. It moves with the LEFT ARM piece. Only: the leather coat's LEFT sleeve (on the viewer's right) from the shoulder seam to the cuff, with its buckled cuff strap. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C2 COAT LEFT SLEEVE back** → save as `p4-c2-coat-sleeve-l-back.png`
```
LAYER: C2 COAT LEFT SLEEVE BACK, from your C2 full look. It moves with the LEFT ARM piece. Only the parts of it BEHIND the body: the inside of the leather coat's LEFT sleeve (on the viewer's right) at the cuff. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C2 COAT RIGHT SLEEVE front** → save as `p4-c2-coat-sleeve-r-front.png`
```
LAYER: C2 COAT RIGHT SLEEVE FRONT, from your C2 full look. It moves with the RIGHT ARM piece. Only: the leather coat's RIGHT sleeve (on the viewer's left) from the shoulder seam to the cuff, with its buckled cuff strap. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C2 COAT RIGHT SLEEVE back** → save as `p4-c2-coat-sleeve-r-back.png`
```
LAYER: C2 COAT RIGHT SLEEVE BACK, from your C2 full look. It moves with the RIGHT ARM piece. Only the parts of it BEHIND the body: the inside of the leather coat's RIGHT sleeve (on the viewer's left) at the cuff. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C2 TOP BODY front** → save as `p4-c2-top-body-front.png`
```
LAYER: C2 TOP BODY FRONT, from your C2 full look. It moves with the TORSO piece. Only: the dark charcoal tee's neckline, chest and hem, seen between the open coat. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C2 TOP BODY back** → save as `p4-c2-top-body-back.png`
```
LAYER: C2 TOP BODY BACK, from your C2 full look. It moves with the TORSO piece. Only the parts of it BEHIND the body: the inside back of the tee's neckline behind the neck. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C2 TROUSERS WAIST front** → save as `p4-c2-trousers-waist-front.png`
```
LAYER: C2 TROUSERS WAIST FRONT, from your C2 full look. It moves with the TORSO piece. Only: t. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C2 TROUSERS WAIST back** → save as `p4-c2-trousers-waist-back.png`
```
LAYER: C2 TROUSERS WAIST BACK, from your C2 full look. It moves with the TORSO piece. Only the parts of it BEHIND the body: the dark pocket insides and the inner back waistband. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C2 TROUSERS LEFT LEG front** → save as `p4-c2-trousers-leg-l-front.png`
```
LAYER: C2 TROUSERS LEFT LEG FRONT, from your C2 full look. It moves with the LEFT LEG piece. Only: the LEFT dark navy jeans leg (on the viewer's right) from the hip down to the hem over the boot. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C2 TROUSERS LEFT LEG back** → save as `p4-c2-trousers-leg-l-back.png`
```
LAYER: C2 TROUSERS LEFT LEG BACK, from your C2 full look. It moves with the LEFT LEG piece. Only the parts of it BEHIND the body: the inside of the LEFT jeans hem (on the viewer's right). Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C2 TROUSERS RIGHT LEG front** → save as `p4-c2-trousers-leg-r-front.png`
```
LAYER: C2 TROUSERS RIGHT LEG FRONT, from your C2 full look. It moves with the RIGHT LEG piece. Only: the RIGHT dark navy jeans leg (on the viewer's left) from the hip down to the hem over the boot. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C2 TROUSERS RIGHT LEG back** → save as `p4-c2-trousers-leg-r-back.png`
```
LAYER: C2 TROUSERS RIGHT LEG BACK, from your C2 full look. It moves with the RIGHT LEG piece. Only the parts of it BEHIND the body: the inside of the RIGHT jeans hem (on the viewer's left). Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C2 LEFT SHOE front** → save as `p4-c2-shoe-l-front.png`
```
LAYER: C2 LEFT SHOE FRONT, from your C2 full look. It moves with the LEFT LEG piece. Only: the LEFT brown leather lace-up boot (on the viewer's right): its upper and laces. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C2 LEFT SHOE back** → save as `p4-c2-shoe-l-back.png`
```
LAYER: C2 LEFT SHOE BACK, from your C2 full look. It moves with the LEFT LEG piece. Only the parts of it BEHIND the body: the LEFT boot's sole and heel under the foot (on the viewer's right). Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C2 RIGHT SHOE front** → save as `p4-c2-shoe-r-front.png`
```
LAYER: C2 RIGHT SHOE FRONT, from your C2 full look. It moves with the RIGHT LEG piece. Only: the RIGHT brown leather lace-up boot (on the viewer's left): its upper and laces. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C2 RIGHT SHOE back** → save as `p4-c2-shoe-r-back.png`
```
LAYER: C2 RIGHT SHOE BACK, from your C2 full look. It moves with the RIGHT LEG piece. Only the parts of it BEHIND the body: the RIGHT boot's sole and heel under the foot (on the viewer's left). Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

#### C3 (Chat 9)

Check the full look and fix one thing per message before any layer. Stack order is the same as Priority 2.

**C3 FULL LOOK** → save as `p4-c3-full.png`
```
Make the EXACT same character as image 9 (1a): same face, hair, smoky round glasses, long curled mustache joined to the goatee, ears, body, slouch, pocket pose, position, scale and framing. Hands stay in the trouser pockets.
The ONLY change is the outfit:
- JACKET: wide, BOXY, dropped shoulders, worn OPEN; soft short-hair cow print with BIG irregular white-and-black patches.
- TEE: plain black crew-neck tee, tucked in.
- BELT: a thin black leather belt.
- TROUSERS: relaxed, pale CREAM, plain (not white, not cow print), soft straight leg.
- BOOTS: tan suede ankle boots.
No brands, logos or text anywhere.
Whole body head to toe, centred, 8% empty margin on every side. Portrait 9:16.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor. Crisp, no blur.
```

**C3 LAYER RULES**
```
Now I'll ask for clothing LAYERS of your C3 full look. Rules for every layer:
- Same canvas size, same position, same scale and same pocket pose as your C3 full look (which matches image 9). Never move, resize, re-pose or redesign anything.
- Draw ONLY the named piece. Everything else is flat solid CHROMA GREEN #00FF00, with no shadow, no gradient, no floor.
- FRONT layer = the part of the piece in front of the body, INCLUDING the soft shadow it casts on him.
- BACK layer = only the parts of the piece behind the body: the inside of a collar behind the neck, the lining and back hem, pocket insides, a shoe sole under the foot.
- The clothes are split into sections: TORSO, LEFT ARM, RIGHT ARM, LEFT LEG, RIGHT LEG. A garment's sleeves go with the arms, its legs go with the legs, its body goes with the torso. Left and right are HIS left and right.
- Every piece EXTENDS past its joint and OVERLAPS its neighbour a little, fully drawn in the overlap, so no gap or seam ever shows. Trouser legs are drawn in full even where a long coat covers them.
- MERGE CHECK: all C3 clothing layers stacked on REAGAN's bare body must look EXACTLY like your C3 full look.
- No brands, logos or text. Clean edges: no halo, no smear, no grey or white fringe, no cut-out look.
Reply "ok" and wait.
```

**C3 COAT BODY front** → save as `p4-c3-coat-body-front.png`
```
LAYER: C3 COAT BODY FRONT, from your C3 full look. It moves with the TORSO piece. Only: the wide, boxy cow-print jacket's open front panels, collar and hem, with the big white-and-black patches. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C3 COAT BODY back** → save as `p4-c3-coat-body-back.png`
```
LAYER: C3 COAT BODY BACK, from your C3 full look. It moves with the TORSO piece. Only the parts of it BEHIND the body: the inside of the jacket collar behind the neck and the jacket's inside seen at the open front. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C3 COAT LEFT SLEEVE front** → save as `p4-c3-coat-sleeve-l-front.png`
```
LAYER: C3 COAT LEFT SLEEVE FRONT, from your C3 full look. It moves with the LEFT ARM piece. Only: the cow-print jacket's LEFT sleeve (on the viewer's right), from the dropped shoulder to the cuff. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C3 COAT LEFT SLEEVE back** → save as `p4-c3-coat-sleeve-l-back.png`
```
LAYER: C3 COAT LEFT SLEEVE BACK, from your C3 full look. It moves with the LEFT ARM piece. Only the parts of it BEHIND the body: the inside of the cow-print jacket's LEFT sleeve (on the viewer's right) at the cuff. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C3 COAT RIGHT SLEEVE front** → save as `p4-c3-coat-sleeve-r-front.png`
```
LAYER: C3 COAT RIGHT SLEEVE FRONT, from your C3 full look. It moves with the RIGHT ARM piece. Only: the cow-print jacket's RIGHT sleeve (on the viewer's left), from the dropped shoulder to the cuff. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C3 COAT RIGHT SLEEVE back** → save as `p4-c3-coat-sleeve-r-back.png`
```
LAYER: C3 COAT RIGHT SLEEVE BACK, from your C3 full look. It moves with the RIGHT ARM piece. Only the parts of it BEHIND the body: the inside of the cow-print jacket's RIGHT sleeve (on the viewer's left) at the cuff. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C3 TOP BODY front** → save as `p4-c3-top-body-front.png`
```
LAYER: C3 TOP BODY FRONT, from your C3 full look. It moves with the TORSO piece. Only: the plain black crew-neck tee's neckline and chest, tucked into the trousers. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C3 TOP BODY back** → save as `p4-c3-top-body-back.png`
```
LAYER: C3 TOP BODY BACK, from your C3 full look. It moves with the TORSO piece. Only the parts of it BEHIND the body: the inside back of the tee's neckline behind the neck. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C3 TROUSERS WAIST front** → save as `p4-c3-trousers-waist-front.png`
```
LAYER: C3 TROUSERS WAIST FRONT, from your C3 full look. It moves with the TORSO piece. Only: t. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C3 TROUSERS WAIST back** → save as `p4-c3-trousers-waist-back.png`
```
LAYER: C3 TROUSERS WAIST BACK, from your C3 full look. It moves with the TORSO piece. Only the parts of it BEHIND the body: the dark pocket insides and the inner back waistband. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C3 TROUSERS LEFT LEG front** → save as `p4-c3-trousers-leg-l-front.png`
```
LAYER: C3 TROUSERS LEFT LEG FRONT, from your C3 full look. It moves with the LEFT LEG piece. Only: the LEFT pale cream trouser leg (on the viewer's right), relaxed and straight, from the hip down to the hem over the boot. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C3 TROUSERS LEFT LEG back** → save as `p4-c3-trousers-leg-l-back.png`
```
LAYER: C3 TROUSERS LEFT LEG BACK, from your C3 full look. It moves with the LEFT LEG piece. Only the parts of it BEHIND the body: the inside of the LEFT trouser leg's hem (on the viewer's right). Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C3 TROUSERS RIGHT LEG front** → save as `p4-c3-trousers-leg-r-front.png`
```
LAYER: C3 TROUSERS RIGHT LEG FRONT, from your C3 full look. It moves with the RIGHT LEG piece. Only: the RIGHT pale cream trouser leg (on the viewer's left), relaxed and straight, from the hip down to the hem over the boot. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C3 TROUSERS RIGHT LEG back** → save as `p4-c3-trousers-leg-r-back.png`
```
LAYER: C3 TROUSERS RIGHT LEG BACK, from your C3 full look. It moves with the RIGHT LEG piece. Only the parts of it BEHIND the body: the inside of the RIGHT trouser leg's hem (on the viewer's left). Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C3 LEFT SHOE front** → save as `p4-c3-shoe-l-front.png`
```
LAYER: C3 LEFT SHOE FRONT, from your C3 full look. It moves with the LEFT LEG piece. Only: the LEFT tan suede ankle boot (on the viewer's right): its upper. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C3 LEFT SHOE back** → save as `p4-c3-shoe-l-back.png`
```
LAYER: C3 LEFT SHOE BACK, from your C3 full look. It moves with the LEFT LEG piece. Only the parts of it BEHIND the body: the LEFT boot's sole and heel under the foot (on the viewer's right). Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C3 RIGHT SHOE front** → save as `p4-c3-shoe-r-front.png`
```
LAYER: C3 RIGHT SHOE FRONT, from your C3 full look. It moves with the RIGHT LEG piece. Only: the RIGHT tan suede ankle boot (on the viewer's left): its upper. Include the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap. Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

**C3 RIGHT SHOE back** → save as `p4-c3-shoe-r-back.png`
```
LAYER: C3 RIGHT SHOE BACK, from your C3 full look. It moves with the RIGHT LEG piece. Only the parts of it BEHIND the body: the RIGHT boot's sole and heel under the foot (on the viewer's left). Draw nothing else: no skin, no other clothes. Same canvas, position, scale and pocket pose.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

---

## Consistency tips

1. **Same references every time.** Same files, same order. Never swap in a "nicer" one mid-way.
2. **Edit, don't restart.** 1b and every layer are made from 1a / 1b in the same chat; each combo's layers are made from its full look in the same chat. A fresh prompt gives a new person.
3. **Lock the face.** 04 is the master (05 = its face close-up); ears only from 01; casual outfit and body hair only from 03 (never its defective mustache); mustache shape only from 06 (07/08 when asked), ignoring the crops' edge defects; 02 is a loose body guide only (04 and 03 win where they differ). If it drifts: "The face changed. Put back the exact face from image 4; change nothing else." Don't accept a drifted face.
4. **One fix per message.** Short and specific: "the coat collar is cut flat; give it a real collar, change nothing else."
5. **Drift after many turns?** Start a fresh chat: identity lock + the same 8 images (01–08) + your approved `p1a-formal-full.png` (and `p1b-casual-full.png` for C0 layers), then say which is which.
6. **Never change the aspect ratio** (9:16) or a background colour. Never crop or zoom on the phone.
7. **Download, don't screenshot.**
8. **Save generations:** see "Save generations" in section 0.

### Order to generate

1. **Priority 1** (Chat 1): lock → **1a F0 formal full** (green, get it right) → **1b C0 casual full** (magenta). Check both before anything else.
2. **Priority 2** (Chat 1): layer rules → 2.1 base body (5 pieces) → 2.2 hair → 2.3 F0 clothes (18, green) → 2.4 C0 clothes (16, magenta) → 2.5 mustache + glasses.
3. **Priority 3** (Chat 2): F0 turnaround, front first.
4. **Priority 4**: Chat 3 mustaches + sunglasses → Chats 4–9, one combo each (F1, F2, F3, C1, C2, C3): full look first, then its layers.

**Total: 175 images:**
- Priority 1 = **2**
- Priority 2 = **43** (5 body pieces, 2 hair, 18 F0 clothes, 16 C0 clothes, mustache + glasses)
- Priority 3 = **4** (F0 front, left, back, right)
- Priority 4 = **126** (5 mustache variants; 3 sunglasses; 6 full looks; 112 combo layers: F1 18, F2 18, F3 22, C1 18, C2 18, C3 18)

One-line fixes come on top.

---

## Which output goes where

| Output | Goes to | Used for |
|---|---|---|
| `p1a-formal-full.png`, `p1b-casual-full.png` | review; the check image every F0 / C0 layer stack must match | hero F0 and C0 looks |
| `p2-*.png` (5 body pieces, hair, F0 and C0 clothes, default mustache, glasses) | **2D hero kit** (`public/v2-assets/character/kit/`, after background removal and Boss's OK) | homepage hero split |
| `p3-f0-*.png` | **Meshy Multi-Image to 3D** (meshy-7.5), as a test | /stats 3D body |
| `p4-mustache-*.png`, `p4-glasses-*.png` | 2D hero kit | mustache and sunglasses options |
| `p4-<combo>-full.png` | review; the check image that combo's layer stack must match | outfit options |
| `p4-<combo>-*-front/back.png` | 2D hero kit wardrobe | swappable outfits on the same body |

Every image has its green or magenta background removed on the PC first. Nothing is uploaded or wired until Boss reviews the results.

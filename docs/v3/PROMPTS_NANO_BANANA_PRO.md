# Avatar regeneration: Nano Banana Pro prompts (v3, 2026-12-15)

Copy-paste prompts for the **Gemini app** (Nano Banana Pro), run by hand on the phone. One block = one message. Nothing here touches the site.

Goal: one clean version of his MASTER image (pack 04, only the ears changed), made in **4 priorities**:
1. **Two full characters**: the 2 main looks, **F0** formal (exactly image 04) and **C0** casual (exactly image 03's outfit). Nothing else until they look right.
2. **Layers of those 2 main looks** for the homepage hero (2D), in the same pocket pose: body pieces, hair, the default mustache, glasses, F0 clothes and C0 clothes.
3. **Variants**: the other mustaches, and 6 new outfit combos (F1–F3, C1–C3), each as a full look plus its clothing layers.
4. **One A-pose turnaround** (4 separate views) of F0, as a test for the 3D body.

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
- **MAGENTA #FF00FF** for anything with green in it. C0's Hawaiian shirt has green leaves, so **1b and every C0 layer** go on magenta. None of the 6 Priority 3 combos has green, so they all go on green.

Always flat: no shadow, no gradient, no floor.

**After generating:** the background colour is removed on the PC (tell Claude "process the Gemini kit"), which makes the final transparent PNG. Nobody paints or erases visible pixels (see the asset rules).

### Save generations (they're limited)
1. Each image's background colour is fixed in advance (listed above and in every prompt). Never ask for a different one.
2. Generate **Priority 1 first** and check it before anything else.
3. Every later image uses the approved Priority 1 images as references (in Chat 1 they're already in the chat; in every later chat attach `p1a-formal-full.png`), so nothing drifts.
4. Don't regenerate anything already approved. Fix small issues with a one-line edit ("the collar is cut flat; give it a real collar, change nothing else"), not a full redo.

### Chats
- **Chat 1**: Priority 1 and Priority 2 (the 2 main looks and their layers).
- **Chat 2**: Priority 3a (mustache variants).
- **Chats 3–8**: one fresh chat per outfit combo (F1, F2, F3, C1, C2, C3), so a long chat never drifts.
- **Chat 9**: Priority 4 (the F0 turnaround).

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

Split 1a (F0) and 1b (C0) into layers, in the same pocket pose. It's only a layer setup, nothing redesigned. Only these two looks are layered here; the variants are in Priority 3.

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

```
LAYER: BODY TORSO, from 1a. Only the HEAD + NECK + TORSO: completely bald head (ears like image 1), clean-shaven face exactly like 1a, NO glasses, neck, the whole chest and stomach fully drawn in bare skin, and the small plain dark shorts. No arms, no legs below the shorts.
Extend a little into the shoulders (under where the arms attach) and down past the shorts' hem, so the arms and legs overlap it.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```
```
LAYER: BODY LEFT ARM, from 1a. Only his LEFT arm (on the viewer's right) in bare skin, from the shoulder down to the hand: same pocket pose, the hand fully VISIBLE (as if in the pocket, not hidden).
Extend up into the shoulder and a little onto the torso, so it overlaps with no gap. Light arm and hand hair like image 3.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```
```
LAYER: BODY RIGHT ARM, from 1a. Same as the left arm, for his RIGHT arm (on the viewer's left).
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```
```
LAYER: BODY LEFT LEG, from 1a. Only his LEFT leg (on the viewer's right) in bare skin, from the waist down to the bare foot, same stance.
Extend up past the waist and hip, under the shorts, so it overlaps the torso with no gap. Leg hair like image 3.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```
```
LAYER: BODY RIGHT LEG, from 1a. Same as the left leg, for his RIGHT leg (on the viewer's left).
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

### 2.2 Hair (front + back)

```
LAYER: HAIR FRONT, from 1a. Only the part of his big wild black curly hair in front of and around the head: natural hairline with fine baby hairs, tight against the ears, no filled shape round the ears or jaw, dark soft strand tips, no grey outlines. Includes the soft shadow it casts on his forehead. Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```
```
LAYER: HAIR BACK, from 1a. Only the hair behind the head and neck (the volume seen around and behind the head). Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

### How the clothes layers are asked for

One message per layer, from this template:
```
LAYER: [PIECE] [FRONT or BACK], from [1a or 1b]. It moves with the [TORSO / LEFT ARM / RIGHT ARM / LEFT LEG / RIGHT LEG] piece. Only: [WHAT]. FRONT includes the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap.
[BACKGROUND]
```
"Left" and "right" are his own; a left piece is on the viewer's right.

### 2.3 Formal clothes (from 1a, all on CHROMA GREEN #00FF00)

| Layer | Moves with | Front = | Back = |
|---|---|---|---|
| Coat body | torso | panels, lapels, popped collar, pocket flaps, hem | inside of the collar behind the neck, lining, back hem behind the legs |
| Coat left sleeve | left arm | the sleeve from the shoulder seam to the wrist | the sleeve's inside at the cuff |
| Coat right sleeve | right arm | same, right | same, right |
| Tee body | torso | neckline on the collarbone (a real neckline, never a flat cut), chest, hem | inside back of the neckline behind the neck |
| Trousers waist | torso | waistband, hips, pocket openings over the wrists | dark pocket insides, inner back waistband |
| Trousers left leg | left leg | the leg from the hip to the hem over the boot | inside of the hem |
| Trousers right leg | right leg | same, right | same, right |
| Left boot | left leg | upper and laces | sole and heel under the foot |
| Right boot | right leg | same, right | same, right |

**18 layers** (9 parts × front + back). The tee's sleeves are hidden under the coat, so the tee has no sleeve parts.

### 2.4 Casual clothes (from 1b, all on MAGENTA #FF00FF)

| Layer | Moves with | Front = | Back = |
|---|---|---|---|
| Hawaiian shirt body | torso | front panels, buttons, collar points, clean straight hem | collar band and inside of the collar behind the neck, inside seen through the open neck |
| Hawaiian left sleeve | left arm | the short sleeve from the shoulder seam | the sleeve's inside at the opening |
| Hawaiian right sleeve | right arm | same, right | same, right |
| Shorts waist | torso | waistband, drawstring, hips, pocket openings over the wrists | dark pocket insides, inner back waistband |
| Shorts left leg | left leg | the leg from the hip to the hem | inside of the hem |
| Shorts right leg | right leg | same, right | same, right |
| Left sandal | left leg | the yellow strap over the foot and between the toes | the yellow sole under the foot |
| Right sandal | right leg | same, right | same, right |

**16 layers** (8 parts × front + back).

### 2.5 Front-only: mustache and glasses (from 1a)

```
LAYER: MUSTACHE (default, image 6's shape): his long black curled mustache JOINED at both mouth corners to the pointed goatee, one continuous piece, exactly 1a's size and position. Mustache shape only from image 6; ignore its cheeks and edges. Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```
```
LAYER: GLASSES, from 1a. Only the round dark-bronze wire glasses: frames, bridge, nose pads, temple arms until they go behind the hair. Lenses with a slight smoky tint, still see-through. Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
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

## Priority 3: variants (Chats 2–8)

Every variant is the same REAGAN as 1a: **his face, hair, smoky glasses and default mustache (image 6) stay**, unless the variant is a mustache. Same pocket pose, canvas, position and scale as 1a, so every variant layer stacks on the Priority 2 body pieces.

### 3a. Mustache variants (Chat 2)

Front-only layers, at the same position as `p2-mustache-long.png`. Start Chat 2 with the lock + image 9 (see "Chats" in section 0).

```
LAYER: MUSTACHE SHORT STUBBLE, image 7's shape: short even stubble on the upper lip and chin, at 1a's (image 9's) position and scale. Mustache shape only from image 7. Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```
```
LAYER: MUSTACHE MEDIUM: the same curled mustache as image 6 at about two-thirds of its length, joined to a slightly shorter pointed goatee, at 1a's (image 9's) position and scale. Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```
```
LAYER: MUSTACHE SHORT: a short, neat mustache with no curl and a small pointed goatee, at 1a's (image 9's) position and scale. Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```
Clean shave (image 8) = **no layer**: the base body is already clean-shaven.

### 3b. Outfit combos (Chats 3–8, one fresh chat each)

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

None of F1–C3 has green, so **every combo image is on CHROMA GREEN #00FF00**. No brands, no logos, no text on any garment.

Each combo = **1 full look** (`p3-<combo>-full.png`), then **its clothing layers**, split per body section, front and back, exactly like Priority 2. The body, hair, mustache and glasses are reused from Priority 2; only the clothes are new.

**How to run a combo:**
1. Fresh chat: the identity lock, then image 9 (`p1a-formal-full.png`), "Image 9 is 1a, the approved formal look. Use it as the base."
2. Paste the combo's full-look prompt below. Check it, fix one thing per message, save as `p3-<combo>-full.png`.
3. Paste the Priority 2 layer rules, but say "of your full look" instead of "of image 1a / 1b".
4. One message per layer, from the combo layer template, for each part in the combo's parts table.

#### Full-look prompts

**F1**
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

**F2**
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

**F3**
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

**C1**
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

**C2**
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

**C3**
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

#### Combo layer template

```
LAYER: [PART] [FRONT or BACK], from your [COMBO] full look. It moves with the [TORSO / LEFT ARM / RIGHT ARM / LEFT LEG / RIGHT LEG] piece. Only: [WHAT]. FRONT includes the soft shadow it casts on him. Extend a little past the joint so it overlaps its neighbour with no gap.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

FRONT and BACK mean the same as in Priority 2 (back = collar insides, lining, back hem, pocket insides, soles). "Left" and "right" are his own.

#### Combo parts (each part = a front + a back layer)

| Combo | Torso | Left arm + right arm | Left leg + right leg | Layers |
|---|---|---|---|---|
| F1 | coat body (jacket, with pocket square), top body (shirt, collar over the lapels), trousers waist | coat sleeves | trouser legs, loafers | 9 parts = **18** |
| F2 | coat body (trench, with belt and storm flap), top body (shirt), trousers waist | coat sleeves (with cuff straps) | trouser legs, oxfords | 9 parts = **18** |
| F3 | coat body (with collar, belt, skirt), top body (turtleneck), trousers waist | coat sleeves (with cuff straps), gloves | trouser legs, boots | 11 parts = **22** |
| C1 | coat body (denim jacket), top body (tee), trousers waist (jeans) | coat sleeves | trouser legs (jeans), sneakers | 9 parts = **18** |
| C2 | coat body (with fur collar and fur edge), top body (tee), trousers waist (jeans) | coat sleeves (with cuff straps) | trouser legs (jeans), boots | 9 parts = **18** |
| C3 | coat body (cow-print jacket), top body (tee), trousers waist (with belt) | coat sleeves | trouser legs, boots | 9 parts = **18** |

The top's sleeves are hidden under the outer layer in every combo, so tops have no sleeve parts. Where a long coat hides most of the legs, the trouser-leg layers still draw the full leg (it's covered in the stack, but needed when the coat is swapped).

**112 combo layers + 6 full looks.**

### Save names
- Mustaches: `p3-mustache-stubble.png`, `p3-mustache-medium.png`, `p3-mustache-short.png`
- Full looks: `p3-f1-full.png`, `p3-f2-full.png`, `p3-f3-full.png`, `p3-c1-full.png`, `p3-c2-full.png`, `p3-c3-full.png`
- Layers: `p3-<combo>-<part>-front.png` / `-back.png`, with the same part names in every combo:
  - torso: `coat-body`, `top-body`, `trousers-waist`
  - arms: `coat-sleeve-l`, `coat-sleeve-r`, and for F3 `glove-l`, `glove-r`
  - legs: `trousers-leg-l`, `trousers-leg-r`, `shoe-l`, `shoe-r`
  - e.g. `p3-f1-coat-body-front.png`, `p3-c2-shoe-l-back.png`, `p3-f3-glove-r-front.png`

Stack order is the same as Priority 2 (gloves go with the sleeves, over the hand).

---

## Priority 4: F0 A-pose turnaround (Chat 9)

A test for the 3D body: only the main formal look (F0), in **4 separate images, one view each**: FRONT, LEFT 90°, BACK, RIGHT 90°. Same A-pose, scale, lighting and framing in all four; whole body head to toe; crisp, no blur, no extra objects.

Start Chat 9 with the identity lock + image 9 (see "Chats" in section 0).

```
P4 FRONT. Make REAGAN exactly as image 9 (1a): the same face, hair, smoky glasses, mustache and goatee, ears, and image 4's outfit exactly.
A-POSE: arms straight, angled down about 45° from the body, palms facing his thighs, fingers relaxed and open, nothing in his hands, the coat hanging naturally from the arms. Feet hip-width apart, his natural slouch and long forward-leaning neck.
FRONT view. Whole body head to toe, centred, 8% empty margin on every side. Portrait 9:16.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor, no text. Crisp and clear, no blur, no extra objects.
```
```
P4 LEFT. Same character, same A-pose, scale, lighting and framing as the P4 front, turned a TRUE 90° so we see his LEFT side in profile (he faces the left edge).
Body: follow image 2's side view as closely as possible (the slouch, the long neck bending forward, slightly curved), adjusting only slightly so he stays the same person as image 4. Slim, never fit or muscular.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor, no text. Crisp, no blur.
```
```
P4 BACK. Same character, same A-pose, scale, lighting and framing as the P4 front, seen from directly BEHIND: back of the hair, the coat's back and hem, the heels.
Body: follow image 2's back view as closely as possible, same slouch and forward-leaning neck.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor, no text. Crisp, no blur.
```
```
P4 RIGHT. Same character, same A-pose, scale, lighting and framing as the P4 front, turned a TRUE 90° so we see his RIGHT side in profile (he faces the right edge). The exact mirror of the P4 left view's pose, with his real right side (coat details on that side).
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor, no text. Crisp, no blur.
```

Save as `p4-f0-front.png`, `p4-f0-left.png`, `p4-f0-back.png`, `p4-f0-right.png`.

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
2. **Priority 2** (Chat 1): layer rules → **2.1 base body (5 pieces)** → 2.2 hair → 2.3 F0 clothes (18, green) → 2.4 C0 clothes (16, magenta) → 2.5 mustache + glasses.
3. **Priority 3**: Chat 2 mustache variants → Chats 3–8, one combo each (F1, F2, F3, C1, C2, C3): full look first, then its layers.
4. **Priority 4** (Chat 9): F0 turnaround, front first.

**Total: 170 images:**
- Priority 1 = **2**
- Priority 2 = **43** (5 body pieces, 2 hair, 18 F0 clothes, 16 C0 clothes, mustache + glasses)
- Priority 3 = **121** (3 mustache variants; 6 full looks; 112 combo layers: F1 18, F2 18, F3 22, C1 18, C2 18, C3 18)
- Priority 4 = **4**

One-line fixes come on top.

---

## Which output goes where

| Output | Goes to | Used for |
|---|---|---|
| `p1a-formal-full.png`, `p1b-casual-full.png` | review; the check image every F0 / C0 layer stack must match | hero F0 and C0 looks |
| `p2-*.png` (5 body pieces, hair, F0 and C0 clothes, default mustache, glasses) | **2D hero kit** (`public/v2-assets/character/kit/`, after background removal and Boss's OK) | homepage hero split |
| `p3-mustache-*.png` | 2D hero kit | mustache options |
| `p3-<combo>-full.png` | review; the check image that combo's layer stack must match | outfit options |
| `p3-<combo>-*-front/back.png` | 2D hero kit wardrobe | swappable outfits on the same body |
| `p4-f0-*.png` | **Meshy Multi-Image to 3D** (meshy-7.5), as a test | /stats 3D body |

Every image has its green or magenta background removed on the PC first. Nothing is uploaded or wired until Boss reviews the results.

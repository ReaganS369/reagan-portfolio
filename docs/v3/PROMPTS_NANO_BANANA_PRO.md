# Avatar regeneration: Nano Banana Pro prompts (v3, 2026-12-15)

Copy-paste prompts for the **Gemini app** (Nano Banana Pro), run by hand on the phone. One block = one message. Nothing here touches the site.

Goal: one clean version of his MASTER image (pack 04, only the ears changed), made in **3 priorities**:
1. **Two full characters**: formal (04) and casual (03's outfit). Nothing else until they look right.
2. **Those two split into layers** for the homepage hero (2D), in the same pocket pose.
3. **A-pose turnarounds** (4 separate views each) for the /stats 3D body: the base, the dressed formal and casual characters, and each outfit piece on its own.

Every image is generated on a **flat solid key colour** (chroma green, or magenta for anything casual) and made transparent on the PC.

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
- **MAGENTA #FF00FF** for anything with green in it. The Hawaiian shirt has green leaves, so **all casual images** (1b, every casual layer, the casual turnarounds and the casual pieces) go on magenta.

Always flat: no shadow, no gradient, no floor.

**After generating:** the background colour is removed on the PC (tell Claude "process the Gemini kit"), which makes the final transparent PNG. Nobody paints or erases visible pixels (see the asset rules).

### Save generations (they're limited)
1. Each image's background colour is fixed in advance (listed above and in every prompt). Never ask for a different one.
2. Generate **Priority 1 first** and check it before anything else.
3. Every later image uses the approved Priority 1 images as references (in Chat 1 they're already in the chat; in Chat 2 attach them), so nothing drifts.
4. Don't regenerate anything already approved. Fix small issues with a one-line edit ("the collar is cut flat; give it a real collar, change nothing else"), not a full redo.

### Chats
- **Chat 1**: Priority 1 and Priority 2 (the full characters and their layers).
- **Chat 2**: Priority 3 (the turnarounds). Start it with the identity lock, then attach your approved `p1a-formal-full.png`, `p1b-casual-full.png` and `p2-base-body.png` as images 9, 10 and 11.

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

### 1a. Formal full

Attach: nothing new (the lock images are already in the chat).

```
Make REAGAN full body, FRONT view: image 4 EXACTLY, in its pocket pose and its outfit (long black leather coat, black tee, black trousers, black boots). Same face, hair, glasses, mustache and goatee, proportions, stance and every detail; image 5 for face detail.
The ONLY change: his ears are replaced with the ears from image 1 (slightly smaller, subtly pointed at the top).
Whole body visible, head to toe, centred, 8% empty margin on every side. Portrait 9:16.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor. No text. Crisp, no blur.
```

Check: is it image 4 with only the ears changed? If not, one fix per message ("the face changed; put back image 4's face exactly, change nothing else"). Save as `p1a-formal-full.png`.

### 1b. Casual full

```
Make the EXACT same character as your last image (1a): same face, hair, glasses, mustache and goatee, body, pose, position, scale, framing and every detail.
The ONLY change is the outfit: image 3's pink hibiscus Hawaiian shirt (full camp collar round the neck, clean straight hem), its pale yellow drawstring shorts, and its yellow flip-flops on his feet. Hands stay in the pockets.
Body hair like image 3 where skin shows: more on the legs, light on the arms and hands. Take nothing else from image 3 (not its face, hair, glasses or mustache).
Flat solid MAGENTA #FF00FF background: no shadow, no gradient, no floor. (The shirt has green leaves.) No text. Crisp, no blur.
```

Save as `p1b-casual-full.png`.

---

## Priority 2: the layers (Chat 1)

Split 1a and 1b into layers, in the same pocket pose. It's only a layer setup, nothing redesigned: stacked, the layers must look **exactly** like 1a and 1b.

### Layer rules (paste once, before the first layer)

```
Now I'll ask for LAYERS of image 1a (formal) and image 1b (casual). Rules for every layer:
- Same canvas size, same position, same scale and same pocket pose as 1a. Never move, resize, re-pose or redesign anything.
- Draw ONLY the named piece. Everything else is the flat solid background colour named in that layer's prompt (CHROMA GREEN #00FF00, or MAGENTA #FF00FF for casual pieces), with no shadow, no gradient, no floor.
- FRONT layer = the part of the piece in front of the body, INCLUDING the soft shadow it casts on him.
- BACK layer = only the parts of the piece behind the body: the inside of a collar behind the neck, the coat lining and back hem, hair behind the head, a shoe sole under the foot.
- Where a piece goes under another, continue it a little, so the stacked layers never show a gap.
- Stacked in order, the layers must look EXACTLY like 1a (formal) or 1b (casual).
- Clean edges: no halo, no smear, no grey or white fringe, no cut-out look.
Reply "ok" and wait.
```

Each layer below is one message.

### 2.1 Base body

```
LAYER: BASE BODY, from 1a. Same REAGAN, same pose, same position and scale, but: completely BALD (smooth scalp), NO mustache, NO goatee, no stubble, NO glasses. He wears only small plain dark shorts.
Hands in the same pocket position, but fully VISIBLE (as if in the pockets, not hidden). Ears like image 1. Body hair like image 3: more on the legs, light on the arms, hands and chest.
Everything else exactly like 1a: face, skin, neck, slouch, proportions. Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```
Save as `p2-base-body.png`.

### 2.2 Hair (front + back)

```
LAYER: HAIR FRONT, from 1a. Only the part of his big wild black curly hair in front of and around the head: natural hairline with fine baby hairs, tight against the ears, no filled shape round the ears or jaw, dark soft strand tips, no grey outlines. Includes the soft shadow it casts on his forehead. Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```
```
LAYER: HAIR BACK, from 1a. Only the hair behind the head and neck (the volume seen around and behind the head). Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

### 2.3 Formal clothes (from 1a), front + back each

```
LAYER: COAT FRONT, from 1a. Only the long black leather coat's front: panels, lapels, popped collar points, sleeves to the wrists, pocket edges over his hands, with the shadow it casts on him. Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```
```
LAYER: COAT BACK, from 1a. Only the coat parts behind the body: inside of the collar behind the neck, the lining, the back hem behind the legs. Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```
```
LAYER: TEE FRONT, from 1a. Only the black tee where it shows: neckline sitting on the collarbone (a real neckline, never a flat cut), chest, hem, with its shadow. Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```
```
LAYER: TEE BACK, from 1a. Only the inside back of the tee's neckline, behind the neck. Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```
```
LAYER: TROUSERS FRONT, from 1a. Only the black trousers: waistband, legs, pocket openings over the wrists, hems over the boots, with their shadow. Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```
```
LAYER: TROUSERS BACK, from 1a. Only the dark insides of the pockets and the inner back waistband. Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```
```
LAYER: BOOTS FRONT, from 1a. Only the black boots' uppers and laces, on his feet. Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```
```
LAYER: BOOTS BACK, from 1a. Only the soles and heels under the feet. No floor shadow. Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

### 2.4 Casual clothes (from 1b), front + back each

```
LAYER: HAWAIIAN SHIRT FRONT, from 1b. Only the shirt's front panels, buttons, short sleeves, collar points and clean straight hem, with the shadow it casts on him. Flat solid MAGENTA #FF00FF background: no shadow, no gradient, no floor.
```
```
LAYER: HAWAIIAN SHIRT BACK, from 1b. Only the inside of the collar and the collar band behind the neck, and the inside of the shirt seen through the open neck. Flat solid MAGENTA #FF00FF background: no shadow, no gradient, no floor.
```
```
LAYER: SHORTS FRONT, from 1b. Only the pale yellow shorts: waistband, drawstring, legs, hems, pocket openings over the wrists, with their shadow. Flat solid MAGENTA #FF00FF background: no shadow, no gradient, no floor.
```
```
LAYER: SHORTS BACK, from 1b. Only the dark insides of the pockets and the inner back waistband. Flat solid MAGENTA #FF00FF background: no shadow, no gradient, no floor.
```
```
LAYER: SANDALS FRONT, from 1b. Only the yellow flip-flop straps, over the feet and between the toes. Flat solid MAGENTA #FF00FF background: no shadow, no gradient, no floor.
```
```
LAYER: SANDALS BACK, from 1b. Only the yellow soles under the feet. No floor shadow. Flat solid MAGENTA #FF00FF background: no shadow, no gradient, no floor.
```

### 2.5 Front-only: mustache and glasses (from 1a)

```
LAYER: MUSTACHE (default, image 6's shape): his long black curled mustache JOINED at both mouth corners to the pointed goatee, one continuous piece, exactly 1a's size and position. Mustache shape only from image 6; ignore its cheeks and edges. Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```
```
LAYER: GLASSES, from 1a. Only the round dark-bronze wire glasses: frames, bridge, nose pads, temple arms until they go behind the hair. Lenses with a slight smoky tint, still see-through. Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```

### 2.6 Mustache variants (front layers, same position as 2.5)

```
LAYER: MUSTACHE SHORT STUBBLE, image 7's shape: short even stubble on the upper lip and chin, at 1a's position. Mustache shape only from image 7. Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```
```
LAYER: MUSTACHE MEDIUM: the same curled mustache as image 6 at about two-thirds of its length, joined to a slightly shorter pointed goatee, at 1a's position. Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```
```
LAYER: MUSTACHE SHORT: a short, neat mustache with no curl and a small pointed goatee, at 1a's position. Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor.
```
Clean shave (image 8) = **no layer**: the base body is already clean-shaven.

### Stack order (back to front)
hair back → coat back / shirt back → tee back → trousers / shorts back → boots / sandals back → **base body** → trousers / shorts front → boots / sandals front → tee front → coat / shirt front → hair front → mustache → glasses.

### Save names
`p2-base-body.png`, `p2-hair-front.png`, `p2-hair-back.png`,
`p2-coat-front.png`, `p2-coat-back.png`, `p2-tee-front.png`, `p2-tee-back.png`, `p2-trousers-front.png`, `p2-trousers-back.png`, `p2-boots-front.png`, `p2-boots-back.png`,
`p2-hawaiian-front.png`, `p2-hawaiian-back.png`, `p2-shorts-front.png`, `p2-shorts-back.png`, `p2-sandals-front.png`, `p2-sandals-back.png`,
`p2-mustache-long.png`, `p2-mustache-stubble.png`, `p2-mustache-medium.png`, `p2-mustache-short.png`, `p2-glasses.png`.

**Size:** Gemini won't give the old kit's 1070 × 3618. Keep every layer at Gemini's own 9:16 size; the tool maps the whole set onto the kit canvas with **one identical move and scale for every layer**, so they stay aligned. (This replaces the "never resize" rule in `kit-hawaiian/BRIEF_CODEX.md`, which was about layers coming back at different sizes.)

Put them all in one folder on the PC (suggested: `reagan-portfolio/design/v3-lab/gemini-kit/`) and tell Claude "process the Gemini kit": it removes the green or magenta background, maps the set onto the kit canvas, stacks it against 1a and 1b and reports any gaps.

---

## Priority 3: A-pose turnarounds (Chat 2)

Four sets, each **4 separate images, one view each**: FRONT (first), true 90° SIDE, BACK, THREE-QUARTER. In every set and every view: the same A-pose, scale, lighting and framing, the whole body visible head to toe, crisp, no blur, no extra objects. No hair or glasses turnarounds.

Start Chat 2 with the identity lock, then attach `p1a-formal-full.png` (image 9), `p1b-casual-full.png` (image 10) and `p2-base-body.png` (image 11).

**The A-pose (same in every set):** arms straight, angled down about 45° from the body, palms facing the thighs, fingers relaxed and open, nothing in the hands; barefoot or in the set's shoes, feet hip-width apart; his natural slouch and long forward-leaning neck.

### 3a. Base character (green)

Bald, no mustache, no glasses, small plain dark shorts, no layers.

```
3a FRONT. Make REAGAN's BASE CHARACTER as in image 11: bald, no mustache, no goatee, no glasses, small plain dark shorts, body hair like image 3. Face exactly as image 4 and image 9, ears like image 1.
A-POSE: arms straight, angled down about 45° from the body, palms facing his thighs, fingers relaxed and open, nothing in his hands. Barefoot, feet hip-width apart, his natural slouch and long forward-leaning neck.
FRONT view. Whole body head to toe, centred, 8% empty margin on every side. Portrait 9:16.
Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor, no text. Crisp and clear, no blur, no extra objects.
```
```
3a SIDE. Same base character, same A-pose, scale, lighting and framing as the 3a front, turned a TRUE 90° so we see his LEFT side in profile (he faces the left edge).
Body: follow image 2's side view as closely as possible (the slouch, the long neck bending forward, slightly curved, how he stands), adjusting only slightly so he stays the same person as image 4. Slim, never fit or muscular.
Whole body head to toe. Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor, no text. Crisp, no blur.
```
```
3a BACK. Same base character, same A-pose, scale, lighting and framing as the 3a front, seen from directly BEHIND: back of the bald head, back of the neck, shoulders, shorts, heels.
Body: follow image 2's back view as closely as possible, with the same slouch and forward-leaning neck, adjusting only slightly so he stays the same person as image 4.
Whole body head to toe. Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor, no text. Crisp, no blur.
```
```
3a THREE-QUARTER. Same base character, same A-pose, scale, lighting and framing as the 3a front, turned 45° so we see his front and his left side.
Same slouch and long forward-leaning neck. Whole body head to toe. Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor, no text. Crisp, no blur.
```

### 3b. Formal, fully dressed (green)

```
3b FRONT. Make REAGAN fully dressed exactly as image 9 (formal): hair, glasses, mustache and goatee, image 4's long black leather coat, black tee, black trousers and black boots. Same face, ears like image 1.
Same A-pose, scale, lighting and framing as the 3a front: arms angled down about 45°, nothing in his hands, the coat hanging naturally from the arms.
FRONT view, whole body head to toe. Flat solid CHROMA GREEN #00FF00 background: no shadow, no gradient, no floor, no text. Crisp, no blur.
```
Then the same character for the other three views, one message each:
```
3b SIDE. Same formal character, same A-pose, scale, lighting and framing, turned a TRUE 90° to his LEFT side, body like image 2's side view (slouch, long forward-bending neck). Flat solid CHROMA GREEN #00FF00 background, no shadow, no floor, no text. Crisp.
```
```
3b BACK. Same formal character, same A-pose, scale, lighting and framing, seen from directly BEHIND (back of the hair, the coat's back and hem). Flat solid CHROMA GREEN #00FF00 background, no shadow, no floor, no text. Crisp.
```
```
3b THREE-QUARTER. Same formal character, same A-pose, scale, lighting and framing, turned 45° to show his front and left side. Flat solid CHROMA GREEN #00FF00 background, no shadow, no floor, no text. Crisp.
```

### 3c. Casual, fully dressed (magenta)

```
3c FRONT. Make REAGAN fully dressed exactly as image 10 (casual): hair, glasses, mustache and goatee, image 3's Hawaiian shirt, pale yellow shorts and yellow flip-flops. Same face, ears like image 1.
Same A-pose, scale, lighting and framing as the 3a front: arms angled down about 45°, nothing in his hands.
FRONT view, whole body head to toe. Flat solid MAGENTA #FF00FF background: no shadow, no gradient, no floor, no text. Crisp, no blur.
```
```
3c SIDE. Same casual character, same A-pose, scale, lighting and framing, turned a TRUE 90° to his LEFT side, body like image 2's side view. Flat solid MAGENTA #FF00FF background, no shadow, no floor, no text. Crisp.
```
```
3c BACK. Same casual character, same A-pose, scale, lighting and framing, seen from directly BEHIND. Flat solid MAGENTA #FF00FF background, no shadow, no floor, no text. Crisp.
```
```
3c THREE-QUARTER. Same casual character, same A-pose, scale, lighting and framing, turned 45° to show his front and left side. Flat solid MAGENTA #FF00FF background, no shadow, no floor, no text. Crisp.
```

### 3d. Each outfit piece on its own

Each piece in the A-pose fit, as if worn by an invisible body. Formal pieces on green (coat, black tee, trousers, boots); casual pieces on magenta (Hawaiian shirt, shorts, sandals). 4 views per piece.

Template (swap the piece, the image and the colour):
```
3d [PIECE] FRONT. Only the [PIECE] from image [9 or 10], in the exact A-pose fit of the 3b/3c front, as if worn by an INVISIBLE body: same shape, folds, position and scale, nothing else (no skin, no head, no other clothes). Where the body would be inside it, show the inside of the garment.
Flat solid [CHROMA GREEN #00FF00 / MAGENTA #FF00FF] background: no shadow, no gradient, no floor, no text. Crisp, no blur.
```
Then, one message each:
```
Same [PIECE], same fit, scale, lighting and framing, turned a TRUE 90° to the LEFT side. Same background.
```
```
Same [PIECE], same fit, scale, lighting and framing, seen from directly BEHIND. Same background.
```
```
Same [PIECE], same fit, scale, lighting and framing, turned 45° (three-quarter). Same background.
```

| Piece | From | Background |
|---|---|---|
| long black leather coat | image 9 | green |
| black tee | image 9 | green |
| black trousers | image 9 | green |
| black boots (the pair) | image 9 | green |
| Hawaiian shirt | image 10 | magenta |
| pale yellow shorts | image 10 | magenta |
| yellow flip-flops (the pair) | image 10 | magenta |

### Save names
- 3a: `p3a-base-front.png`, `p3a-base-side.png`, `p3a-base-back.png`, `p3a-base-34.png`
- 3b: `p3b-formal-front/-side/-back/-34.png`
- 3c: `p3c-casual-front/-side/-back/-34.png`
- 3d: `p3d-<piece>-front/-side/-back/-34.png`, with `<piece>` = `coat`, `tee`, `trousers`, `boots`, `hawaiian`, `shorts`, `sandals`

---

## Consistency tips

1. **Same references every time.** Same files, same order. Never swap in a "nicer" one mid-way.
2. **Edit, don't restart.** 1b and every layer are made from 1a / 1b in the same chat. A fresh prompt gives a new person.
3. **Lock the face.** 04 is the master (05 = its face close-up); ears only from 01; casual outfit and body hair only from 03 (never its defective mustache); mustache shape only from 06 (07/08 when asked), ignoring the crops' edge defects; 02 is a loose body guide only (04 and 03 win where they differ). If it drifts: "The face changed. Put back the exact face from image 4; change nothing else." Don't accept a drifted face.
4. **One fix per message.** Short and specific: "the coat collar is cut flat; give it a real collar, change nothing else."
5. **Drift after many turns?** Start a fresh chat: identity lock + the same 8 images (01–08) + your approved `p1a-formal-full.png` and `p1b-casual-full.png`, then say "These are 1a and 1b".
6. **Never change the aspect ratio** (9:16) or a background colour. Never crop or zoom on the phone.
7. **Download, don't screenshot.**
8. **Save generations:** see "Save generations" in section 0.

### Order to generate

1. **Priority 1** (Chat 1): lock → **1a formal full** (green, get it right) → **1b casual full** (magenta). Check both before anything else.
2. **Priority 2** (Chat 1): layer rules → **2.1 base body** → 2.2 hair → 2.3 formal clothes (green) → 2.4 casual clothes (magenta) → 2.5 mustache + glasses → 2.6 mustache variants.
3. **Priority 3** (Chat 2): lock + 1a + 1b + base → **3a base** (front first) → 3b formal → 3c casual → 3d pieces (coat, tee, trousers, boots, Hawaiian shirt, shorts, sandals).

**Total: 64 images:** Priority 1 = 2; Priority 2 = 22 (base, 2 hair, 8 formal, 6 casual, mustache + glasses, 3 mustache variants); Priority 3 = 40 (3a 4, 3b 4, 3c 4, 3d 7 pieces × 4). One-line fixes come on top.

---

## Which output goes where

| Output | Goes to | Used for |
|---|---|---|
| `p1a-formal-full.png`, `p1b-casual-full.png` | review; the check image every layer stack must match | hero formal and casual looks |
| `p2-*.png` (base, hair, clothes, mustaches, glasses) | **2D hero kit** (`public/v2-assets/character/kit/`, after background removal and Boss's OK) | homepage hero split |
| `p3a-base-*` | **Meshy Multi-Image to 3D** (meshy-7.5) | /stats 3D base body |
| `p3b-formal-*`, `p3c-casual-*` | Meshy Multi-Image to 3D | dressed 3D characters |
| `p3d-<piece>-*` | Meshy Multi-Image to 3D | separate 3D outfit pieces |

Every image has its green or magenta background removed on the PC first. Nothing is uploaded or wired until Boss reviews the results.

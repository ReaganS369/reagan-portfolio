# Avatar regeneration: Nano Banana Pro prompts (v3, 2026-12-15)

Copy-paste prompts for the **Gemini app** (Nano Banana Pro), run by hand on the phone. One block = one message. Nothing here touches the site.

Goal: one clean version of his MASTER image (pack 04, only the ears changed), used twice:
- a **turnaround** for the /stats 3D body (Meshy),
- a **layer kit** for the homepage hero (2D).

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
- The open-collar suit for 2b isn't in the pack; its prompt describes it in words. Optional: attach `design/v2-lab/character/kit/formal-suit-open-v2.png` as image 9 for the outfit idea (its grey neck block and sleeve smears are faults; don't copy them).

### Gemini settings
- Pick the **Thinking / Pro** model and the **Create images** tool (that is Nano Banana Pro).
- Always **download** the full image (⋮ → Download). Never screenshot.
- Gemini may add a small sparkle mark bottom-right. Every prompt keeps a wide margin, so it never touches the character.

### Two chats, never more at once
- **Chat A**: the 3D turnaround (section 1).
- **Chat B**: the hero anchor, the formal front and all layers (sections 2–3).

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

## 1. Base body turnaround (Chat A → Meshy)

This is the **base body**: **bald, clean-shaven, no glasses**. Hair, mustache + goatee and glasses only ever come as separate layers (section 3). For Meshy: same scale in every view, A-pose, plain background, no shadow.

### 1a. Front (A-pose)

Attach: nothing new (the lock images are already in the chat).

```
Make REAGAN's BASE BODY, full body, FRONT view, A-pose: arms straight, 30° away from the body, palms facing his thighs, fingers relaxed and open, nothing in his hands.
Barefoot, feet hip-width apart, weight even, standing the way he stands in image 4, with his natural slouch and long forward-leaning neck (FRONT view = image 4 exactly).
Wearing only plain dark charcoal shorts.
Everything from image 4 (face, skin, proportions), with image 5 for face detail, EXCEPT: completely BALD (smooth scalp, no hair at all), clean-shaven (NO mustache, NO goatee, no stubble), NO glasses.
Overall body proportions loosely from image 2, adjusted to match images 4 and 3. Ears like image 1: slightly smaller, subtly pointed at the top, fully visible. Body hair like image 3: more hair on the legs, light hair on the arms, hands and chest.
Plain flat light grey background (#D9D9D9), no floor, no shadow, no text.
Portrait 9:16. Whole body visible, head to toes, centred, with 8% empty margin on every side.
```

Check before going on: face is image 4's (not the August or casual face)? ears like image 1? body hair like image 3? bald and clean-shaven? If not, say what's wrong in one line ("the neck is still too long, shorten it, change nothing else").

### 1b. Side

```
Same REAGAN, same A-pose, same scale, same framing and same background as your last image, but turned 90° so we see his LEFT side in profile (he faces the left edge of the image).
Arms still 30° from the body. Body for this side view: follow image 2's side view as closely as possible: the slouch, the long neck bending forward, slightly curved, and how he stands. Adjust only slightly so he stays the same person as image 4. Slim, never fit or muscular.
Nothing else changes: same height in the frame, same feet line, still bald, clean-shaven, no glasses.
```

### 1c. Back

```
Same REAGAN, same A-pose, same scale, same framing and same background as the front image, seen from directly BEHIND.
Show the back of the bald head, the back of the neck, shoulders, the shorts from behind, the heels.
Body for this back view: follow image 2's back view as closely as possible, with the same slouch and forward-leaning neck. Adjust only slightly so he stays the same person as image 4. Slim, never fit or muscular. Nothing else changes.
```

### 1d. Optional: right side

```
Same as the side image, but his RIGHT side (he faces the right edge of the image). Same scale and framing. Same slouch and long forward-bending neck as image 2's side view.
```

Save as `turnaround-front.png`, `-left.png`, `-back.png`, `-right.png`.

---

## 2. Hero anchor + formal front (Chat B)

Start Chat B with the identity lock (same 8 images, 01–08). Then make the **anchor**: the pose every layer is drawn on. The anchor wears his hair, mustache + goatee and glasses so the layers have something to copy; it is a reference only and never ships. The shipped base body (3.1) is bald and clean-shaven.

### 2a. The anchor (hero pose)

Attach: nothing new (`04` is already image 4).

```
Make REAGAN exactly as image 4, same face, hair, glasses, mustache and goatee, proportions and stance (image 5 for face detail): standing relaxed, both hands pushed into the front pockets, feet slightly apart.
The only changes: ears like image 1 (slightly smaller, subtly pointed), and instead of image 4's outfit he wears only plain dark charcoal shorts with front pockets, barefoot.
Body under the clothes: overall proportions loosely from image 2, adjusted to match images 4 and 3. Body hair like image 3: more on the legs, light on the arms, hands and chest. Mustache and goatee like image 6 (one joined piece).
Plain flat light grey background (#D9D9D9), no floor shadow, no text.
Portrait 9:16. Head to toes, centred, 8% empty margin on every side.
```

This is **THE ANCHOR**. Don't continue until it's right; every layer depends on it. Save as `anchor.png`.

### 2b. Formal front (open-collar suit)

Attach: nothing new. Optional: the open-suit image as image 9 (see section 0).

```
Edit the ANCHOR (your last approved image). Keep REAGAN's face, hair, mustache, goatee, glasses, pose, position, scale and framing EXACTLY. Only dress him in this outfit (if image 9 is attached, use it as the outfit idea, without its faults):
- dark espresso-brown suit jacket, two buttons, notch lapels, flap pockets, worn OPEN, long sleeves ending at the wrists
- cream dress shirt, top two buttons undone, full collar standing naturally round the neck, open V showing skin, NO undershirt, no grey block
- matching slim espresso trousers with a pressed crease, hands in the trouser pockets
- dark brown cap-toe leather oxford shoes
Every edge clean: no dark smears, no blocks, no stray marks.
Same light grey background, 9:16, same margins.
```

Save as `formal-front.png`. Boss asked for this one; it is also the reference for the suit layers.

### 2c. Casual front (Hawaiian), reference for its layers

Attach: nothing new (`03` is image 3).

```
Edit the ANCHOR again (not the formal image). Keep face, hair, mustache, goatee, glasses, pose, position, scale and framing EXACTLY. Dress him in image 3's clothes only (never its face, hair or mustache; its mustache has defects, ignore it completely):
- pink hibiscus Hawaiian shirt, short sleeves, camp collar lying open and complete round the neck (collar band visible behind the neck), untucked, with a clean straight hem over the waistband
- pale yellow drawstring shorts, hands in the pockets
- yellow flip-flops ON his feet, straps between the toes, soles under the feet
Same light grey background, 9:16, same margins.
```

Save as `casual-front.png`.

---

## 3. The layers (Chat B, one message each)

### How layers work here

**Same canvas:** every layer is an **edit of the anchor** (or the matching front image), never a fresh picture. That keeps the size and position. Each block ends with the same frame line; never change it.

**No transparency in Gemini:** Gemini can't output real alpha reliably. So:
- **Default: flat key colour.** Gemini repaints everything that isn't the item in one flat colour. The tool (Claude, on the PC) turns that colour into transparency automatically. Nobody paints or erases visible pixels.
  - green **#00B140** for most layers;
  - blue **#0047FF** for the Hawaiian shirt (its leaves are green).
- **Hair and glasses: two keys.** Ask for the same layer twice, once on green and once on blue ("change only the background"). The tool compares the two and works out true soft edges and see-through lenses from the difference. If the two don't match exactly, it falls back to the single key.
- **Don't** generate the whole dressed character and have anything cut out of it by hand. That is what made the ear patches and flat necklines. If a layer looks wrong, generate it again.

**Size:** Gemini won't give the kit's 1070 × 3618. Keep every layer at Gemini's own 9:16 size. The tool maps the whole set onto the kit canvas with **one identical move and scale for every layer**, so they stay aligned. (This replaces the "never resize" rule in `kit-hawaiian/BRIEF_CODEX.md`, which was about layers coming back at different sizes. Flag it if you disagree.)

**Hidden parts:** where a layer goes under another (neck in the collar, wrists in pockets, feet in shoes), ask Gemini to continue it a little, so the stack never shows a gap.

The frame line used in every block:
> Same canvas, same aspect ratio, same position and scale as the ANCHOR. Do not move, resize or re-pose anything.

---

### 3.1 Bare base body

Attach: nothing new. Generate in Chat B after the anchor.

```
Edit the ANCHOR into the BASE BODY layer:
- same REAGAN, same pose, but completely BALD: smooth scalp, no hair at all
- clean-shaven: NO mustache, NO goatee, no stubble
- NO glasses, no nose-pad marks
- keep the plain dark charcoal shorts with his hands in their pockets
- ears fully visible and clean, shaped like image 1 (slightly smaller, subtly pointed at the top)
- body hair like image 3: more on the legs, light on the arms, hands and chest
Everything else from image 4: face, eyes, brows, nose, lips, skin tone and proportions stay exactly the same.
Background: flat solid green #00B140, no shadow, no gradient.
Same canvas, same aspect ratio, same position and scale as the ANCHOR. Do not move, resize or re-pose anything.
```

Bald and clean-shaven on purpose: hair, mustache + goatee and glasses only come as their own layers. Its face should match the 1a turnaround, so the 2D hero and the 3D body are one person.

### 3.2 Hair

```
Edit the ANCHOR into the HAIR layer: ONLY his big wild black curly hair, exactly its current volume, curls and silhouette.
- Natural hairline at the forehead and temples, with fine baby hairs; it must look grown from the scalp, never a wig edge.
- Behind each ear the hair sits tight against the ear. Where the ears, face and neck were, there is ONLY background: no grey, brown or dark filled shape round the ears or along the jaw.
- Every curl ends in dark, soft strand tips; no light or grey outline on any curl.
Everything that is not hair is flat solid green #00B140 (face, ears, body, background).
Same canvas, same aspect ratio, same position and scale as the ANCHOR. Do not move, resize or re-pose anything.
```

Then:
```
Same image, change ONLY the green to flat solid blue #0047FF. The hair must stay identical, pixel for pixel.
```

### 3.3 Mustache + goatee (one merged piece)

```
Edit the ANCHOR into the FACIAL HAIR layer: ONLY the mustache and goatee, as ONE merged shape.
- His original long black mustache with curled tips, like image 6, exactly the anchor's size and curl. From image 6 take the mustache shape only; ignore its cheeks and edges (jagged halo, grey or white smears).
- At both corners of the mouth the mustache runs down and joins the pointed goatee under the lower lip, so the two are one continuous piece of hair. No gap, no floating parts.
- The goatee is the anchor's pointed goatee, same size.
- (Variant: for the stubble or clean-shave option, say "use image 7" or "use image 8" instead of image 6.)
- Soft natural hair edges, opaque dark black.
Everything else (skin, lips, face, glasses, body, background) is flat solid green #00B140.
Same canvas, same aspect ratio, same position and scale as the ANCHOR. Do not move, resize or re-pose anything.
```

### 3.4 Round glasses

```
Edit the ANCHOR into the GLASSES layer: ONLY the thin round glasses, exactly where they are now.
- Dark bronze wire frames, the bridge, nose pads, and the temple arms until they go behind the hair.
- Lenses: a slight smoky tint, still see-through, with only a faint soft reflection. No eyes, no skin behind them.
Everything else is flat solid green #00B140, including inside the lenses.
Same canvas, same aspect ratio, same position and scale as the ANCHOR. Do not move, resize or re-pose anything.
```

Then:
```
Same image, change ONLY the green to flat solid blue #0047FF. The frames must stay identical, pixel for pixel.
```

### 3.5 Hawaiian shirt

Edit **casual-front.png** (point at it: "the Hawaiian image").

```
Edit the Hawaiian image into the SHIRT layer: ONLY the pink hibiscus Hawaiian shirt.
- Front panels, buttons, short sleeves, the FULL camp collar including the collar band and the inside of the collar BEHIND the neck, so the neckline is a real collar, never a flat cut.
- Clean, straight, sharp hem all the way round, no smear, no blur.
- Where his neck and forearms were in front of the shirt, show the shirt fabric continuing naturally behind them (inside of the shirt, slightly shaded).
No skin, no head, no shorts.
Everything else is flat solid blue #0047FF.
Same canvas, same aspect ratio, same position and scale as the ANCHOR. Do not move, resize or re-pose anything.
```

### 3.6 Open suit (jacket + shirt)

Edit **formal-front.png** ("the formal image").

```
Edit the formal image into the SUIT TOP layer: ONLY the open espresso suit jacket and the cream shirt under it.
- Full shirt collar standing round the neck, with the collar band and inside of the collar BEHIND the neck, so the neckline is a real collar, never a flat cut.
- Inside the open V, where his chest was, show the shirt's inner back fabric (slightly shaded), no skin, no grey block.
- Sleeves end cleanly at the wrists. Every edge clean and opaque: no dark blocks, no smears, no stray marks, nothing outside the outline.
No skin, no head, no trousers, no hands.
Everything else is flat solid green #00B140.
Same canvas, same aspect ratio, same position and scale as the ANCHOR. Do not move, resize or re-pose anything.
```

### 3.7 Trousers

```
Edit the formal image into the TROUSERS layer: ONLY the slim espresso suit trousers.
- Waistband (it continues a little up under where the jacket was), pressed creases, hems resting on the shoes.
- The front pocket openings sit over his wrists so the hands look pushed in. Inside each pocket opening, dark fabric (no skin, no gap).
No hands, no jacket, no shoes, no feet.
Everything else is flat solid green #00B140.
Same canvas, same aspect ratio, same position and scale as the ANCHOR. Do not move, resize or re-pose anything.
```

### 3.8 Shoes (two separate messages)

Formal, from the formal image:
```
Edit the formal image into the SHOES layer: ONLY the dark brown cap-toe oxfords, exactly where his feet are, soles on the ground line. Continue each shoe a little up under where the trouser hem was. No trousers, no floor shadow.
Everything else is flat solid green #00B140.
Same canvas, same aspect ratio, same position and scale as the ANCHOR. Do not move, resize or re-pose anything.
```

Casual, from the Hawaiian image:
```
Edit the Hawaiian image into the FLIP-FLOPS layer: ONLY the yellow flip-flops, ON his feet: soles directly under the feet, straps over the feet and between the toes. Where toes and feet show, flat green, because the feet come from the base layer. Nothing below or beside the feet, no floor shadow.
Everything else is flat solid green #00B140.
Same canvas, same aspect ratio, same position and scale as the ANCHOR. Do not move, resize or re-pose anything.
```

Optional, the yellow shorts (same pattern as 3.7, from the Hawaiian image, on green).

### Save names

`base.png`, `hair-green.png`, `hair-blue.png`, `facial-hair.png`, `glasses-green.png`, `glasses-blue.png`, `top-hawaiian.png`, `top-suit-open.png`, `bottom-suit-trousers.png`, `shoes-oxford.png`, `shoes-flipflops.png` (+ `bottom-shorts-yellow.png`).

Put them all in one folder on the PC (suggested: `reagan-portfolio/design/v3-lab/gemini-kit/`) and tell Claude "process the Gemini kit": it keys the colours out, maps the set onto the kit canvas, stacks it and reports the gaps.

---

## 4. Consistency tips

1. **Same references every time.** Same files, same order, same tags. Never swap in a "nicer" one mid-way.
2. **One chat per job, edit in place.** Every layer is an *edit* of the anchor. A fresh prompt gives a new person.
3. **Lock the face.** 04 is the master (05 = its face close-up); ears only from 01; casual outfit and body hair only from 03 (never its defective mustache); mustache shape only from 06 (07/08 when asked), ignoring the crops' edge defects; 02 is a loose body guide only (04 and 03 win where they differ). Every block says "face stays exactly the same". If it drifts: "The face changed. Put back the exact face from the anchor; change nothing else." Don't accept a drifted face.
4. **One fix per message.** Short and specific: "shorten the neck a little, change nothing else."
5. **Drift after many turns?** Start a fresh chat: identity lock + the same 8 images (01–08) in the same order + your approved `anchor.png`, then say "This is the ANCHOR".
6. **Never change the frame line** or the aspect ratio. Never crop or zoom on the phone.
7. **Download, don't screenshot.**

### Order to generate

1. Chat A: lock → **1a front** → 1b side → 1c back (→ 1d).
2. Chat B: lock → **2a anchor** (get it right) → 2b formal front → 2c casual front.
3. Layers: **3.1 base** → 3.2 hair (+blue) → 3.3 facial hair → 3.4 glasses (+blue) → 3.5 Hawaiian → 3.6 suit → 3.7 trousers → 3.8 shoes.

Base first, because every other layer must fit it.

---

## 5. Which output goes where

| Output | Goes to | Used for |
|---|---|---|
| `turnaround-front/-left/-back(-right).png` | **Meshy Multi-Image to 3D** (meshy-7.5) | /stats 3D body explorer |
| `formal-front.png` | review; reference for the suit layers | hero "formal" look check |
| `anchor.png`, `casual-front.png` | reference only, never shipped | layer registration |
| `base`, `hair`, `facial-hair`, `glasses`, `top-*`, `bottom-*`, `shoes-*` | **2D hero kit** (`public/v2-assets/character/kit/`, after processing and Boss's OK) | homepage hero split |

Nothing is uploaded or wired until Boss reviews the results.

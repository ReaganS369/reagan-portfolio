# ChatGPT — Round 3: one base character + swappable outfits

Run this only after Round 2 is finished. It builds on the clean masters from Round 2 Job 1a. The same rules apply: never delete or overwrite anything, write only in `public/v2-assets/` and `design/v2-lab/`, commit with `assets:` messages to `version-2`, and don't ask Reagan questions.

## Goal
One base character, with outfits as separate layers that stack on top of it, so the site (and later the admin) can switch outfits without needing a whole new character image for each one.

## Layer stack (every layer on the same canvas: 1070×3618, transparent, pixel-aligned)
All layers share one canvas and one origin, so they stack with no offsets:
1. `base-body`: skin, neck, arms and hands, plus a neutral fitted black undershirt (so no layer combination ever shows a gap).
2. `base-head`: face and ears; the glasses are a separate layer.
3. `hair`: a separate layer. This also unlocks hair sway later.
4. `glasses`: separate, so they can be toggled.
5. `facial-hair-<style>`: `mustache-goatee` (current look), `mustache`, `stubble`, `none`.
6. `outfit-<name>`: clothing only, with the arm and collar areas cut so the base shows through correctly.
   - `hawaiian` (current pink floral shirt)
   - `jacket` (current black jacket over a dark tee)
   - then 2–3 new ones in the same style, for example:
     - `hoodie`: charcoal, small orange accent
     - `studio-tee`: plain warm-black tee with a tiny RS mark
     - `blazer`: dark brown blazer over a tee, for "formal"
7. `eyes-closed`: the blink patch from Round 2, on this canvas.

## Rules
- **Pose and lighting:** the base pose and lighting never change. Every outfit must follow the base's exact shoulder and arm silhouette. Test every outfit over the base and check the collar, sleeves and hem for gaps or overlaps.
- **Edges:** clean edges on every layer (same standard as Round 2 Job 1a). Layer edges that meet must overlap by 2–4px under the top layer, so no seam can show through.
- **Composites:** export a flattened composite of each outfit with the default head/hair/glasses/facial hair, so each one can be checked as a whole.

## Files
- Layers: `design/v2-lab/character/layers/<layer>.png` (full resolution).
- Site-ready versions: `public/v2-assets/character/layers/<layer>-1x.webp` and `-2x.webp`, plus one `-lqip.webp` per composite.
- `public/v2-assets/character/layers/index.json`: lists every layer with its file, group (`body | head | hair | glasses | facialHair | outfit | blink`), default flag, `zIndex`, and a short `label` for an outfit picker.
- `design/v2-lab/character/LAYERS.md`: the stacking order, any layer combinations that clash, and a contact sheet image of every outfit × facial-hair combination.

## If layering isn't feasible
If cleanly separated raster layers can't be produced reliably, say so. Then deliver the next best option: full flattened composites per outfit, all pixel-aligned to the base, so they can be crossfaded. Also say whether the vector version (Round 2 Job 1e) would be a better base for the outfit system.

Reply once at the end with the file table and your recommendation: raster layers, flattened composites or vector, for outfit switching.

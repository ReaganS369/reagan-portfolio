# Brief: bring the paper-cut character to life on the homepage

**Phase 2.** Do this only after `FABLE-BRIEF.md` (the art) is finished. If
`formal/character-v4-rig.svg`, `formal/character-v4-poses.json` or
`casual/character-v4-rig.svg` are missing, stop and say so.

## Goal

From Section 03 ("How I Think") to the footer, the 3D image of Reagan is
replaced by the animated SVG character. He should feel alive and interactive
but **subtle**: at first glance he looks like a still illustration; small,
slow, eased motion appears when the visitor scrolls, hovers or types. No
bouncing, no cartoon jumps. The hero and the sections above How I Think keep
the 3D images exactly as they are.

## Read first

- `AGENTS.md`: this project uses a Next.js version with breaking changes.
  Read the relevant guide in `node_modules/next/dist/docs/` before writing
  Next.js code.
- `src/app/page.tsx`: home page, section order and snap hooks.
- `src/components/home/ScrollAvatar.tsx` + `scroll-avatar.css`: the fixed
  character layer. It travels hero → 3D card (Featured Work) → beside How I
  Think → Contact → fades at the footer, all keyed to scroll position. Your
  hand-off from 3D to SVG starts here.
- `src/components/home/useSectionSnap.ts`, `src/features/about/hooks/useJourneySnap.ts`,
  `src/features/hero/hooks/useMagneticSnap.ts`: scroll snapping. Do not break
  them; How I Think and What Others Say are full-screen sections that snap.
- `src/features/brain-skills/components/public/BrainSkills.tsx`: the brain
  explorer. `focusId = hovered ?? selectedId` is the region in focus; the lobe
  paths come from `BRAIN_OUTLINE_D` and `lib/allocateRegions.ts`.
- `src/features/testimonials/components/ReviewModal.tsx`: the review popup.
  `values.rating` (1 to 5) and `values.recommend` (`'yes' | 'maybe' | 'no' | ''`).
- `src/features/contact/components/public/ContactCTA.tsx` + `contact.css`:
  the "LET'S / BUILD / SOMETHING / TOGETHER" section (`.contact-cta-type`,
  `.contact-cta-line`, `.contact-cta-actions`).
- `src/components/home/HomeFooter.tsx`.
- The art: `career/assets/paper-cut-characters/formal/character-v4-*` and
  `casual/character-v4-rig.svg`, plus the rig notes in `FABLE-BRIEF.md`.

## Section by section

1. **Hand-off (Journey → How I Think).** As How I Think snaps in, the 3D
   image cross-fades into the SVG in the same spot and scale, so it reads as
   the same person turning into an illustration (a quick paper-cut reveal,
   e.g. layers sliding in, is welcome; keep it under ~600 ms).
2. **How I Think.** If `FABLE-BRAIN-BRIEF.md` has been done (or is being
   done), it owns this section: only do the hand-off and leave the rest to
   it. Otherwise: `thinking` pose. His eyes and `face-features` turn toward
   the brain region in focus (hover or tap). **Brain view:** inside his
   `brain-window`, draw the same brain (reuse the lobe paths) and light up the
   focused region in sync with the explorer, so the visitor sees "what he is
   thinking about". Expose `focusId` from BrainSkills through a small shared
   store or context; no prop drilling through `page.tsx`.
3. **What Others Say.** `listening` pose, slight head tilt toward the cards.
4. **Review popup.** While the popup is open he stands to the **left of the
   popup**, full height, and reacts:
   - rating 1 → `sad`, 2 → `unsure`, 3 → `neutral`, 4 → `pleased`,
     5 → `very-happy`, blended smoothly (interpolate the morph-target paths,
     they share point structure);
   - recommend `yes` adds extra warmth (tiny head tilt, mustache lift),
     `no` makes him glance away briefly;
   - while the visitor types, his eyes drift to the text field.
   Hide him when the popup is too narrow for him to fit beside it.
5. **Contact ("Let's build something together").** As the section scrolls in,
   he slides in from the right and settles into the `leaning` pose against
   the heading (elbow resting on the "SOMETHING" or "TOGETHER" line; pick
   whichever looks best and line it up with the real text position, measured
   at runtime, not hard-coded). Heading lines get a gentle scroll-linked
   slide/parallax as he arrives. When the cursor comes within roughly 220 px
   of him, the **outfit wipes formal → casual** with an organic wavy seam that
   follows the cursor side, reprising the hero's casual/formal split (see the
   noise-driven seam in `ScrollAvatar.tsx`); when the cursor leaves, it wipes
   back. Hovering a contact button switches him to `presenting` toward it.
6. **Footer.** As the footer comes in, a small wave or nod, then he settles
   or exits cleanly instead of just fading.
7. **Everywhere below the hero.** Slow breathing (`chest`, shoulders),
   natural blinks every 3 to 6 s at random, eyes following the cursor within
   the rig's `data-turn-max-*` limits, front hair swaying slightly with
   movement.

## Technical rules

- Use `motion/react` (already in the project). No new animation libraries
  unless there is a clear reason; say why if you add one.
- One inline SVG instance for the fixed character (plus the second outfit for
  the wipe). Drive transforms and path `d` with motion values, never per-frame
  React state. Rotate joints around their `data-pivot-x/y`.
- Pose changes blend over 400 to 900 ms with soft easing; expression changes
  over ~300 ms.
- Pause idle loops when the tab is hidden or the character is off-screen.
- `prefers-reduced-motion: reduce`: no idle motion, no cursor following, no
  wipe animation (instant swap); poses and expressions still change.
- Phones and portrait tablets: the fixed character is hidden today
  (`scroll-avatar.css`). Keep that, but show a static, smaller version of him
  in the Contact section only, if it fits without crowding.
- No console errors. Keep the homepage's scroll performance smooth.
- Do not commit; leave the changes in the working tree for review.

## Check it in a browser

Run the dev server on port 3000 (`.claude/launch.json`, `portfolio-dev`; it
may already be running) and check 1920×1080 and 1280×800: the hand-off at
How I Think, brain hover sync, the review popup at ratings 1 to 5 with each
recommend answer, the contact lean and outfit wipe, the footer, and reduced
motion. For scripted screenshots: set `sessionStorage['reagan-intro-watched']
= '1'` before loading to skip the intro video, and use `reducedMotion:
'reduce'` when you need scroll positions to hold still (the hero snap moves
them otherwise). Supabase 400 errors in the console are pre-existing.

Report what you built, what you could not get right, and anything I should
look at by hand.

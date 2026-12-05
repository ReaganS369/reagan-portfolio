# Brief: the brain experience (homepage "How I Think" + /stats)

The current brain is a borrowed icon (IconScout, amber, flat) and it looks
cheap next to the character. Replace it with our own paper-cut brain and turn
"How I Think" into one interactive experience **with the character**, then
give `/stats` a full, explorable breakdown of the skill data.

Order: do this after `FABLE-BRIEF.md` (character art). It can run alongside
or after `FABLE-ANIMATION-BRIEF.md`; this brief **replaces section 2 (How I
Think)** of that one.

## Read first

- `AGENTS.md`: this Next.js version has breaking changes. Read the relevant
  guide in `node_modules/next/dist/docs/` before writing Next.js code.
- **Homepage brain:** `src/features/brain-skills/` (`components/public/BrainSkills.tsx`,
  `data/brainRegions.ts`, `lib/allocateRegions.ts`, `styles/brain-skills.css`).
  `BrainSkills.tsx` has uncommitted polish (cursor tilt, paper-cut lift on the
  focused lobe, sparks on lobe edges, floating name tag, drill-in ripple).
  Keep what fits the new design, replace the rest freely.
- **/stats page:** `src/app/stats/page.tsx` and `src/features/skills-lab/`
  (`SkillsLab.tsx`, `BrainScene.tsx` (a 3D brain model), `BrainDetailPanel.tsx`,
  `data/`, `styles/`). Today the detail panel sits empty until you click.
- **The data (read-only):** `src/features/skills/api/skillNodes.ts` and
  `skillTools.ts`, `src/features/skills/lib/tree.ts` (`buildSkillTree`).
  - `skill_nodes`: a tree of unlimited depth (`parent_id`), each node with
    `name`, `description`, `icon`, `color`, `rating` (0 to 5, may be null),
    `sort_order`, `is_active`. Several hundred nodes across six top-level
    areas (Design, Development, Production, Intelligence, Technology,
    Communication).
  - `skill_tools`: software/tools attached to a node (`name`, `icon`, `rating`).
  - Share of the brain is **derived from sibling ratings** (see
    `allocateRegions.ts`), never stored.
  - **Do not edit the api files or the database.** Content is managed in a
    separate admin app; this site only reads.
- The character: `career/assets/paper-cut-characters/` (v4 rig, poses,
  `brain-window` clip and `brain-slot` group in his head).

## Part 1: the brain art

Make `career/assets/brain/brain-v1.svg` (and keep the source there).

- **Style:** the same paper-cut look as the character: flat fills, sharp
  edges, 2 to 3 tone steps as hard-edged shapes, no gradients, filters or
  textures. It should look crafted and alive, not like an icon.
- **View:** top-down, slightly elongated front to back (a "long" brain), with
  a clear central fissure, so both hemispheres are visible. The data puts the
  first top-level skills on the left hemisphere and the next on the right, and
  the same art must also fit inside the character's front-facing head.
- **Regions:** at least 8, ideally 12, closed paths that tile each hemisphere
  with **no gaps or overlaps**, mirror-symmetric between hemispheres. Ids
  `l-1 … l-6` / `r-1 … r-6` (or keep today's `l-top, l-core, l-mid, l-low` /
  `r-*` for 8). More regions give finer shares (8 regions = 12.5 percent
  steps).
- **Layers:** `regions` (interactive fills), `folds` (the gyri/sulci
  linework, drawn over the regions, never interactive), `cut-edge` (the
  darker paper edge under each region), `outline`.
- No text, no `<script>`, no external refs, under 40 KB.
- Then rewrite `data/brainRegions.ts` from it: viewBox, each region's `d`,
  hemisphere, and an `anchor` (compute the visual centre, do not eyeball), and
  `ALLOCATION_ORDER` (left hemisphere first, contiguous runs, front to back).
  `REGION_SLOTS` follows from it. Remove the IconScout credit line once the
  borrowed art is gone.

## Part 2: homepage "How I Think"

The section is a full-screen pinned section (`min-height: 100dvh`, snapped
by `src/components/home/useSectionSnap.ts`). **Everything must fit one
screen** at 1280×800 and 1920×1080.

- **Layout:** brain explorer on the left, the SVG character on the right in
  his `thinking` pose (he replaces the 3D image from this section down; see
  the animation brief for the hand-off).
- **Hover a region or a list row:** the region lifts like cut paper and gets
  a tag (name and tools count); the character's eyes and face turn toward it;
  inside his head (`brain-window`) the same brain appears with the same
  region lit, so you see what he is thinking about.
- **Click a region with children: zoom in.** A short camera move (about
  600 to 900 ms) pushes into that region: the brain scales up toward the
  clicked anchor, the region's children re-project across the whole brain,
  and the breadcrumb grows. The character reacts (a small "aha", eyebrows up,
  brain-window pulses). **Back** (breadcrumb, a Back button, Esc) zooms out
  the same way in reverse.
- **Click a leaf:** a detail card: name, description, a 5-dot rating meter,
  and its tools as icon chips.
- **"See the full breakdown →"** link to `/stats?node=<id>` so `/stats` opens
  on the node you were looking at.
- Subtle at rest: slow breathing, faint sparks along the folds, a gentle tilt
  toward the cursor. Nothing loud.

## Part 3: /stats, the full breakdown ("Explore the mind")

Replace the empty-panel experience with a complete, explorable breakdown,
using **the same brain component and region system** as the homepage (one
shared component, not two).

- The character is present on the side and reacts the same way as on the
  homepage (look-at, brain-window, aha on drill-in).
- **Detail panel is never empty.** At the top level it shows an overview of
  the six areas (share, rating, number of skills inside). Hover previews a
  node; selecting it shows description, rating meter, children with their
  shares (clickable to go deeper), and tools with icons and ratings.
- Drill through **every level** of the tree with the zoom transition,
  breadcrumbs, Back, and keyboard support (Tab to regions and rows, Enter to
  open, Esc to go back).
- **Search** box that finds any skill or tool by name and jumps to it (zooms
  through its parents).
- Deep links: `?node=<id>` opens there; changing node updates the URL
  without a full reload.
- Decide whether `BrainScene.tsx` (the 3D model) still has a place, for
  example as a background or an intro; say what you decided and why.

## Rules for both

- `motion/react` for animation (already in the project); no new animation
  libraries without a clear reason.
- Animate transforms and opacity, not layout. No per-frame React state.
- `motion` cannot animate an SVG circle's `r`; scale a wrapping group instead.
- `prefers-reduced-motion`: no zoom moves, tilt or sparks; instant swaps.
- Phones: stack vertically, no character (as today), brain full width, list
  and detail below.
- Loading, empty and error states for the data (it comes from Supabase and
  can fail; the dev console already shows some pre-existing 400 errors).
- No console errors. Do not commit; leave changes in the working tree.

## Check it in a browser

Dev server on port 3000 (`.claude/launch.json`, `portfolio-dev`; may already
be running). Check the homepage section and `/stats` at 1920×1080, 1280×800
and a phone width: hover sync with the character, zoom in and out across at
least three levels, a leaf card, search, a deep link, and reduced motion. For
scripted screenshots, set `sessionStorage['reagan-intro-watched'] = '1'`
before loading to skip the intro video.

Report what you built, what you decided about the 3D brain, and anything I
should look at by hand.

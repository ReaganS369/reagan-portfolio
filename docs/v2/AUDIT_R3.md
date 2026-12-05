# Round 3 audit — every route, section and button

Run overnight on 2026-12-06 against a production build (`next build && next start`), in Chrome via playwright-core.

**Coverage**
- **Routes:** home, /builds, the 4 category pages, all 17 project pages, /origin, /stats, /comms, and the 404 page.
- **Widths:** 390 / 834 / 1280 / 1440 / 1920 for the main routes, and 390 + 1440 for category and project pages.
- **Per page and width:** horizontal overflow, the h1 count, console and page errors, failed requests, broken images, clipped text, unnamed controls, and touch targets on touch widths.
- **Visual review:** a scroll walk of screenshots at 390 and 1440, reviewed by eye.
- **Interactions:**
  - keyboard focus on the first 40 tab stops of each main route;
  - the outfit picker (open, pick, Esc returns focus);
  - the comments drawer (open, composer, Esc returns focus);
  - reviews;
  - the hero seam with the mouse at 1280 / 1440 / 1920.
- **Links:** every link collected by the walk.
- **Security:** a read-only Supabase check.

## Defects found and fixed

| # | Defect | Where | Fix | Status |
|---|---|---|---|---|
| 1 | Clothes piled up at the hero seam. The formal half was drawn whole under the casual one, so the suit's wider shoulders showed past the Hawaiian shirt, and the 50% seam sliced the tie. | Home hero, desktop | Both halves are now clipped to their own side of one shared seam polygon. The seam rests at 46.7%, as recommended by ChatGPT's seam proof for the new split-fitted art. | Fixed |
| 2 | The split no longer reacted to the mouse. Round 2 replaced Round 1's pointer push with a fixed wave. | Home hero, desktop | Pointer push restored as a soft bulge. Distance is measured from the undisplaced seam and the offsets are relaxed along it, so no spikes. There's no bend through the collar band, where the two collars differ. Off with reduced motion and on touch. | Fixed |
| 3 | The hero description was on one line and ran under the character's arm. | Home hero, 1280–1440 | Wraps at 40ch with balanced lines. | Fixed |
| 4 | Collar smudge: dark hair strands behind the neck showed at the suit collar. | Hero art | ChatGPT's `base-v2` adopted. Layered looks stack on it, and the new presets use it. | Fixed (art) |
| 5 | The shorter mustache had a ragged, patchy left tip. | Hero art | `mustache-medium-v3` adopted as the default and as "Medium" in the picker. R5 and v2 are hidden. | Fixed (art) |
| 6 | The phone hero showed the split-fitted suit alone, which reads off-centre. All three character copies were downloaded, even the hidden ones. | Home hero, ≤600px | Phones show one whole character (`formal-suit-open-v2`, the same face, base and mustache). Every copy is lazy, so a phone fetches 1 character image instead of 3. | Fixed |
| 7 | The tablet seam (50.4%) didn't match desktop. | Home hero, 601–900px | 46.7%, the same as desktop. | Fixed |
| 8 | Hero copy over the character's bright shirt was hard to read. | Home hero, ≤900px | A soft dark halo behind the description. | Fixed |
| 9 | Featured Work on phones: the 3D card was a ~120px sliver whose title wrapped letter by letter, and always-open toolkit chips piled over the small cards. | Home, ≤768px | One card per row at full width, at most 4 chips, and no "Toolkit" heading. | Fixed |
| 10 | Every brain area showed "17%". No top-level area has a rating, so the split was a meaningless placeholder. | Home "How I Think", /stats | Percentages are hidden on any level with no ratings (rows, detail card and accessible names). They come back on their own when ratings exist. | Fixed |
| 11 | Review cards printed "Maybe" and "Does not recommend" next to the reviewer's name. | Home reviews | Only "Recommends" is shown publicly. The rest stays in the admin. | Fixed |
| 12 | Brain trail crumbs were 20px tall, too small to tap. | Home, /stats | An invisible pad gives a 44px target without moving the layout. | Fixed |
| 13 | The status badge was cut off mid-word ("IN DEVELOPMENT (EARLY BASE ~2/…"). | /builds, ≤900px | Wraps instead of truncating. | Fixed |
| 14 | Project logos were raw 1–2 MB PNGs for 40px icons. The Arithmetic Destination "logo" is wide title art on solid black, so it showed as a black box. | /builds cards | Logos go through `next/image`. That one logo blends its black background into the tile. | Fixed |
| 15 | "Load the 3D model" showed as a bare browser button with no stage. Its CSS only arrived with the lazy viewer chunk. | 3D project pages on touch (e.g. Human Heart) | The stylesheet is also imported by the placeholder. | Fixed |
| 16 | Image list captions were cut to one line ("Behind 49 Specialist with Each specific…"). | Project pages | Two lines, then an ellipsis. | Fixed |
| 17 | The profile card's role line ran past the card and the screen edge ("…XR CREATO"). | /origin, 390 | Wraps. | Fixed |
| 18 | Headline gradients ran to full magenta. CLAUDE.md says magenta is never a fill. | /origin hero, quote and closing; /comms headline | The run ends on a coral tint of the accent (orange 62% + magenta). | Fixed |
| 19 | The skill map downloaded unused columns (timestamps, notes, metadata). | Home, /stats | Only the read columns are selected: 100 KB → 64 KB for nodes. | Fixed |
| 20 | The graphic-design boards repeated the page title as baked-in text. The doorway accent was too orange. The icons had no safe zone. | GD project pages, /comms, app icons | ChatGPT's `manifest-v3.json` merged. All 6 slots were spot-checked against `previous` and kept. | Fixed (art) |
| 21 | Picker thumbnails showed the old mustache, base and turtleneck. | Outfit picker | Regenerated from the Round 7 kit (base-v2, mustache-medium-v3, turtleneck collar v2). | Fixed |
| 22 | In small disciplines the "More …" grid repeated the two projects already shown as Previous / Next (e.g. KingSummon). | Project pages | The grid lists only projects that prev/next don't show, and disappears when there are none. | Fixed |

## Checked and OK

| Check | Result |
|---|---|
| Horizontal overflow | None on any route at any width. |
| h1 | Exactly one per page. |
| Console / page errors | None on production, apart from the expected 404 on the 404 route. |
| Broken links | None. AeiMate's site redirects (307); LinkedIn refuses bots (999), as expected. |
| Keyboard focus | Every tab stop shows focus. The brain regions use the region lift, /builds cards use `:has(:focus-visible)`, and the search field uses `:focus-within`. |
| Outfit picker | Opens from the keyboard, picks, and Esc returns focus to "Change outfit". Bottom sheet at 390. All 9 outfits and the Round 7 mustache work. |
| Comments drawer | Opens, has the composer and public/private choice, and Esc returns focus to its trigger. |
| Reviews | Carousel cards, "Read more" and "Leave a Note" all work. |
| A picked look | Draws as one whole character. A saved look that uses a retired layer falls back to the default split instead of breaking. |
| Scroll wipe and the 3D-card handoff | Still work. The 3D card deliberately shows the 3D work (Round 1 decision), not the character. |
| Journey | Footage loads when motion is on. Under reduced motion it isn't shown (by design). |
| Pink line near the cursor | That's the site's ribbon cursor trail, not the seam. |
| Supabase security | Read-only check 6/6: private review notes hidden, public views readable, guests and contact messages unreadable, anonymous uploads refused. |
| Small targets still under 44px | Each is at least 24px (WCAG 2.2 AA): the CV tab (27×44), /builds title links (28px tall), and public/private (38px). |

## Known and left as is

- **/stats data on this machine:** it takes 5–8 s to arrive here. Most of that is this network's slow TLS handshake to Supabase (1.5–2.4 s per connection), plus about 2 s from the server. The download is now a third smaller. On a normal connection it should take 1–2 s.
- **Hero rotating roles:** they still say "3D Generalist". That comes from the CMS: change it in nngtw-admin.
- **Leather jacket neckline:** a thin grey rim shows under the leather jacket in the picker. ChatGPT noted that this neckline matte needs its own re-export.
- **Progress scores:** "~2/10" and "~1/10" on project badges are Reagan's own ratings, so the wording was left alone.
- **Local production images:** a local production build on this IPv6-only network needs `NEXT_IMAGE_ALLOW_LOCAL_IP=1` to optimise Supabase images. Deploys don't.

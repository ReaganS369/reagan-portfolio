# Interactive research for portfolio v2

Reviewed the local `version-2` site at 1280 × 720 on 5 December 2026. I watched the intro and settled hero, inspected the homepage sections, and followed the live links to Builds, AeiMate, Origin, Stats, and Comms. The ideas below are ranked within each section by value relative to implementation effort. Slot names are proposals unless marked as delivered.

Keep the original HTML content, visible controls, and keyboard paths as the baseline. Honor reduced motion, pause animation outside the viewport and when the document is hidden, and use Save-Data only as an additional hint where available. Let layout and width determine the default image candidate. Treat byte estimates as transfer budgets and profile frame time on a lower-end phone. [Responsive image source selection](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/img) · [Reduced-motion preference](https://www.w3.org/TR/mediaqueries-5/#prefers-reduced-motion) · [Save-Data specification](https://wicg.github.io/netinfo/#dom-networkinformation-savedata)

## Home hero

Now — a jacket intro moves from center to the right and hands off to a split Hawaiian/jacket portrait, the name and role, the CV ribbon, and two calls to action.

| Rank · impact/effort | Interaction | Asset needs | Mobile and slow connections |
| --- | --- | --- | --- |
| 1 · High/Low | Paint the aligned portrait, name and actions immediately. Play the handoff after the first image decodes. Give the showreel an explicit poster-backed play action. | Delivered `hero-hawaiian-1x`, `hero-jacket-1x`, both LQIPs. Reuse the showreel thumbnail or commission `hero-showreel-poster`. | The title stays immediately usable. Keep the intro clip off the critical download path and serve a still on reduced motion. |
| 2 · High/Low | Play a 120 ms blink every 4–8 seconds while the hero is settled. Keep both outfit halves on a shared timer. Add independent, very small torso breathing. | Delivered `hero-hawaiian-blink-patch`, `hero-jacket-blink-patch`. | Each patch is a small alpha overlay. Stop the interval offscreen and avoid preloading a full second portrait. |
| 3 · Medium/Medium | On fine pointer only, ease the head up to 6 px sideways and about 1.5° around the neck. Hair can lag 30 ms as a second layer. | `hero-hawaiian-layer-head`, `hero-hawaiian-layer-body`, `hero-hawaiian-layer-hair` and jacket equivalents. | Layers increase decode memory and complicate the split seam. Use one composite on touch, low-data and reduced-motion paths. |

Apple’s motion guidance emphasizes clear feedback and continuity. Rive Studio demonstrates composing independent animation states. The same principles work with transforms and a small transparent patch. [Apple design guidance](https://developer.apple.com/design/human-interface-guidelines/motion) · [Rive Studio](https://rive.app/features)

## Featured-work bento

Now — four linked discipline cards introduce Games, 3D, XR and apps, and Graphic Design with a separate Builds entry.

| Rank · impact/effort | Interaction | Asset needs | Mobile and slow connections |
| --- | --- | --- | --- |
| 1 · High/Low | On intentional hover or keyboard focus, reveal one useful sentence and a concrete preview title. Keep the main card a normal navigation link. | Delivered `bento-game-cover`, `bento-3d-cover`, `bento-xr-cover`, `bento-graphic-cover` and derivatives. | Use the static small/medium art as the default. Give touch users the same visible title and link. |
| 2 · High/Medium | Add an explicit preview control to the 3D card. Play the short heart camera loop on request and stop it when scrolled away. | Delivered `bento-3d-loop`, its poster and lite encode. | Poster first. One decoding video at a time. Keep the user’s place if they visit the category and return. |
| 3 · Medium/Medium | Add a focusable “What went into this?” toggle with up to three tool chips and one genuine crop per discipline. | `bento-game-evidence`, `bento-3d-evidence`, `bento-xr-evidence`, `bento-graphic-evidence`. | Load the preview after opening and reserve its aspect ratio to prevent layout shift. |

Apple’s AirPods page groups feature demonstrations around a product image. For this smaller grid, borrow the relationship between feature and media, with the journey still controlled by the visitor. [Apple AirPods Pro](https://www.apple.com/airpods-pro/)

## The Journey

Now — The Journey has a separate Play Auto Journey control and presents the career sequence on the homepage.

| Rank · impact/effort | Interaction | Asset needs | Mobile and slow connections |
| --- | --- | --- | --- |
| 1 · High/Low | Add clickable chapter ticks and a Pause/Resume option. The active year can follow the section in view. | Existing milestone titles and artwork. | Use ordinary links to chapter anchors and a light active state. Keep the chronology readable without auto-play. |
| 2 · Medium/Low | At each milestone, offer one “See the work” drawer with a thumbnail and one relevant case-study link. | `journey-ks-capstone-card`, `journey-lamzing-card`, `journey-arkham-card`, `journey-systemstar-card`, using delivered project cards where possible. | Lazy load each thumbnail only when its drawer opens. Use 640 px or smaller. |
| 3 · Medium/Medium | Introduce a three-chapter highlight playback with clear progress and a persistent exit. Allow manual previous/next at all times. | `journey-reel-poster`, `journey-reel-lite` if real showreel clips are cleared. | Keep cinematic media behind the play control and preserve direct access to chronology. |

The Met’s Heilbrunn Timeline makes chronology navigable through associated objects and essays. Vimeo chapters show how manual jumps can coexist with linear playback. [The Met](https://www.metmuseum.org/essays) · [Vimeo chapters](https://help.vimeo.com/hc/en-us/articles/12426231245585-How-to-use-chapters)

## How I Think

Now — an attached brain map offers six selectable regions, a back trail, and a link to the fuller Stats explorer.

| Rank · impact/effort | Interaction | Asset needs | Mobile and slow connections |
| --- | --- | --- | --- |
| 1 · High/Low | Synchronize active state between a visible skill list and the six regions. Focus previews the label. Enter opens the region. Esc returns focus to the parent. | Existing region drawing and text. | The list remains the primary touch path and works before the illustration is ready. |
| 2 · High/Medium | Reveal one real project example when a region opens, such as Technical Art with a link to the Heart model after the general skill summary. | `brain-region-example-<area>` for documented examples, or reuse a shipped project card. | Request imagery after opening a region. Use a thumbnail with an accessible text equivalent. |
| 3 · Medium/Low | Hold the map footprint during initial load with a subdued drawing and crossfade once the live map is ready. | Delivered `stats-map-fallback`, including small and medium sizes. | One optional request. Keep the labeled list active if the graphic or JavaScript arrives late. |

Ableton’s Learning Music connects a readable grid to immediate feedback and lets visitors explore one concept at a time. That pairing is a better model for the brain than adding more decorative motion. [Ableton Make Beats](https://learningmusic.ableton.com/make-beats/make-beats.html)

## What Others Say

Now — a testimonial section includes a Read more control and a Leave a Note action.

| Rank · impact/effort | Interaction | Asset needs | Mobile and slow connections |
| --- | --- | --- | --- |
| 1 · High/Low | Expand Read more in place, reserve enough height for longer quotes, and restore focus to the trigger when collapsed. | Existing content. | No media request. Keep a readable excerpt and visible trigger. |
| 2 · Medium/Low | Label a visible previous/next quote navigator with the active position. Swipe may supplement those buttons on touch. | `testimonial-avatar-<approved-id>` only where a contributor supplies a portrait. | Prefer initial-based monograms. Preserve native vertical page scroll. |
| 3 · Medium/Medium | Turn Leave a Note into a focused compose flow with a final preview and visible sent or retry state. | Reuse `comments-empty-art` only if the feedback panel needs an empty state. | Keep the draft local while the panel is open and avoid sending until the explicit final action. |

Apple’s motion guidance favors purposeful transitions that explain the result of an action. Use the same approach for opening and returning from a quote or compose panel. [Apple design guidance](https://developer.apple.com/design/human-interface-guidelines/motion)

## Home contact

Now — the home contact call to action invites collaboration and sits above the footer’s final navigation and social links.

| Rank · impact/effort | Interaction | Asset needs | Mobile and slow connections |
| --- | --- | --- | --- |
| 1 · High/Low | Offer stable “Contact” and “Copy email” controls with a short, announced “Copied” state and a visible mail link. | Existing icons. | No media or animation required. Leave the address usable if clipboard access fails. |
| 2 · Medium/Low | Give the contact entrance a restrained glow that responds once to focus or pointer entry, behind the text. | Delivered `comms-door-detail`, or a smaller dedicated `home-contact-door-glow` if a separate crop is necessary. | Keep the graphic decorative and lazy load it below the fold. |
| 3 · Medium/Medium | Add a compact list of collaboration routes, such as games, XR or technical art, that carry an editable topic into Comms. | Reuse the discipline icons or create `contact-topic-icon-strip`. | Normal links should still land on the form when JavaScript is delayed. |

Rive’s state transitions show how a clear focus response can convey the result of input. An HTML control and simple state change are enough here. [Rive Studio](https://rive.app/features)

## Builds

Now — Selected Work has three featured entry controls, a filterable project catalog, and a horizontally navigable company-work rail.

| Rank · impact/effort | Interaction | Asset needs | Mobile and slow connections |
| --- | --- | --- | --- |
| 1 · High/Low | Make each selected discipline filter shareable in the URL, and announce the new count. Preserve filter and scroll when returning from a project. | Existing project cards and category art. | Filter already-loaded metadata and defer any newly visible imagery. Back should behave predictably. |
| 2 · High/Medium | Offer a fast screenshot preview from a card with an alternate “Open case study” action. Restore focus to the exact card on close. | Existing `proj-*-card` and `enh-*` assets. | Load one medium image after user intent. Full resolution only for explicit zoom. |
| 3 · Medium/Medium | Add evidence toggles for prototype, live app, and production pipeline. Use genuine attributes already supported by each project entry. | Proposed `builds-status-symbols`, optional. | Keep the controls as compact text and show a clear reset on small screens. |

GitHub’s filtering model is a useful reference for visible, reproducible search state. Retain the portfolio’s own terms and make the result count legible. [GitHub issue and pull request filters](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/filtering-and-searching-issues-and-pull-requests)

## Project detail pages

Now — AeiMate has a screenshot viewer, an optional live preview, features and build notes, a mockup presentation gallery, and related projects.

| Rank · impact/effort | Interaction | Asset needs | Mobile and slow connections |
| --- | --- | --- | --- |
| 1 · High/Low | Add a compact in-page contents selector on small screens with stable links to the gallery, features, build notes, and related work. | Existing imagery and text. | Native anchor links and one sticky row. No script or media prefetch required. |
| 2 · High/Medium | Add two or three clickable hotspots to a screenshot or model that each explain a concrete design choice. Render the same annotations as a numbered list. | Existing screenshot/model. Proposed `proj-<slug>-annotated-detail` only where a dedicated crop improves clarity. | Inline marks and text are cheap. Load the full-resolution image or model only upon request. |
| 3 · Medium/Medium | Add an accessible Source/Presented switch between the untouched gallery image and the studio composition. Keep the main title in HTML. | Delivered `proj-<slug>-cover-clean`, `enh-*`, and relevant `mock-*`. | Load the other image on focus or click. Keep each image’s native aspect ratio and reserve space. |

Ableton’s examples label the part of the interface being explained. Vimeo chapters show a companion pattern for jumping among media segments. Both favor small clear targets with visible alternatives. [Ableton Make Beats](https://learningmusic.ableton.com/make-beats/make-beats.html) · [Vimeo chapters](https://help.vimeo.com/hc/en-us/articles/12426231245585-How-to-use-chapters)

## Origin

Now — the page moves from a portrait and positioning statement through milestones, disciplines, company systems, interests and active initiatives.

| Rank · impact/effort | Interaction | Asset needs | Mobile and slow connections |
| --- | --- | --- | --- |
| 1 · High/Low | Add a short index with current-chapter state and a visible return to top. Use deep links for experience and initiatives. | Existing portrait and icons. | An anchor index stays usable with no JavaScript. Collapse it into a small menu on phones. |
| 2 · Medium/Medium | Give each company role one real outcome or screenshot to expand in context, with a direct route to the full project. | `origin-experience-<company>-proof` for approved imagery. Use existing abstract covers where project imagery is unavailable. | Load thumbnails on expansion. Avoid uploading confidential source work. |
| 3 · Medium/Medium | Add one annotated Manipur map or original photograph to the early-years chapter. | `origin-manipur-context`; requires a source photo or illustration clearance. | One static image with its named location in the caption. No map SDK required. |

The Met’s collection-led essays show how an item anchors a chronology. Here the personal object or image should support a specific milestone. [The Met](https://www.metmuseum.org/essays)

## Stats

Now — Explore the Mind presents six areas, a search field, a region overview, and a breadcrumb for navigating the skill tree.

| Rank · impact/effort | Interaction | Asset needs | Mobile and slow connections |
| --- | --- | --- | --- |
| 1 · High/Medium | Search names and aliases as a keyboardable list. Selecting a result jumps to its breadcrumb and highlights the related region with a short outline. | Delivered `stats-map-fallback` for initial load. Existing region artwork. | Load the data needed for search first. Keep the results list available even before the drawn map is ready. |
| 2 · High/Medium | Add a “Used in” panel for a few verified skill-to-project connections, with one example per result. | `stats-example-<slug>` only if the delivered card lacks the right focus. | Lazy-load a tiny crop on region entry. Plain links should remain available immediately. |
| 3 · Medium/Medium | Offer a text/list view that shares selected region and breadcrumb with the image view. Make it the natural touch and narrow-layout entry. | Existing icons, optional `stats-view-symbols`. | One DOM path for reduced motion and low-data use. Avoid a second canvas runtime. |

GitHub's search filters demonstrate explicit search scope. Ableton’s labeled interactive examples are a reference for keeping the pictured control and its textual explanation together. [GitHub search filters](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/filtering-and-searching-issues-and-pull-requests) · [Ableton Make Beats](https://learningmusic.ableton.com/make-beats/make-beats.html)

## Comms

Now — a contact card lists email, availability and location above or alongside a form with name, email, topic and message.

| Rank · impact/effort | Interaction | Asset needs | Mobile and slow connections |
| --- | --- | --- | --- |
| 1 · High/Low | Provide editable shortcuts for “Game,” “XR,” and “Technical art” that fill only the topic field and move focus to the message if requested. | Text labels and existing icons. | Keep all fields visible; standard input and submit still work. |
| 2 · High/Medium | Give form progress clear local states for validation, sending, success and retry. Keep typed text if the network drops. | Optional `comms-sent-mark`; decorative `comms-door-detail` is already delivered. | Explicit button state and live-region message. Avoid a background transition that hides the form. |
| 3 · Medium/Low | Add one small reply-expectation or availability disclosure beside the form when Reagan provides current wording. | Existing status icon. | Native disclosure works on touch and requires no third-party embed. |

Apple’s feedback guidance supports showing the result of an action directly. Use the doorway image as quiet context so the form state has priority. [Apple design guidance](https://developer.apple.com/design/human-interface-guidelines/motion)

## Top 10 to build next

1. Paint the clean raster hero and calls to action immediately; move the intro and showreel off the critical path.
2. Add explicit gallery preview and focus restoration on Builds, with medium media by default.
3. Share Builds filter state in the URL and restore scroll on back.
4. Link Stats search results to a visible breadcrumb and a static fallback.
5. Add synchronized blinking and a restrained breath after the hero settles.
6. Add direct Journey chapter controls around the existing playback.
7. Add action-specific loading, retry, and success states to Comms.
8. Give project details lightweight navigation and an image/annotation list that works on touch.
9. Add a few verified skill-to-project connections in Stats.
10. Explore raster head/hair separation as a performance-gated desktop improvement.

## Hero character motion

At desktop width the intro showed the jacket character centered and then shifting right before revealing the home layout and the split outfit. The transition changes position, backdrop, and layers in a short interval. The diagonal CV ribbon passes near the hair while the existing fringe becomes conspicuous on the warm background. The primary actions should be usable as soon as the home content paints.

- **Entrance.** Start with the hero in its final frame at the correct aspect ratio, show the H1 and actions immediately, then reveal the portrait over 240–320 ms with a 10–14 px shift and a soft opacity lift. Give the role and CTA group two short staggered beats. Delay the ribbon until the portrait has settled. Make any longer intro opt-in or first-visit only, and skip it if the poster or asset is delayed.
- **Layered parallax.** If added, keep the body fixed below the shoulders and put the transform origin at the neck. Limit head movement to ±6 px and tilt to ±1–1.5° initially with a roughly 140–220 ms response. The two outfit halves and blink overlays need one shared coordinate space. A true ±6° look would reveal pixels missing from the current front-facing source and would need suitably rendered views.
- **Idle breathing.** Apply scale 1.000–1.006 to a torso-only group over roughly 5–7 seconds, anchored near the chest or lower ribs. Preserve head placement and lock both outfit halves to the same phase. On a single flat raster, keep breathing even smaller or omit it.
- **Blink.** Use the registered patches and exact rectangles in `character/BLINK.md`. Use the same event on both outfit halves. A 25–30 ms fade in, roughly 55–65 ms hold, and 25–35 ms fade out will suggest a blink before returning to the unchanged base. Pause when the document is hidden or the hero moves offscreen.
- **Hair sway.** I can produce a separate foreground lock layer from these masters. A rig-ready raster package also needs painted underlap wherever a moving lock exposes the hairline. Start with two tips moving up to 1–2 px after a head turn, then settle. The vector concept already separates front hair, back hair, face, and body as named groups. No raster hair-sway layer ships in this round.
- **Fallback.** Use the same crop, framing and transparent edges on every tier. Prefer a stable portrait on low-memory phones; reduce motion should resolve immediately to the settled composition. Pause all continuous work when the hero is offscreen and use only composited transforms for the active motion.

Ship the clean raster with its present facial hair and both existing outfits. It preserves the rendering continuity through the intro handoff. The flat vector is an alternative character look for a future expression-driven or heavily animated treatment. [Apple design guidance](https://developer.apple.com/design/human-interface-guidelines/motion) · [Rive state machine and layers](https://rive.app/features)

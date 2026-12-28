# Site decisions: boss's rulebook

Every Claude session reads this **before changing any UI**. Each rule below is a choice boss made himself. If a change you plan would undo one, **stop and ask boss first**, even if you think the old way looks wrong, is slower, or fails a contrast or design number. Write down the problem once and leave the look as it is.

Boss, 2026-12-21: *"we make changes, I fix them, and you modify it because you think it is not good... when I come back it is again broken. I don't want to keep on repeating each time I ask."*

- Dates are when boss decided. Sources: boss's own messages and the Claude memory notes.
- The general coding rules stay in their own files: [DESIGN_RULES.md](DESIGN_RULES.md), [TYPE_SCALE.md](TYPE_SCALE.md), [SEO_RULES.md](SEO_RULES.md), [PERFORMANCE_RULES.md](PERFORMANCE_RULES.md) and [v2/CHARACTER_ASSET_RULES.md](v2/CHARACTER_ASSET_RULES.md). Where a rule here clashes with them, **this file wins** (for example, white text on the orange button).
- To add a rule: only from boss's words, with the date. Never remove one without his OK.

---

## 1. Hero: avatar placement and crop

1. **Keep the old avatar size and placement on phones.** Some of the body is cut off at the right edge on purpose. Don't shrink or move the character to "fit". *(2026-12-21: "we need the old character placement... It should have some body part cut off, that's intentional.")* Don't change without asking boss.
2. **The face is always fully visible**, on every screen, including tall phones and in-app browsers. Only the body may be cropped. Tall phones use the old site's size (he is no longer made smaller there), and he shifts left just enough that his glasses and both ears stay visible; phones of 393 x 780 shape and shorter keep their exact spot. *(2026-12-21; tall phones 2026-12-27)* Don't change without asking boss.
3. **The hero is centred on every reload**, never off-centre some of the time. *(2026-12-18)* Don't change without asking boss.
4. **He never jumps while scrolling on a phone.** His size and place are fixed for the visit, so the browser's address bar can't move him; only a rotation or a new width works them out again. The small breathing, the blink and the waving split line stay. *(2026-12-27)* Don't change without asking boss.

## 2. Hero: loading and reveal

1. **The hero appears complete or not at all.** The avatar never shows before the name, role line, tagline and buttons, even on slow internet. Why: a half-loaded hero "feels like a broken site" to clients and recruiters. *(2026-12-21)* Don't change without asking boss.
2. **The split never shows an empty half.** The whole formal stays on screen until both halves are painted. No "one half first, then the other half". *(2026-12-21)* Don't change without asking boss.
3. **Entrance order:** the name, then the role line, then the description, then the CTA buttons, one by one. *(2026-12-19)* Don't change without asking boss.
4. **Keep the old letter-by-letter name animation** and the short fade-in on the role line, description and buttons. *(2026-12-10: "we need them")* Don't change without asking boss.
5. **Keep the role-changing animation.** Nothing below the hero (the "Design, build immersive worlds..." line) moves or jumps down when the role appears. *(2026-12-11)* Don't change without asking boss.
6. **Phones and upright tablets, reveal order:** he shows whole and blurred in his final place, together with the text; then he sharpens in place (a fade only, no upward movement, and the mustache comes with the face); only then the split slides in. Never half a face or a cut-off body, on slow internet too. *(2026-12-27)* Don't change without asking boss.
7. **The hero description reads exactly:** "Designing and building immersive worlds through games, XR and animation." (the old site's line, all screen sizes). *(2026-12-27)* Don't change without asking boss.
8. **No "Browse by role" row in the hero,** at any screen size: the description is followed directly by the two buttons. The Selected Disciplines cards below link to the same pages. *(2026-12-28)* Don't change without asking boss.

## 3. Hero: split, outfits, mustache and blink

1. **The hero is a split: casual on the left, formal on the right, always.** *(2026-12-18; brought back from the old site before the v2 merge)* Don't change without asking boss.
2. **First visit:** the main formal only, with the intro splash. **Later reloads:** no splash, and the outfits change. After a moment the split comes in from left to right. *(2026-12-18)* Don't change without asking boss.
3. **The next split is always a new random outfit.** It is never the one just shown, and the same pair doesn't repeat back to back. *(2026-12-18)* Don't change without asking boss.
4. **The split line moves like the old site (port 3001):** wavy, like a curtain in the wind. Slow mouse movement pulls it; normal or fast movement only ruffles it, and it springs back. Phones get the same drag as desktop. When unsure, match the old 3001 split's smoothness. *(2026-12-18)* Don't change without asking boss.
5. **The avatar tilt and hover effect belongs in the 3D Design section only, not the hero.** The hero keeps only the split's wave. *(2026-12-18)* Don't change without asking boss.
6. **The formal shows in the homepage 3D Design section**, as on the old site before the v2 merge. *(2026-12-18)* Don't change without asking boss.
7. **No click or tap effect on the avatar:** no eyes closing on tap. *(2026-12-18)* Don't change without asking boss.
8. **Avatar art changes only by generating a clean new file:** no cut-outs or hand retouching of visible pixels (see [v2/CHARACTER_ASSET_RULES.md](v2/CHARACTER_ASSET_RULES.md)). The one exception boss asked for himself is the 2026-12-21 cheek-mole removal and the mustache patches cropped to the lip area (no chin; originals in `design/archive/avatar-2026-12/2026-12-21-retouch/`). *(2026-12-09, 2026-12-21)* Don't change without asking boss.
9. **Never use archived avatar images on the site.** They may be deleted at any time; use only the ones boss selected. *(2026-12-16)* Don't change without asking boss.
10. **The blink stays as it is:** the eyes-closed copy flashes about every 3.5 to 7 s, sometimes doubled, both halves together. It doesn't blink off screen, in a background tab or with reduced motion. *(explained to boss and kept, 2026-12-21)* Don't change without asking boss.

## 4. Intro splash

1. **Tap to skip works from 3 seconds.** *(2026-12-21; it was 5 s before)* Don't change without asking boss.
2. **The intro never auto-skips.** One quality is picked by connection speed, and the whole clip downloads before it plays. *(2026-12-12: "if the full 720p is done, then we start the video")* Don't change without asking boss.

## 5. Nav ribbons

1. **Both hero ribbons (the grey nav and the orange CV) match `version-1` exactly:** the same sizes, text, spacing, tilt and hover effects. Compare side by side with the old site on port 3001 before any nav change. *(2026-12-21)* Don't change without asking boss.
2. **The RS logo is not on the hero ribbon.** It appears only in the flat nav bar after scrolling. *(2026-12-21)* Don't change without asking boss.
3. **Speed tweaks are allowed only if nothing visible changes.** *(2026-12-21)* Don't change without asking boss.
4. **Over the homepage Journey section:** the menu bar **always shows on phones** and **hides on desktop**. *(2026-12-21)* Don't change without asking boss.
5. **One tap or click on the tilted orange ribbon's CV text opens the CV PDF,** on phones and desktop. The page still never scrolls sideways. *(2026-12-27)* Don't change without asking boss.

## 6. Theme and buttons

1. **The theme is frozen:** no font or colour changes. *(2026-12-15)* Don't change without asking boss.
2. **White text on the orange primary button.** The dark-label "contrast fix" was tried and rejected; don't propose it again. *(2026-12-19: "White text on orange is better than black")* Don't change without asking boss.
3. **The homepage CTA buttons keep their original colour, style, hover and click.** Boss: "I took so much time creating them, I don't want to change them." *(2026-12-11)* Don't change without asking boss.
4. **There are only three button types** (primary, secondary and the link-style "see all" button, one source: `src/components/ui/button.css`), and every button on the site is one of them. No new button styles. *(2026-12-11)* Don't change without asking boss.
5. **Pills are not too rounded, with one consistent corner radius.** Pill size: 32px tall, 4px top and bottom, 12px left and right (the size of the hero's old role pills, removed 2026-12-28). *(2026-12-09, 2026-12-19)* Don't change without asking boss.

## 7. Bento (homepage featured work)

1. **Phone layout = the old two-column layout:** Game Dev full width on top; XR & App and Graphic Design stacked on the left; 3D Design tall on the right. Tablet and desktop stay as they are. *(2026-12-19)* Don't change without asking boss.
2. **The 3D Design card shows the figure down to the thighs on phones.** *(2026-12-19)* Don't change without asking boss.
3. **No AI-generated thumbnail on the 3D Design card.** *(2026-12-18)* Don't change without asking boss.

## 8. Journey (homepage)

1. **The year gaps are intentional:** 2020, 2022, 2024, 2025, 2026, Future. Don't add 2021 or 2023. *(2026-07-26)* Don't change without asking boss.
2. **A resting card shows only the year and the title.** The details animate in on hover and stay on click. No shadow, no dark panel, no blur, and one colour (orange). *(2026-07-28)* Don't change without asking boss.
3. **No "start a conversation" button and no sub-details** in the chapter cards. *(2026-07-28)* Don't change without asking boss.
4. **Still pictures first, then the video** once it's ready on the right frame. **The year pill is a bottom tab bar** with no arrows, and FUTURE reads "Future". *(2026-12-21)* Don't change without asking boss.

## 9. Brain ("How I Think" and /stats)

1. **The brain's labels show on hover, like diagram labels,** with more padding on the left. *(2026-12-09)* Don't change without asking boss.
2. **The paper-cut character is the v3 art used as is** (v5 = v3 art on the v4 rig), not a redraw. *(2026-12-05: "I think V3 looks fine")* Don't change without asking boss.
3. **The brain inside the character's head was removed.** *(2026-12-05)* Don't change without asking boss.

## 10. 3D viewers

1. **Only real 3D models on 3D pages, with no AI-generated images.** AI images are only a stand-in where nothing real exists. *(2026-12-09)* Don't change without asking boss.
2. **The rat's origin sits at the centre of its body, leaving out the tail,** and the rat is centred in the preview. *(2026-12-19)* Don't change without asking boss.
3. **When nothing is selected, all items show.** *(2026-12-19)* Don't change without asking boss.
4. **Heart viewer:** hovering stops the rotation, and it restarts after 5 s without hover. It can be dragged sideways and springs back. Zoom goes into the centre, not toward the cursor. After 3 s without zooming or dragging, it eases back to the old closest zoom. No "drag to rotate" text. *(2026-12-09)* Don't change without asking boss.
5. **Keep the heart's detail:** the live model uses 2K textures (`human-heart-opt-v2.glb`). Never trade away visible detail for size. *(2026-12-11: "don't lose the details")* Don't change without asking boss.
6. **The render modes (Final, Clay, Wireframe) are stacked, with Clay level with the button.** The selected mode has a filled orange icon and no background fill. Hover gets an orange outline and orange text. *(2026-12-09)* Don't change without asking boss.

## 11. Reviews and comments

1. **One comment per guest per project, plus one homepage review.** Guests can edit and delete their own. *(2026-12-12)* Don't change without asking boss.
2. **One shared, prefilled guest profile** (name, avatar, how you know him), with no "Change" button. A name change applies to their earlier posts too. *(2026-12-12)* Don't change without asking boss.
3. **The project comment form looks the same as the homepage review form**, with the same padding. *(2026-12-12)* Don't change without asking boss.
4. **Public is the default; private is a toggle.** There is no "Would you recommend" question. *(2026-12-11)* Don't change without asking boss.
5. **The comment card stays still on hover:** no up-and-down movement and no background highlight. The whole card acts as the button; "Leave a comment" changes colour and gets an underline on hover. *(2026-12-11)* Don't change without asking boss.
6. **No inline scroll inside the comment section** (no double scroll). *(2026-12-09)* Don't change without asking boss.
7. **When the star rating changes, only the face's expression changes.** The body stays the same. *(2026-12-11)* Don't change without asking boss.
8. **The pop-up character shows head to thighs on desktop and the upper chest only on phones.** *(2026-12-12)* Don't change without asking boss.
9. **Test reviews:** delete Samu and Tabi; keep Nimla (that one is boss's). *(2026-12-21)* Don't change without asking boss.

## 12. "Let's Talk" character (homepage bottom)

1. **On phones it breathes and blinks in place:** no waving and no sliding in from the sides. *(2026-12-21)* Don't change without asking boss.

## 13. Build (project) pages

1. **The "All builds" button reads "All work"** on every project page. The nav bar label doesn't change. *(2026-12-11)* Don't change without asking boss.
2. **The 3D card's top edge lines up with the bottom of the visible breadcrumb text** (≥769px). Measure the visible edges, not tap boxes. *(2026-12-10)* Don't change without asking boss.
3. **"How it was built" tabs play in a loop:** the first tab for 15 s, the middle tabs for 8 s, the last for 15 s. An orange line runs under the tabs, and a pink line fills along it with the timer. *(2026-12-11)* Don't change without asking boss.
4. **Copy is short and punchy:** no polygon counts, and no "Three.js" on 3D model pages. Tools come right after the summary. *(2026-12-09, 2026-12-11)* Don't change without asking boss.
5. **Credits are listed as points** and set in semi-bold, with no underline and no italic. Include the BlenderKit link. *(2026-12-11)* Don't change without asking boss.
6. **"Other projects" shows 5 cards:** 3 of the same type first, then 1 game, then random ones, with no repeats and never the current project. The whole card is the link, and the cards rotate with dots. *(2026-12-11)* Don't change without asking boss.
7. **The KingSummon cover is the castle-battle art from the latest Nngtw site.** Archive the old screenshot; don't delete it. *(2026-12-21)* Don't change without asking boss.
8. **The Lumsing tricycle model is credited to Lumsing Technology Private Limited.** The circulatory-system model is not shown (but kept on disk). *(2026-12-18)* Don't change without asking boss.
9. **SystemStar client names, dealers and people never appear.** Real images replace the placeholders later. *(2026-12-15)* Don't change without asking boss.

## 14. Content and socials

1. **No Twitter/X anywhere.** Instagram and LinkedIn are the main links; YouTube is added. *(2026-12-16)* Don't change without asking boss.
2. **Roles are Technical Artist, Game Designer and 3D Generalist,** as on the old site. *(2026-12-16)* Don't change without asking boss.

## 15. Branches

1. **There are only two branches:** `main` (the final, live site with v2 and v3 merged) and `version-1` (the old site from before v2, `106a5f5`, kept for comparison). Don't create, delete or rename branches without asking. *(2026-12-21)* Don't change without asking boss.
2. **The old site runs on port 3001 and main on port 3000**, so boss can compare them. *(2026-12-11)* Don't change without asking boss.

## 16. Push policy

1. **Push and publish nothing until boss lifts this himself:** no git push, no deploys and no uploads. All fixes stay local. *(2026-12-21: "From now on, do not post anything.")* Don't change without asking boss.
2. **Commit only when boss clearly asks.** *(2026-12-10)* Don't change without asking boss.
3. **Nothing goes live before boss has reviewed it locally.** *(2026-12-19)* Don't change without asking boss.

## 17. Workflow

1. **Don't "improve" looks on your own.** If something looks off to you, report it once and keep boss's version. *(2026-12-19, 2026-12-21)* Don't change without asking boss.
2. **Boss reviews every visual change** on localhost (or Wi-Fi) links. No screenshot sheets unless he asks; delete scratch screenshots. *(2026-12-10)* Don't change without asking boss.
3. **The approval code is exactly "yes, run".** Nothing else counts. *(2026-12-10)* Don't change without asking boss.
4. **Delete no files** (only test files Claude made); archive instead. *(2026-12-15)* Don't change without asking boss.
5. **Avatar source art stays outside git and Supabase,** in `Portfolio_2026\Assests\3D\avatar\gemini\`. *(2026-12-16)* Don't change without asking boss.
6. **"Level" or "aligned" means the visible edges** (text and borders), never invisible boxes. *(2026-12-10)* Don't change without asking boss.

---

## Ask boss

These were unclear or left open. Don't guess. Ask boss and then move the answer into a section above.

1. **"The line under it... put it in the left corner"** (2026-12-21, said right after the Journey menu-bar point): which line? Possibly the orange line under the Journey year tabs.
2. **Build page tabs:** should the "How it was built" tabs get a smooth fade when they switch, like the brain? (Open since 2026-12-21.)
3. **Hero button "keep 58"** (2026-12-10: "hero button keep 58 then close to rules"): 58px was off the spacing scale. Is it still wanted, or does the type and spacing scale win?
4. **Section heading numbers** (2026-12-10): boss disliked the "1 2 3" numbers on headings but liked the faint "big ghost" background numbers. Which style is final on every page?
5. **Loading colours** (2026-12-09): the first-load bar "should be pink". Does that still apply to today's loader?
6. **`version-1` nav label is 10px on phones**, below the 12px type minimum. It was kept for the exact old look. OK to leave?
7. **Fur-coat jaw edge:** dropped on 2026-12-21 as normal at 5× zoom. Confirm nothing is to be done.

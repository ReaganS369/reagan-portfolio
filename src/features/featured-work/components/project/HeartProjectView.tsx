/** @format */

'use client';

// The Human Heart project page (Dec 2026, moved from the lab): the shared
// ProjectShell with one left side (the 3D hero, then "How it was built" as 5
// workflow tabs and a small "Credits & sources" dropdown), the 3D card topped
// level with the breadcrumb's text and sized to fit one screen with the
// comment card under it, which opens the shared comment pop-up. Scoped to
// .hh-page, so no other project page changes. Facts come from
// projectsData.tsx + the credits.

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Brush, HeartPulse, MessageCirclePlus, Image as ImageIcon, Package, Palette } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ProjectItem, CaseStudyTab } from '@/src/features/featured-work/data/projectsData';
import { ProjectShell } from '@/src/features/featured-work/components/project/ProjectShell';
import { CommentModal } from '@/src/features/comments';
import { CommentsShowcase, useShowcaseRows } from '@/src/features/comments/CommentsShowcase';
import { HomeCharacter } from '@/src/components/home/HomeCharacter';

// The page's flex gap (.pj): every override below is written against it.
const GAP = 'var(--pj-gap)';
// Hero -> first block: an in-page block gap (64px).
const BLOCK_GAP = 'var(--space-8)';

/* =========================================================
   The comment card beside the heart, its pop-up and the list below (a).
   Scoped to .hh-cm.
========================================================= */

const COMMENTS_CSS = `
/* Every width: the card sits right under the heart, in the same wrapper (one
   sticky unit on desktop). The page's own comments block never shows a form:
   the form lives in the pop-up. */
.hh-cm .pj-hero__media--model { display: flex; flex-direction: column; gap: var(--space-4); }
/* The viewer mounts after the slot, so order puts the card under it. */
.hh-cm .hh-side-cm { order: 2; }
/* With comments on the page the card goes (the Comments section below takes
   over); its empty slot takes no room or gap. */
.hh-cm .hh-side-cm:empty { display: none; }
/* The full-width Comments section (CommentsShowcase): after How it was built
   and Credits, out of the sticky hero; hidden while there are no comments. */
.hh-cm .pj > .hh-cmx-slot:empty { display: none; }
.hh-cm .pj > .cm-section .cm-thread > .cm-composer { display: none; }
/* No comments section on the page: the pop-up holds everything. */
.hh-cm .pj > .cm-section { display: none; }

/* No glow around the card (Reagan, Dec 2026: the card sits on the plain
   page), and no pink wash inside the viewer: only its orange one stays. */
.hh-page .mv__stage {
  background:
    radial-gradient(ellipse 70% 60% at 50% 42%, color-mix(in srgb, var(--primary) 10%, transparent), transparent 70%),
    var(--surface-well);
}

/* ---------- the entry under / on the 3D card ---------- */

/* The comment card under the 3D card (Dec 2026): no title, a two-size message and the
   "Leave a comment →" Link under it (Reagan's V2.4, Dec 2026). The whole card is one
   button: the link's hit area stretches over the card (stretched-button
   pattern), so there is a single control. Static on hover: only the Link changes. */
.hh-convo { position: relative; z-index: 1; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); padding: var(--space-5); border-radius: var(--radius-sm); border: 1px solid var(--line); background: var(--surface-well); cursor: pointer; }
.hh-convo > * { min-width: 0; }
/* "Leave a comment →": the shared Link button (button.css). Here it only keeps
   its size (14px, 36px tall) and stays static so its ::after covers the whole
   card; hovering the card shows the Link's hover. */
.btn.hh-convo__link { position: static; flex: none; min-height: 36px; padding: 0; font-size: var(--fs-small); }
.hh-convo__link::after { content: ''; position: absolute; inset: 0; border-radius: inherit; }
/* the Link's press nudge (button.css) would make the link the ::after's box mid-click,
   shrinking the hit area so the click misses; on this card nothing moves */
.btn.hh-convo__link:active { transform: none; }
/* hovering anywhere on the card = hovering the link: stays orange, the bubble tilts */
.hh-convo:hover .hh-convo__link .btn__icon { transform: rotate(-12deg) scale(1.1); }
@media (prefers-reduced-motion: reduce) { .hh-convo:hover .hh-convo__link .btn__icon { transform: none; } }
.hh-convo:has(.hh-convo__link:focus-visible) { outline: 2px solid var(--primary); outline-offset: 2px; }
.btn.hh-convo__link:focus-visible { outline: 0; }
@media (max-width: 768px) {
  .hh-convo { padding: var(--space-4); }
}

/* the message in two sizes (big and bright, then smaller and muted), the Link
   left-aligned under it */
.hh-convo__link { justify-self: start; }
.hh-convo__msg { display: grid; gap: var(--space-1); }
.hh-convo__big { margin: 0; color: var(--light); font-family: var(--font-subtitle); font-size: var(--fs-h3); font-weight: 600; line-height: 1.3; }
.hh-convo__sub { margin: 0; color: var(--ink-2); font-family: var(--font-body); font-size: var(--fs-body); line-height: 1.4; }

/* "No comments yet": one short line, no box or picture. */
.hh-cm .cm-state--empty { display: block; padding: var(--space-2) 0 0; border: 0; text-align: left; }
.hh-cm .cm-state--empty .cm-state__art { display: none; }
.hh-cm .cm-state--empty p { margin: 0; font-size: var(--fs-small); color: var(--ink-3); }

`;

/* =========================================================
   The page grid, with a two-way sticky card + comment unit.
========================================================= */

// auto-play: each tab's time, first round then every round after (loops)
const FIRST_MS = [15000, 8000, 8000, 8000, 15000];
const LATER_MS = [8000, 8000, 8000, 8000, 15000];
// the progress line's fast first 30% of each tab
const ZIP_MS = 500;
// a tab the user picks stays this long, then the rotation carries on
const HOLD_MS = 15000;

const PAGE_CSS = `
/* How it was built: the shell's own tabs give way to the 5 workflow tabs */
.hh-page .pj-case > .pj-tabs:not(.hh-tabs), .hh-page .pj-case > .pj-tabpanel:not(.hh-tabpanel) { display: none; }
.hh-page .hh-wf { display: contents; }
.hh-page .hh-tabs { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 0; overflow: visible; }
.hh-tab { position: relative; display: flex; align-items: center; justify-content: center; gap: var(--space-2); min-width: 0; padding: 0 var(--space-2); }
.hh-tab__icon { flex: none; width: 16px; height: 16px; }
.hh-tab__label { min-width: 0; text-align: left; line-height: 1.2; }
/* too tight for every name (even on two lines): inactive tabs show their icon
   only, the active one its icon + name (its column fits the name, the others
   share the rest equally) */
.hh-tabs.is-compact .hh-tab__label { white-space: nowrap; }
.hh-tabs.is-compact .hh-tab:not([aria-selected='true']) .hh-tab__label { display: none; }
/* the step title's letters sit 24px under the tab row's line (the title's box
   is trimmed to its cap height); the title's letters to the first line: 16px */
.hh-page .hh-tabpanel { margin-top: calc(var(--space-5) - var(--space-6)); padding-top: 0; }
.hh-step { align-content: start; gap: var(--space-2); }
.hh-step > .pj-case__title { text-box: trim-start cap alphabetic; }
/* progress under the row, two stacked lines: a soft orange track edge to edge,
   and a magenta line on it that fills tab by tab (no per-tab underline) */
.hh-page .hh-tabs { position: relative; border-bottom-color: transparent; }
.hh-page .hh-tab[aria-selected='true'] { border-bottom-color: transparent; }
.hh-bar, .hh-bar__fill { position: absolute; left: 0; bottom: -1px; height: 2px; pointer-events: none; }
.hh-bar { right: 0; background: color-mix(in srgb, var(--primary) 45%, transparent); }
.hh-bar__fill { width: 0; background: var(--secondary); }
/* all steps stack in one cell: the panel is always as tall as the tallest step */
.hh-tabpanel { grid-template-areas: 'step'; }
.hh-step { grid-area: step; visibility: hidden; }
.hh-step.is-active { visibility: visible; }
.hh-mat { color: inherit; font-weight: 600; text-decoration: none; transition: color var(--dur-fast) ease; }
.hh-mat:hover, .hh-mat:focus-visible { color: var(--primary); }
.hh-mat:focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; border-radius: 2px; }

/* Before hydration the 5 workflow tabs and the Credits row (both mounted by
   the client) aren't there yet: hold their exact space with a skeleton of the
   same shape (tab row, its line, a step title and three lines), so the
   prev/next cards further down never ride up into this section. Heights are
   the finished section's (tallest step; the flex gap comes on top), and the
   bottom margin is the Credits row and its gap. Gone as soon as the tabs mount. */
.hh-page .pj > .pj-case:not(:has(> .hh-wf))::after {
  --hh-sk: color-mix(in srgb, var(--text) 6%, transparent);
  content: '';
  display: block;
  height: 190px;
  margin-bottom: 81px;
  background:
    linear-gradient(90deg, var(--hh-sk) 0 14%, transparent 14% 21.5%, var(--hh-sk) 21.5% 35.5%, transparent 35.5% 43%, var(--hh-sk) 43% 57%, transparent 57% 64.5%, var(--hh-sk) 64.5% 78.5%, transparent 78.5% 86%, var(--hh-sk) 86% 100%) 0 16px / 100% 14px no-repeat,
    linear-gradient(var(--border), var(--border)) 0 46px / 100% 1px no-repeat,
    linear-gradient(var(--hh-sk), var(--hh-sk)) 0 72px / 40% 20px no-repeat,
    linear-gradient(var(--hh-sk), var(--hh-sk)) 0 108px / 88% 12px no-repeat,
    linear-gradient(var(--hh-sk), var(--hh-sk)) 0 131px / 80% 12px no-repeat,
    linear-gradient(var(--hh-sk), var(--hh-sk)) 0 154px / 60% 12px no-repeat;
}
@media (max-width: 1439px) { .hh-page .pj > .pj-case:not(:has(> .hh-wf))::after { height: 210px; } }
@media (max-width: 900px) { .hh-page .pj > .pj-case:not(:has(> .hh-wf))::after { height: 185px; margin-bottom: 113px; } }
@media (max-width: 480px) { .hh-page .pj > .pj-case:not(:has(> .hh-wf))::after { height: 231px; } }

/* The comments band (SideComments) mounts with the client too, between this
   section and the prev/next cards: until then keep those cards (other
   projects' art) out of sight, so they never show in its place. */
.hh-page .pj:not(:has(> .hh-cf)) > :is(.pj-prevnext, .pj-related) { visibility: hidden; }

/* Credits: the live block is replaced by a small collapsed dropdown (CreditsFoot). */
.hh-page .pj > #pj-credits { display: none; }
.hh-cf { border-top: 1px solid var(--border); padding-top: var(--space-3); }
.hh-cf__toggle {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  min-height: 36px;
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
  font-family: var(--font-ui);
  font-size: var(--fs-micro);
  font-weight: 700;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  color: var(--ink-3);
  border-radius: var(--radius-sm);
  transition: color var(--dur-fast) ease;
}
.hh-cf__toggle:hover { color: var(--ink); }
.hh-cf__toggle:focus-visible { outline: 2px solid var(--primary); outline-offset: 4px; }
.hh-cf__caret { flex: none; color: var(--ink-3); transition: transform 200ms ease, color var(--dur-fast) ease; }
.hh-cf__toggle[aria-expanded='true'] .hh-cf__caret { transform: rotate(90deg); }
.hh-cf__toggle:hover .hh-cf__caret, .hh-cf__toggle:focus-visible .hh-cf__caret { color: var(--primary); }
/* Height animates with the 0fr -> 1fr grid trick. */
.hh-cf__panel { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 240ms ease; }
.hh-cf__panel.is-open { grid-template-rows: 1fr; }
.hh-cf__inner { overflow: hidden; min-height: 0; }
.hh-cf__links { display: grid; justify-items: start; gap: var(--space-1); margin: var(--space-2) 0; padding: 0; list-style: none; font-family: var(--font-body); font-size: var(--fs-small); }
.hh-cf__links a { color: var(--ink-3); text-decoration: underline; text-underline-offset: 3px; }
.hh-cf__links a:hover { color: var(--ink); }
.hh-cf__links a:focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; border-radius: 2px; }
@media (prefers-reduced-motion: reduce) {
  .hh-cf__panel, .hh-cf__caret { transition: none; }
}

/* No section bar (Reagan, Dec 2026): the sections follow the hero directly.
   Its grid row stays empty (0 high), so the first block keeps its block gap. */
.hh-page .pj > .pj-index { display: none; }

/* Phones: breadcrumb -> pills 24px; section bar -> first block, a block gap;
   order: card, hero text, comments (form + list), then the rest. */
@media (max-width: 900px) {
  .hh-page .pj-crumbs { margin-bottom: calc(var(--space-5) - ${GAP}); }
  .hh-page .pj-index { margin-bottom: calc(${BLOCK_GAP} - ${GAP}); }
  .hh-page .pj > * { order: 3; }
  .hh-page .pj > .pj-crumbs { order: 0; }
  .hh-page .pj > .pj-hero { order: 1; }
  .hh-page .pj > .cm-section { order: 2; } /* a only: b and c hide it */
  /* Stacked: title, lede, Tools, What we did, then the 3D card + comments. */
  .hh-page .pj-hero.pj-hero--model { grid-template-areas: 'head' 'about' 'media'; }
}

/* Desktop. The hero is a subgrid spanning the page grid from the title to
   the end of Credits; the card + form unit is its sticky child, so it is
   released at Credits and never rides over the list, More 3D or the footer.
   The section bar, the blocks and Credits sit in the left column, in rows
   the hero spans but leaves empty. Row gaps are margins, set one by one. */
@media (min-width: 901px) {
  .hh-page .pj {
    display: grid;
    grid-template-columns: minmax(0, 1fr) min(40vw, 680px);
    column-gap: var(--space-8);
    row-gap: 0;
    align-items: start;
  }
  .hh-page .pj > * { grid-column: 1 / -1; margin-top: ${GAP}; }
  .hh-page .pj > .pj-crumbs { grid-row: 1; margin-top: 0; margin-bottom: 0; } /* keeps the 16px-from-edge back link */
  .hh-page .pj > .pj-hero.pj-hero--model {
    grid-template-columns: subgrid;
    grid-template-rows: subgrid;
    gap: normal;
    margin-top: var(--space-5); /* breadcrumb -> pills: 24px */
  }
  .hh-page .pj-hero--model .pj-hero__head { grid-column: 1; grid-row: 1; }
  .hh-page .pj-hero--model .pj-hero__about { grid-column: 1; grid-row: 2; margin-top: var(--space-5); }
  .hh-page .pj-hero--model .pj-hero__media--model {
    grid-column: 2;
    align-self: start;
    position: sticky;
    top: var(--hh-unit-top, calc(var(--nav-h) + var(--space-8)));
  }
  .hh-page .pj > .pj-index { grid-column: 1; grid-row: 4; margin: var(--space-5) 0 0; }
  /* The 3D card starts where the breadcrumb row ends (Reagan, Dec 2026): the
     hero sits 24px under the breadcrumb, so the right column moves up by
     that much. The left column and the card's height stay as they are. */
  /* ...and the breadcrumb's tap boxes (44px) reach below its text, so it moves
     up by that much too (--hh-crumb-lift, measured): the card's top edge
     meets the bottom of the visible "All work / 3D Design" text. */
  .hh-page .pj-hero--model .pj-hero__media--model { margin-top: calc(-1 * var(--space-5) - var(--hh-crumb-lift, 0px)); }
  /* The card is capped to the hero group's height (measured in HeroPack). */
  /* Card + gap + comment entry always fit on one screen (≥901px): the card
     is the text group's height, but never taller than what is left of the
     viewport under the breadcrumb, minus the entry and a 16px margin; never
     under 300px, so the model stays usable. svh = the small viewport height,
     so it holds when browser bars show. The 3D camera refits to the canvas. */
  .hh-page .pj-hero--model .mv--hero .mv__stage {
    height: max(300px, min(var(--hh-card-h, 480px), calc(100svh - var(--hh-card-top, 140px) - var(--hh-entry-h, 0px) - 16px)));
  }

  /* How it was built, then the small "Credits & sources" dropdown beside the
     heart; the heart + card unit stops at its end, and the comment list (a)
     follows. */
  .hh-page .pj > .pj-hero.pj-hero--model { grid-row: 2 / 7; }
  .hh-page .pj-hero--model .pj-hero__media--model { grid-row: 1 / 6; }
  .hh-page .pj > .pj-case { grid-column: 1; grid-row: 5; margin-top: ${BLOCK_GAP}; }
  .hh-page .pj > .hh-cf { grid-column: 1; grid-row: 6; margin-top: var(--space-6); }
  .hh-page .pj > .cm-section { grid-row: 7; margin-top: ${BLOCK_GAP}; }
  /* the Comments section: the row after the hero (which ends at Credits), both columns */
  .hh-page .pj > .hh-cmx-slot { grid-column: 1 / -1; grid-row: 7; margin-top: ${BLOCK_GAP}; }
}
`;

/* =========================================================
   Comment form beside the heart, list below, two-way sticky
========================================================= */

/** Comments, after Behance / Dribbble: a floating pill on the 3D card
    ("Comments · N") opens a pop-up holding the form and the list. */
const OPEN_DIALOG = 'hh:comment-dialog';

/** Opens the pop-up; "list" scrolls it to the comments instead of the form. */
const openComments = (focus: 'form' | 'list' = 'form') => window.dispatchEvent(new CustomEvent(OPEN_DIALOG, { detail: focus }));

/** The comment card under the 3D card: no title, the message in two sizes,
    "Leave a comment →" under it. The whole card is one button: the Link's hit
    area stretches over it. Shown only while the page has no comments. */
function ConversationCard() {
  return (
    <section className="hh-convo" aria-label="Comments">
      <div className="hh-convo__msg">
        <p className="hh-convo__big">Got thoughts on this build?</p>
        <p className="hh-convo__sub">I&apos;d love to hear them.</p>
      </div>
      <button
        type="button"
        className="btn btn--link btn--md btn--comment hh-convo__link"
        onClick={() => openComments()}
        aria-haspopup="dialog"
        aria-label="Leave a comment"
      >
        <span className="btn__icon" aria-hidden="true">
          <MessageCirclePlus />
        </span>
        <span className="btn__label">Leave a comment</span>
      </button>
    </section>
  );
}

/**
 * The pop-up: the shared comment pop-up (CommentModal, the homepage review
 * pop-up's comment variant: header, stars, note, avatar builder, Public /
 * Private). It handles its own focus trap, Esc, × and backdrop. As on the
 * homepage, the paper-cut character (HomeCharacter) stands beside it and
 * reacts to the rating and the field in use; hidden on phones and upright
 * tablets, like the homepage. He is mounted from the first open on, so he can
 * fade out when it closes; with no homepage sections here he stays off stage
 * otherwise.
 */
function CommentDialog() {
  const [open, setOpen] = useState(false);
  const [opened, setOpened] = useState(false);
  useEffect(() => {
    const show = () => {
      setOpen(true);
      setOpened(true);
    };
    window.addEventListener(OPEN_DIALOG, show);
    return () => window.removeEventListener(OPEN_DIALOG, show);
  }, []);
  return (
    <>
      {/* to <body>: an ancestor here is transformed, which would offset his fixed layer */}
      {opened && createPortal(<HomeCharacter />, document.body)}
      <CommentModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}

/** The comment card sits under the 3D card in its wrapper, so the two are
    one sticky unit. Once the page has comments, the card goes and the
    full-width Comments section (CommentsShowcase) shows them after Credits.
    Rendered inside the comments provider, so the portals keep its context. */
export function SideComments() {
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const [listSlot, setListSlot] = useState<HTMLElement | null>(null);
  const hasComments = useShowcaseRows().length > 0;
  useEffect(() => {
    const media = document.querySelector<HTMLElement>('.pj-hero__media--model');
    if (!media) return;
    const el = document.createElement('div');
    el.className = 'hh-entry-slot hh-side-cm';
    media.append(el);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- a DOM slot in the shared hero
    setSlot(el);
    return () => el.remove();
  }, []);
  // the Comments section's slot: right where the page's own (hidden) comments block sits
  useEffect(() => {
    const own = document.querySelector<HTMLElement>('.pj > .cm-section');
    if (!own) return;
    const el = document.createElement('div');
    el.className = 'hh-cmx-slot';
    own.before(el);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- a DOM slot in the shared page
    setListSlot(el);
    return () => el.remove();
  }, []);
  return (
    <>
      {slot && !hasComments && createPortal(<ConversationCard />, slot)}
      {listSlot && createPortal(<CommentsShowcase onLeave={() => openComments()} />, listSlot)}
      {/* client only: the dialog portals into document.body */}
      {slot && <CommentDialog />}
    </>
  );
}

/**
 * Desktop: two-way sticky for the card + form unit. If it fits, it sticks by
 * its top. If it is taller than the screen, its top offset follows the scroll
 * delta, clamped between "bottom on the screen's bottom" and "top under the
 * nav": going down it scrolls until its bottom shows, then holds; going up it
 * scrolls back until the heart shows, then holds. It moves exactly with the
 * page, so there are no jumps and nothing animates.
 */
function StickyUnit() {
  useEffect(() => {
    const unit = document.querySelector<HTMLElement>('.pj-hero__media--model');
    if (!unit) return;
    const navH = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 64;
    let top = navH() + 64;
    let lastY = window.scrollY;
    let frame = 0;
    const apply = () => {
      frame = 0;
      if (window.innerWidth <= 900) {
        unit.style.removeProperty('--hh-unit-top');
        lastY = window.scrollY;
        return;
      }
      const maxTop = navH() + 64;
      const minTop = Math.min(maxTop, window.innerHeight - unit.offsetHeight - 16);
      const y = window.scrollY;
      top = Math.max(minTop, Math.min(maxTop, top - (y - lastY)));
      lastY = y;
      unit.style.setProperty('--hh-unit-top', `${Math.round(top)}px`);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(apply);
    };
    apply();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    const ro = new ResizeObserver(onScroll);
    ro.observe(unit);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      ro.disconnect();
      cancelAnimationFrame(frame);
      unit.style.removeProperty('--hh-unit-top');
    };
  }, []);
  return null;
}

/** Lowest inked pixel of an element's text (y, viewport px): the line's
    baseline (line-box top + the font ascent) plus the glyphs' real descent. */
function inkBottom(el: HTMLElement): number | null {
  const ctx = document.createElement('canvas').getContext('2d');
  if (!ctx) return null;
  let bottom: number | null = null;
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const text = n.textContent?.trim();
    if (!text || !n.parentElement) continue;
    // skip screen-reader-only text (the keyboard hint): 1px clipped boxes
    const box = n.parentElement.getBoundingClientRect();
    if (box.width <= 1 || box.height <= 1) continue;
    const cs = getComputedStyle(n.parentElement);
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const m = ctx.measureText(text);
    const range = document.createRange();
    range.selectNodeContents(n);
    for (const r of range.getClientRects()) {
      // the line box is centred on the font's content area
      const content = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent;
      const baseline = r.top + (r.height - content) / 2 + m.fontBoundingBoxAscent;
      const y = baseline + m.actualBoundingBoxDescent;
      bottom = bottom === null ? y : Math.max(bottom, y);
    }
  }
  return bottom;
}

/**
 * The heart card is capped to the hero group's height (pills to What we did),
 * never under 480px, so the heart stays framed and no dead space opens beside
 * the text. Desktop only.
 */
function HeroPack() {
  useEffect(() => {
    const hero = document.querySelector<HTMLElement>('.pj-hero--model');
    const head = document.querySelector<HTMLElement>('.pj-hero__head');
    const about = document.querySelector<HTMLElement>('.pj-hero__about');
    if (!hero || !head || !about) return;
    const media = document.querySelector<HTMLElement>('.pj-hero__media--model');
    const crumbs = document.querySelector<HTMLElement>('.pj-crumbs');
    const fit = () => {
      if (window.innerWidth <= 900) {
        ['--hh-card-h', '--hh-card-top', '--hh-entry-h', '--hh-crumb-lift'].forEach((v) => hero.style.removeProperty(v));
        return;
      }
      const top = head.getBoundingClientRect().top;
      const bottom = Math.max(...[...about.children].map((c) => c.getBoundingClientRect().bottom));
      hero.style.setProperty('--hh-card-h', `${Math.round(Math.max(480, bottom - top))}px`);
      // For the one-screen cap (CSS): where the card starts on the page (the
      // breadcrumb's bottom) and how tall the comment card under it is, plus the 16px gap.
      if (crumbs) {
        // The breadcrumb text's visible bottom: its ink (baseline + the deepest
        // descender, from the font's real metrics), not the line box or the
        // 44px tap box around the links.
        const textBottom = inkBottom(crumbs) ?? crumbs.getBoundingClientRect().bottom;
        const lift = Math.max(0, crumbs.getBoundingClientRect().bottom - textBottom);
        hero.style.setProperty('--hh-crumb-lift', `${Math.round(lift)}px`);
        hero.style.setProperty('--hh-card-top', `${Math.round(textBottom + window.scrollY)}px`);
      }
      const entry = media?.querySelector<HTMLElement>(':scope > .hh-side-cm');
      // no card (the page has comments): no entry and no gap
      hero.style.setProperty('--hh-entry-h', `${entry?.offsetHeight ? entry.offsetHeight + 16 : 0}px`);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(about);
    // the entry mounts later and changes height with the comment count
    const mo = new MutationObserver(fit);
    if (media) mo.observe(media, { childList: true, subtree: true });
    window.addEventListener('resize', fit);
    return () => {
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener('resize', fit);
      ['--hh-card-h', '--hh-card-top', '--hh-entry-h', '--hh-crumb-lift'].forEach((v) => hero.style.removeProperty(v));
    };
  }, []);
  return null;
}

/* =========================================================
   Content: "How it was built" (the numbers live here, once each)
========================================================= */

type Section = CaseStudyTab['content']['sections'][number];
const tab = (id: string, label: string, sections: Section[]): CaseStudyTab => ({ id, label, content: { sections } });

/** The shell needs a case study to draw the "How it was built" section; its
    own 3-tab body is hidden and the 5 workflow tabs below render in its place. */
const SHELL_CASE = tab('workflow', 'Workflow', [{ title: 'Workflow', bullets: ['See the tabs.'] }]);


/** A source name in the steps: semibold, orange on hover, opens its site in a new tab. */
function Mat({ href, children }: { href?: string; children: string }) {
  if (!href) return <>{children}</>;
  return (
    <a className="hh-mat" href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

type Step = { id: string; label: string; title: string; lines: React.ReactNode[] };

/**
 * "How it was built" as 5 workflow tabs (Reagan, Dec 2026): icon + name in 5
 * equal columns (icon only for the inactive tabs when the names don't fit).
 * Once the whole section is in view (tab row to the step's last line) the
 * tabs play on their own, looping: round 1 15/8/8/8/15s, then 8/8/8/8/15s,
 * a magenta line on an orange track under the row shows the time. A tab the
 * user picks (click or key) stays 15s, then the rotation carries on; reduced
 * motion: no auto-play.
 */
/** A tab name's narrowest width (its longest word), also while it is hidden (icon-only). */
function measureLabel(tab: HTMLElement) {
  const label = tab.querySelector<HTMLElement>('.hh-tab__label');
  if (!label) return 0;
  const ctx = (measureLabel.c ??= document.createElement('canvas').getContext('2d'));
  if (!ctx) return label.scrollWidth;
  const cs = getComputedStyle(tab);
  ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  const ls = parseFloat(cs.letterSpacing) || 0;
  const words = (label.textContent ?? '').split(/\s+/);
  return Math.ceil(Math.max(...words.map((w) => ctx.measureText(w).width + ls * w.length)));
}
measureLabel.c = null as CanvasRenderingContext2D | null;

const STEP_ICONS: LucideIcon[] = [ImageIcon, Brush, Palette, HeartPulse, Package];

function WorkflowTabs({ project }: { project: ProjectItem }) {
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const [started, setStarted] = useState(false);
  const [round, setRound] = useState(0);
  const [compact, setCompact] = useState(false);
  // a user pick (n counts picks, so re-picking the same tab restarts it)
  const [hold, setHold] = useState<number | null>(null);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const listRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLSpanElement | null>(null);
  const prevRef = useRef({ running: false, round: 0 });
  const panelRef = useRef<HTMLDivElement | null>(null);

  // the material links come from the Textures credit (BlenderKit's own site too)
  const texLinks = project.model?.credits?.find((c) => c.label === 'Textures')?.links ?? [];
  const href = (name: string) => texLinks.find((l) => l.label.includes(name))?.href;
  const steps: Step[] = [
    { id: 'reference', label: 'Reference', title: 'Start with the real thing', lines: ['Gathered reference images from Pinterest and Google Images.', 'Studied 3D heart models on Sketchfab and others to see it from every side.', 'Locked in the shape and proportions before any detail.'] },
    { id: 'sculpt', label: 'Modelling', title: 'Sculpt it, then clean it', lines: ['Modelled the rough shape of the heart first.', 'Sculpted it to match the reference images.', "Retopologised the sculpt so it's clean and ready to animate."] },
    {
      id: 'materials',
      label: 'Materials',
      title: 'Borrow, tweak, bake',
      lines: [
        <>
          Started from two free <Mat href={href('BlenderKit')}>BlenderKit</Mat> materials, <Mat href={href('Relastic Skin V1')}>Relastic Skin V1</Mat> and <Mat href={href('Bloody Organ')}>Bloody Organ</Mat>.
        </>,
        'Adjusted the colours and paint so they read as one heart.',
        'Baked them into clean 2K textures.',
      ],
    },
    { id: 'animation', label: 'Animation', title: 'Make it beat', lines: ['Used the clean topology to animate a natural heartbeat.', 'Set up shape keys for rest, squeeze and release.', 'Made it one smooth, seamless loop.'] },
    { id: 'export', label: 'Export', title: 'Ship it light', lines: ['Exported as glTF with the heartbeat animation kept.', 'Packed the model, textures and animation into one file.', 'Loads straight into the browser, ready to explore.'] },
  ];
  const last = steps.length - 1;

  // a slot at the end of the shell's case-study section
  useEffect(() => {
    const cs = document.querySelector<HTMLElement>('.pj > .pj-case');
    if (!cs) return;
    const el = document.createElement('div');
    el.className = 'hh-wf';
    cs.append(el);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- a DOM slot in the shared page
    setSlot(el);
    return () => el.remove();
  }, []);

  // start once the whole section (tab row to the active step's last line) is in view,
  // clear of the fixed nav (never with reduced motion)
  useEffect(() => {
    if (!slot) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time setting from the media query
      setAuto(false);
      return;
    }
    let raf = 0;
    const check = () => {
      raf = 0;
      const list = listRef.current, step = panelRef.current?.querySelector('.hh-step.is-active');
      if (!list || !step) return;
      const navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 0;
      const top = list.getBoundingClientRect().top, bottom = step.getBoundingClientRect().bottom;
      if (top >= navH && bottom <= window.innerHeight) {
        setStarted(true);
        off();
      }
    };
    const onMove = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    const off = () => {
      window.removeEventListener('scroll', onMove);
      window.removeEventListener('resize', onMove);
      if (raf) cancelAnimationFrame(raf);
    };
    window.addEventListener('scroll', onMove, { passive: true });
    window.addEventListener('resize', onMove);
    onMove();
    return off;
  }, [slot]);

  // play: each tab for its time (a picked tab 15s), then the next; after Export
  // back to Reference (round + 1)
  useEffect(() => {
    if (!auto || !started) return;
    const ms = hold !== null ? HOLD_MS : (round === 0 ? FIRST_MS : LATER_MS)[active];
    const t = window.setTimeout(() => {
      setHold(null);
      if (active >= last) {
        setRound((r) => r + 1);
        setActive(0);
      } else setActive(active + 1);
    }, ms);
    return () => window.clearTimeout(t);
  }, [auto, started, active, round, last, hold]);

  // the magenta line: on each new tab it zips (0.5s, ease-out) to 30% of that tab's
  // fifth of the row, then while playing fills the other 70% linearly over the rest of the
  // tab's time; a new round starts again from the left. Picked by the user
  // (also the same tab again): it slides there to the 30% mark and fills over
  // 15s. Reduced motion: no motion, at 30%.
  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    // segments are equal fifths of the row (also on phones, where the active
    // tab's column is wider), so the line only ever moves forward while playing
    const at = (f: number) => `${((active + f) / FIRST_MS.length) * 100}%`;
    const set = (w: string, ms = 0, ease = 'linear') => {
      bar.style.transition = ms ? `width ${ms}ms ${ease}` : 'none';
      bar.style.width = w;
    };
    const running = auto && started;
    const prev = prevRef.current;
    prevRef.current = { running, round };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return set(at(0.3));
    if (auto && !started) return set('0%');
    if (running && hold === null && (!prev.running || prev.round !== round)) {
      set('0%');
      void bar.offsetWidth; // restart from the left
    }
    set(at(0.3), ZIP_MS, 'cubic-bezier(0.2, 0.8, 0.2, 1)');
    if (!running) return;
    const ms = hold !== null ? HOLD_MS : (round === 0 ? FIRST_MS : LATER_MS)[active];
    const t = window.setTimeout(() => set(at(1), ms - ZIP_MS), ZIP_MS);
    return () => window.clearTimeout(t);
  }, [active, round, auto, started, hold]);

  // icon-only inactive tabs when any name won't fit its fifth of the row, even on two lines
  useEffect(() => {
    const list = listRef.current;
    if (!slot || !list) return;
    const fit = () => {
      const col = list.clientWidth / steps.length;
      const pad = parseFloat(getComputedStyle(list.children[0] as HTMLElement).paddingLeft) || 0;
      const need = Math.max(
        ...[...list.querySelectorAll<HTMLElement>('.hh-tab')].map((tab) => {
          const icon = tab.querySelector('svg')?.getBoundingClientRect().width ?? 0;
          const gap = parseFloat(getComputedStyle(tab).columnGap) || 0;
          return 2 * pad + icon + gap + measureLabel(tab);
        }),
      );
      setCompact(need > col);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(list);
    return () => ro.disconnect();
  }, [slot, steps.length]);

  if (!slot) return null;
  // a pick (click or key): show that tab for 15s, then the rotation carries on
  const pick = (i: number) => {
    setActive(i);
    setHold((h) => (h ?? 0) + 1);
    setStarted(true);
  };
  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    let n = active;
    if (e.key === 'ArrowRight') n = (active + 1) % steps.length;
    else if (e.key === 'ArrowLeft') n = (active - 1 + steps.length) % steps.length;
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = last;
    else return;
    e.preventDefault();
    pick(n);
    refs.current[n]?.focus();
  };
  return createPortal(
    <>
      <div
        ref={listRef}
        className={`pj-tabs hh-tabs${compact ? ' is-compact' : ''}`}
        style={compact ? { gridTemplateColumns: steps.map((_, i) => (i === active ? 'auto' : 'minmax(0, 1fr)')).join(' ') } : undefined}
        role="tablist" aria-label="How it was built, step by step" onKeyDown={onKey}>
        {steps.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`hh-wf-t${i}`}
            aria-selected={i === active}
            aria-controls="hh-wf-p"
            tabIndex={i === active ? 0 : -1}
            className="pj-tab hh-tab"
            aria-label={t.label}
            title={compact && i !== active ? t.label : undefined}
            onClick={() => pick(i)}
          >
            {(() => {
              const Icon = STEP_ICONS[i];
              return <Icon className="hh-tab__icon" aria-hidden="true" focusable="false" />;
            })()}
            <span className="hh-tab__label">{t.label}</span>
          </button>
        ))}
        <span className="hh-bar" aria-hidden="true" />
        <span ref={barRef} className="hh-bar__fill" aria-hidden="true" />
      </div>
      <div ref={panelRef} className="pj-tabpanel hh-tabpanel" role="tabpanel" id="hh-wf-p" aria-labelledby={`hh-wf-t${active}`} tabIndex={0}>
        {/* every step sits in the same grid cell, so the box keeps the tallest one's height;
            only the active one is visible (the others are hidden from readers and tab order) */}
        {steps.map((st, i) => (
          <div key={st.id} className={`pj-case__sec hh-step${i === active ? ' is-active' : ''}`} aria-hidden={i !== active} inert={i !== active}>
            <h3 className="pj-case__title">{st.title}</h3>
            <ul className="pj-list">
              {st.lines.map((l, k) => (
                <li key={k}>{l}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </>,
    slot,
  );
}

/**
 * "Credits & sources" as a small collapsed dropdown after How it was built
 * (a toggle row, not a section title, so it has no heading number). It holds
 * one short line and the source links, from the project's Textures credit.
 */
function CreditsFoot({ project }: { project: ProjectItem }) {
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const cs = document.querySelector<HTMLElement>('.pj > .pj-case');
    if (!cs) return;
    const el = document.createElement('div');
    el.className = 'hh-cf';
    cs.after(el);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- a DOM slot in the shared page
    setSlot(el);
    return () => el.remove();
  }, []);
  const tex = project.model?.credits?.find((c) => c.label === 'Textures');
  if (!slot || !tex) return null;
  return createPortal(
    <>
      <button type="button" className="hh-cf__toggle" aria-expanded={open} aria-controls="hh-cf-panel" onClick={() => setOpen((o) => !o)}>
        {/* a filled caret, left of the label: points right closed, down open */}
        <svg className="hh-cf__caret" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
          <path d="M2.5 1.2 8.3 5 2.5 8.8Z" fill="currentColor" />
        </svg>
        Credits &amp; sources
      </button>
      <div id="hh-cf-panel" className={`hh-cf__panel${open ? ' is-open' : ''}`} inert={!open}>
        <div className="hh-cf__inner">
          {/* the Textures credit: one short link per line, each opening in a new tab */}
          {tex.links?.length ? (
            <ul className="hh-cf__links">
              {tex.links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} target="_blank" rel="noopener noreferrer">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </>,
    slot,
  );
}

/* =========================================================
   The page
========================================================= */

/** The Human Heart page (the route picks it by slug). */
export function HeartProjectView({
  project,
  prev,
  next,
  related,
}: {
  project: ProjectItem;
  prev: ProjectItem;
  next: ProjectItem;
  related: ProjectItem[];
}) {
  // the shell's caseStudy type wants all three; only the first is drawn, then hidden
  const preview: ProjectItem = { ...project, caseStudy: { overview: SHELL_CASE, design: undefined as unknown as CaseStudyTab, implementation: undefined as unknown as CaseStudyTab } };
  return (
    <div className="hh-page hh-cm">
      <style>{PAGE_CSS + COMMENTS_CSS}</style>
      <HeroPack />
      <ProjectShell project={preview} prev={prev} next={next} related={related}>
        <CreditsFoot project={project} />
        <WorkflowTabs project={project} />
        <SideComments />
        <StickyUnit />
      </ProjectShell>
    </div>
  );
}

/** @format */

'use client';

/**
 * The comments on every project page (v3, Dec 2026): the heart page's design
 * everywhere.
 *
 * - With comments: the full-width CommentsShowcase band (1–2 still, 3–4
 *   marquee, 5+ step, paper sway, the homepage review cards).
 * - With none: the same band holding one card, "Got thoughts on this build?"
 *   with "Leave a comment" (the heart page's card under its 3D model).
 * - While loading: the band with two card-shaped placeholders, so the page
 *   doesn't jump; on error, one line and "Try again".
 *
 * Every "Leave a comment" / "Edit your comment" opens the shared comment
 * pop-up (CommentModal: one post per guest, edit, delete), with the paper-cut
 * character standing beside it as on the homepage and the heart page.
 *
 * No form is rendered on the server any more: the pop-up mounts only in the
 * browser. That also ends the hydration warning the old inline form gave
 * (its inputs are where password managers and extensions add attributes
 * before React hydrates).
 *
 * The outer wrapper keeps the `cm-section` class and `display: contents`, so
 * a page that draws its own comments (the heart page) can still find and hide
 * it with `.pj > .cm-section`. Render inside a CommentsProvider.
 */

import { useId, useState } from 'react';
import { createPortal } from 'react-dom';
import { MessageCirclePlus, RefreshCw } from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import { BlockHead } from '@/src/features/featured-work/components/project/BlockHead';
import { HomeCharacter } from '@/src/components/home/HomeCharacter';
import { CommentsShowcase, useShowcaseRows } from './CommentsShowcase';
import { CommentModal, useComments } from './index';
import './comments-showcase.css';

/** The band while there is nothing to show yet: loading, error or no comments. */
function EmptyBand({ onLeave }: { onLeave: () => void }) {
  const ctx = useComments()!;
  const titleId = useId();
  return (
    <section id="comments" className="pj-block cmx cmx--empty" aria-labelledby={titleId} aria-busy={ctx.status === 'loading' || undefined}>
      <BlockHead kicker="What people think" title="Comments" id={titleId} />
      {ctx.status === 'loading' && (
        <div className="cmx-skel" aria-hidden="true">
          <span className="cmx-skel__card" />
          <span className="cmx-skel__card" />
        </div>
      )}
      {ctx.status === 'error' && (
        <div className="cmx-convo cmx-convo--error" role="alert">
          <p className="cmx-convo__sub">Comments didn&apos;t load. Check your connection, then try again.</p>
          <Button variant="secondary" icon={<RefreshCw />} onClick={ctx.reload}>
            Try again
          </Button>
        </div>
      )}
      {ctx.status === 'ready' && (
        <div className="cmx-convo">
          <div className="cmx-convo__msg">
            <p className="cmx-convo__big">Got thoughts on this project?</p>
            <p className="cmx-convo__sub">No comments yet. I&apos;d love to hear yours.</p>
          </div>
          <button
            type="button"
            className="btn btn--link btn--md btn--comment cmx-convo__link"
            onClick={onLeave}
            aria-haspopup="dialog"
          >
            <span className="btn__icon" aria-hidden="true">
              <MessageCirclePlus />
            </span>
            <span className="btn__label">Leave a comment</span>
          </button>
        </div>
      )}
    </section>
  );
}

/** The comments section on a project page (ProjectShell mounts it). */
export function ProjectComments() {
  const ctx = useComments();
  const rows = useShowcaseRows();
  const [open, setOpen] = useState(false);
  // the character mounts from the first open on, so he can fade out when it closes
  const [opened, setOpened] = useState(false);
  if (!ctx) return null;
  const leave = () => {
    setOpen(true);
    setOpened(true);
  };
  return (
    <div className="cm-section cmx-mount">
      {rows.length > 0 ? <CommentsShowcase id="comments" onLeave={leave} /> : <EmptyBand onLeave={leave} />}
      {/* to <body>: an ancestor may be transformed, which would offset his fixed layer */}
      {opened && createPortal(<HomeCharacter />, document.body)}
      <CommentModal open={open} onClose={() => setOpen(false)} />
    </div>
  );
}

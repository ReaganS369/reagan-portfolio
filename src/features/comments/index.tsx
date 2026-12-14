/** @format */

'use client';

/**
 * Project comments on the guest pass: a section on every project page plus
 * element threads (gallery images, the 3D model, videos) in a side drawer.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { SlotImage as Image } from '@/src/components/media/SlotImage';
import { Globe, Info, Lock, MessageCircle, MessageCirclePlus, MoreHorizontal, RefreshCw, Reply, Star, X } from 'lucide-react';
import { ensureGuestPass, type GuestPass } from '@/src/lib/guestPass';
import { useGuestPass } from '@/src/lib/useGuestPass';
import { useFocusTrap } from '@/src/hooks/useFocusTrap';
import { getV2Asset } from '@/src/config/v2Assets';
import { ReviewAvatar } from '@/src/features/testimonials/components/ReviewAvatar';
import { AvatarBuilder } from '@/src/features/testimonials/components/AvatarBuilder';
import ReviewModal, { type ReviewFormValues } from '@/src/features/testimonials/components/ReviewModal';
import { randomCustomAvatar, serializeCustomAvatar } from '@/src/features/testimonials/data/reviewAvatars';
import {
  REACTIONS,
  commentErrorText,
  createComment,
  deleteComment,
  editComment,
  editCommentFull,
  fetchMyPrivateComments,
  fetchPublicComments,
  getLocalComments,
  getMyReactions,
  restoreComment,
  saveGuestProfile,
  subscribeComments,
  syncLocalComments,
  toggleReaction,
  type CommentRow,
  type Reaction,
} from './api';
import { IdentityChip } from './Identity';
import { BlockHead } from '@/src/features/featured-work/components/project/BlockHead';
import './comments.css';

const MAX = 2000;

/* =========================================================
   Helpers
========================================================= */

const RTF = typeof Intl !== 'undefined' ? new Intl.RelativeTimeFormat('en', { numeric: 'auto' }) : null;

export function relativeTime(iso: string): string {
  const diff = (new Date(iso).getTime() - Date.now()) / 1000;
  const abs = Math.abs(diff);
  if (!RTF) return new Date(iso).toLocaleDateString();
  if (abs < 45) return 'just now';
  if (abs < 3600) return RTF.format(Math.round(diff / 60), 'minute');
  if (abs < 86400) return RTF.format(Math.round(diff / 3600), 'hour');
  if (abs < 86400 * 30) return RTF.format(Math.round(diff / 86400), 'day');
  return new Date(iso).toLocaleDateString('en', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function anchorLabel(anchor: string): string {
  const [kind, n] = anchor.split('-');
  if (kind === 'model') return 'the 3D model';
  if (kind === 'video') return 'the video';
  if (kind === 'gallery') return `image ${n}`;
  if (kind === 'mockup') return `mockup ${n}`;
  if (kind === 'board') return `board ${n}`;
  return anchor;
}

const reactionTotal = (r: CommentRow) => Object.values(r.reactions ?? {}).reduce((a, b) => a + (b ?? 0), 0);

/* =========================================================
   Context
========================================================= */

type Status = 'loading' | 'ready' | 'error';

interface Toast {
  id: number;
  text: string;
  action?: { label: string; run: () => void };
}

interface Ctx {
  targetId: string;
  targetTitle: string;
  pass: GuestPass | null;
  rows: CommentRow[];
  live: boolean;
  status: Status;
  reload: () => void;
  countFor: (anchor: string) => number;
  openDrawer: (anchor: string, label: string) => void;
  /** Opens the shared comment pop-up for one element (closes its drawer first). */
  openComposer: (anchor: string) => void;
  highlight: string | null;
  post: (
    input: { body: string; anchor: string | null; parentId: string | null; visibility: 'public' | 'private'; honeypot: string; rating?: number | null },
    profile?: { displayName: string; avatar: string; relationship?: string },
  ) => Promise<void>;
  edit: (row: CommentRow, body: string) => Promise<void>;
  /** The pop-up's edit: text, rating and Public / Private, plus the shared profile. */
  update: (
    row: CommentRow,
    input: { body: string; rating: number | null; visibility: 'public' | 'private' },
    profile?: { displayName: string; avatar: string; relationship: string },
  ) => Promise<void>;
  remove: (row: CommentRow) => void;
  /** This guest's own top-level comment on the page (one per person), if any. */
  myComment: CommentRow | null;
  react: (row: CommentRow, emoji: Reaction) => void;
  mine: Record<string, Reaction[]>;
}

const CommentsCtx = createContext<Ctx | null>(null);

export function CommentsProvider({
  children,
  targetId,
  targetTitle,
  targetType = 'project',
}: {
  children: ReactNode;
  targetId: string;
  targetTitle: string;
  targetType?: 'project' | 'site';
}) {
  const pass = useGuestPass();
  const [server, setServer] = useState<CommentRow[]>([]);
  const [privateRows, setPrivateRows] = useState<CommentRow[]>([]);
  const [localRows, setLocalRows] = useState<CommentRow[]>([]);
  const [optimistic, setOptimistic] = useState<CommentRow[]>([]);
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [edits, setEdits] = useState<
    Record<string, { body: string; edited_at: string; rating?: number | null; visibility?: 'public' | 'private' }>
  >({});
  const [live, setLive] = useState(false);
  const [status, setStatus] = useState<Status>('loading');
  const [nonce, setNonce] = useState(0);
  const [drawer, setDrawer] = useState<{ anchor: string; label: string } | null>(null);
  const [composer, setComposer] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [mine, setMine] = useState<Record<string, Reaction[]>>({});
  const [highlight, setHighlight] = useState<string | null>(null);
  const deepLinked = useRef(false);

  const reload = useCallback(() => setNonce((n) => n + 1), []);

  // Load (and reload on realtime pings / identity changes)
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const { rows, live: isLive } = await fetchPublicComments(targetId);
        if (!alive) return;
        setLive(isLive);
        setServer(rows);
        if (pass && isLive) {
          const synced = await syncLocalComments(pass).catch(() => 0);
          const mineRows = await fetchMyPrivateComments(pass, targetId);
          if (!alive) return;
          setPrivateRows(mineRows);
          if (synced > 0) {
            const again = await fetchPublicComments(targetId);
            if (alive) setServer(again.rows);
          }
        } else {
          setPrivateRows([]);
        }
        if (!alive) return;
        setLocalRows(getLocalComments(targetId, pass));
        setMine(getMyReactions());
        setOptimistic([]);
        setEdits({});
        setStatus('ready');
      } catch {
        if (alive) setStatus('error');
      }
    })();
    return () => {
      alive = false;
    };
  }, [targetId, pass, nonce]);

  useEffect(() => subscribeComments(targetId, reload), [targetId, reload]);

  const rows = useMemo(() => {
    const byId = new Map<string, CommentRow>();
    for (const r of [...server, ...privateRows, ...localRows, ...optimistic]) {
      // the author's own rows follow the current pass name/avatar immediately
      const own = pass && r.guest_id === pass.guestId;
      const e = edits[r.id];
      byId.set(r.id, {
        ...r,
        ...(own ? { display_name: pass.displayName, avatar: pass.avatar } : null),
        ...(e ? { body: e.body, edited_at: e.edited_at } : null),
        ...(e && e.rating !== undefined ? { rating: e.rating } : null),
        ...(e?.visibility ? { visibility: e.visibility } : null),
      });
    }
    return [...byId.values()].filter((r) => !hidden.has(r.id));
  }, [server, privateRows, localRows, optimistic, hidden, edits, pass]);

  const countFor = useCallback((anchor: string) => rows.filter((r) => r.anchor === anchor).length, [rows]);

  // One top-level comment per guest per page (anchored ones and replies aside).
  const myComment = useMemo(
    () =>
      (pass &&
        rows.find((r) => r.guest_id === pass.guestId && !r.parent_id && !r.anchor && !r.id.startsWith('pending-'))) ||
      null,
    [rows, pass],
  );

  const toast = useCallback((t: Omit<Toast, 'id'>, ms = 6000) => {
    const id = Date.now() + Math.random();
    setToasts((list) => [...list, { ...t, id }]);
    window.setTimeout(() => setToasts((list) => list.filter((x) => x.id !== id)), ms);
  }, []);

  // Deep link: ?comment=<id> scrolls to it and highlights it; an anchored one opens its drawer.
  useEffect(() => {
    if (status !== 'ready' || deepLinked.current) return;
    const id = new URLSearchParams(window.location.search).get('comment');
    if (!id) return;
    const row = rows.find((r) => r.id === id);
    if (!row) return;
    deepLinked.current = true;
    window.setTimeout(() => {
      if (row.anchor) setDrawer({ anchor: row.anchor!, label: anchorLabel(row.anchor!) });
    }, 0);
    window.setTimeout(() => {
      setHighlight(id);
      document.getElementById(`comment-${id}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }, 350);
    window.setTimeout(() => setHighlight(null), 4000);
  }, [status, rows]);

  /** "Show it": scrolls the comment into view and rings it for a moment. */
  const showComment = (id: string) => {
    window.setTimeout(() => {
      document.getElementById(`comment-${id}`)?.scrollIntoView({ block: 'center', inline: 'center', behavior: 'smooth' });
      setHighlight(id);
      window.setTimeout(() => setHighlight((h) => (h === id ? null : h)), 2500);
    }, 50);
  };

  const post: Ctx['post'] = async (input, profile) => {
    // one profile per guest: what the form holds becomes the guest's name,
    // character and "how you know me" everywhere
    const me = pass
      ? profile
        ? await saveGuestProfile(pass, { displayName: profile.displayName, avatar: profile.avatar, relationship: profile.relationship ?? '' })
        : pass
      : ensureGuestPass({ displayName: profile?.displayName ?? 'Guest', avatar: profile?.avatar ?? '', relationship: profile?.relationship ?? '' });
    const tempId = `pending-${Date.now()}`;
    const temp: CommentRow = {
      id: tempId,
      target_type: targetType,
      target_id: targetId,
      anchor: input.anchor,
      parent_id: input.parentId,
      body: input.body.trim(),
      is_owner: false,
      created_at: new Date().toISOString(),
      edited_at: null,
      guest_id: me.guestId,
      display_name: me.displayName,
      avatar: me.avatar,
      relationship: me.relationship,
      reactions: {},
      visibility: input.visibility,
    };
    setOptimistic((o) => [temp, ...o]);
    try {
      const created = await createComment(me, {
        targetType,
        targetId,
        body: input.body,
        anchor: input.anchor,
        parentId: input.parentId,
        visibility: input.visibility,
        rating: input.rating ?? null,
        honeypot: input.honeypot,
      });
      setOptimistic((o) => [created, ...o.filter((x) => x.id !== tempId)]);
      if (created.local) setLocalRows(getLocalComments(targetId, me));
      // a first post mints the pass (and a profile change updates it), which
      // re-reads the list mid-write; read it again now the server has it
      else if (me !== pass) reload();
      // Specific done state (what, where, who sees it) and a next step.
      toast(
        {
          text: created.local
            ? 'Saved on this device. It posts as soon as comments are back on.'
            : input.parentId
              ? 'Reply posted.'
              : input.visibility === 'private'
                ? `Private comment sent on "${targetTitle}". Only you and Reagan can see it.`
                : `Comment posted on "${targetTitle}". Everyone can see it now.`,
          action: input.parentId ? undefined : { label: 'Show it', run: () => showComment(created.id) },
        },
        5000,
      );
    } catch (err) {
      setOptimistic((o) => o.filter((x) => x.id !== tempId)); // roll back
      throw new Error(commentErrorText(err));
    }
  };

  const edit: Ctx['edit'] = async (row, body) => {
    if (!pass) return;
    const prev = edits[row.id];
    const at = new Date().toISOString();
    setEdits((e) => ({ ...e, [row.id]: { body: body.trim(), edited_at: at } }));
    try {
      const serverAt = await editComment(pass, row, body);
      setEdits((e) => ({ ...e, [row.id]: { body: body.trim(), edited_at: serverAt } }));
    } catch (err) {
      setEdits((e) => {
        const next = { ...e };
        if (prev) next[row.id] = prev;
        else delete next[row.id];
        return next;
      });
      throw new Error(commentErrorText(err));
    }
  };

  const update: Ctx['update'] = async (row, input, profile) => {
    if (!pass) return;
    const me = profile ? await saveGuestProfile(pass, profile) : pass;
    const prev = edits[row.id];
    const at = new Date().toISOString();
    const body = input.body.trim();
    setEdits((e) => ({ ...e, [row.id]: { body, edited_at: at, rating: row.parent_id ? null : input.rating, visibility: input.visibility } }));
    try {
      const res = await editCommentFull(me, row, input);
      setEdits((e) => ({
        ...e,
        [row.id]: { body, edited_at: res.edited_at, rating: res.rating, visibility: res.visibility },
      }));
      if (!res.full && (input.visibility !== row.visibility || (input.rating ?? null) !== (row.rating ?? null))) {
        toast({ text: 'Saved your text. Rating and Public / Private changes switch on soon.' }, 5000);
      } else {
        toast(
          {
            text: `Comment updated on "${targetTitle}"${res.visibility === 'private' ? ' (private: only you and Reagan see it)' : ''}.`,
            action: { label: 'Show it', run: () => showComment(row.id) },
          },
          5000,
        );
      }
      // Public <-> Private moves it between the public list and your own; a
      // profile change re-read the list mid-write: read it again either way
      if (res.visibility !== row.visibility || me !== pass) reload();
    } catch (err) {
      setEdits((e) => {
        const next = { ...e };
        if (prev) next[row.id] = prev;
        else delete next[row.id];
        return next;
      });
      throw new Error(commentErrorText(err));
    }
  };

  const remove: Ctx['remove'] = (row) => {
    if (!pass) return;
    setHidden((h) => new Set(h).add(row.id));
    deleteComment(pass, row).then(
      () =>
        toast({
          text: row.parent_id ? 'Reply deleted.' : `Comment deleted from "${targetTitle}".`,
          action: {
            label: 'Undo',
            run: () => {
              restoreComment(pass, row)
                .then(() => {
                  setHidden((h) => {
                    const n = new Set(h);
                    n.delete(row.id);
                    return n;
                  });
                  if (row.local) setLocalRows(getLocalComments(targetId, pass));
                })
                .catch(() => toast({ text: "Couldn't bring it back." }, 4000));
            },
          },
        }),
      () => {
        setHidden((h) => {
          const n = new Set(h);
          n.delete(row.id);
          return n;
        });
        toast({ text: "Couldn't delete that — try again." }, 4000);
      },
    );
  };

  const react: Ctx['react'] = (row, emoji) => {
    const me = pass ?? ensureGuestPass({ displayName: 'Guest', avatar: serializeCustomAvatar(randomCustomAvatar()), relationship: '' });
    const had = (mine[row.id] ?? []).includes(emoji);
    const bump = (d: number) =>
      setServer((list) =>
        list.map((r) => (r.id === row.id ? { ...r, reactions: { ...r.reactions, [emoji]: Math.max(0, (r.reactions[emoji] ?? 0) + d) } } : r)),
      );
    bump(had ? -1 : 1);
    setMine((m) => ({ ...m, [row.id]: had ? (m[row.id] ?? []).filter((x) => x !== emoji) : [...(m[row.id] ?? []), emoji] }));
    toggleReaction(me, row, emoji).catch(() => {
      bump(had ? 1 : -1);
      setMine(getMyReactions());
    });
  };

  const value: Ctx = {
    targetId,
    targetTitle,
    pass,
    rows,
    live,
    status,
    reload,
    countFor,
    openDrawer: (anchor, label) => setDrawer({ anchor, label }),
    openComposer: (anchor) => {
      setDrawer(null);
      setComposer(anchor);
    },
    highlight,
    post,
    edit,
    update,
    remove,
    myComment,
    react,
    mine,
  };

  return (
    <CommentsCtx.Provider value={value}>
      {children}
      {drawer && <CommentsDrawer anchor={drawer.anchor} label={drawer.label} onClose={() => setDrawer(null)} />}
      {/* a comment on one element (an image, a video): the same pop-up as the page's */}
      <CommentModal open={composer !== null} anchor={composer} onClose={() => setComposer(null)} />
      <div className="cm-toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="cm-toast" role="status">
            <span>{t.text}</span>
            {t.action && (
              <button
                type="button"
                className="btn btn--secondary btn--md cm-toast__action"
                onClick={() => {
                  t.action?.run();
                  setToasts((list) => list.filter((x) => x.id !== t.id));
                }}
              >
                {t.action.label}
              </button>
            )}
          </div>
        ))}
      </div>
    </CommentsCtx.Provider>
  );
}

export function useComments() {
  return useContext(CommentsCtx);
}

export function useAnchorCount(anchor: string): number {
  const ctx = useComments();
  return ctx && anchor ? ctx.countFor(anchor) : 0;
}

/* =========================================================
   Element trigger — speech bubble with a count badge
========================================================= */

export function AnchorCommentButton({ anchor, label, className }: { anchor: string; label: string; className?: string }) {
  const ctx = useComments();
  if (!ctx) return null;
  const n = ctx.countFor(anchor);
  return (
    <button
      type="button"
      className={['cm-anchor', className].filter(Boolean).join(' ')}
      onClick={(e) => {
        e.stopPropagation();
        ctx.openDrawer(anchor, label);
      }}
      aria-label={n ? `${n} comment${n === 1 ? '' : 's'} on ${label} — open` : `Comment on ${label}`}
    >
      <MessageCircle size={18} aria-hidden="true" />
      {n > 0 && <span className="cm-anchor__count">{n}</span>}
    </button>
  );
}

/* =========================================================
   Drawer (side panel; bottom sheet on phones)
========================================================= */

function CommentsDrawer({ anchor, label, onClose }: { anchor: string; label: string; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useFocusTrap(ref, true, onClose);
  if (typeof document === 'undefined') return null;
  return createPortal(
    <div className="cm-drawer-wrap" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} className="cm-drawer" role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}>
        <header className="cm-drawer__head">
          <h2 className="cm-drawer__title" id={titleId}>
            Comments on {label}
          </h2>
          <button type="button" className="pj-icon-btn" onClick={onClose} aria-label="Close comments">
            <X size={20} />
          </button>
        </header>
        <CommentThread anchor={anchor} compact />
      </div>
    </div>,
    document.body,
  );
}

/* =========================================================
   Composer
========================================================= */

/**
 * Name + character a visitor already gave elsewhere on the site but that has
 * no guest pass yet: a review saved on this device (`user_submitted_reviews`).
 * (Anyone with a pass — every review or comment made since v2 — is shown
 * the "Commenting as …" chip instead, so they never retype anything.)
 */
function storedIdentity(): { name: string; avatar: string } {
  try {
    const list = JSON.parse(localStorage.getItem('user_submitted_reviews') ?? '[]') as { display_name?: string; avatar?: string }[];
    const last = Array.isArray(list) ? [...list].reverse().find((r) => r?.display_name?.trim()) : undefined;
    return { name: last?.display_name?.trim().slice(0, 60) ?? '', avatar: last?.avatar ?? '' };
  } catch {
    return { name: '', avatar: '' };
  }
}

function Composer({
  anchor,
  parentId = null,
  autoFocus,
  onDone,
  placeholder,
}: {
  anchor: string | null;
  parentId?: string | null;
  autoFocus?: boolean;
  onDone?: () => void;
  placeholder?: string;
}) {
  const ctx = useComments()!;
  const [body, setBody] = useState('');
  const [visibility, setVisibility] = useState<'public' | 'private'>('public');
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState('');
  // Prefill from what the visitor already told the site on this device.
  useEffect(() => {
    if (ctx.pass) return;
    const known = storedIdentity();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of device storage after hydration
    if (known.name) setName((n) => n || known.name);
    if (known.avatar) setAvatar((a) => a || known.avatar);
  }, [ctx.pass]);
  const [builder, setBuilder] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const id = useId();
  const needsName = !ctx.pass;

  const submit = async (e?: FormEvent) => {
    e?.preventDefault();
    if (busy) return;
    const text = body.trim();
    if (!text) {
      setError('Write something first.');
      return;
    }
    if (needsName && !name.trim()) {
      setError('Add a name so people know who wrote this.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await ctx.post(
        { body: text, anchor, parentId, visibility, honeypot },
        needsName ? { displayName: name.trim(), avatar: avatar || serializeCustomAvatar(randomCustomAvatar()) } : undefined,
      );
      setBody('');
      onDone?.();
    } catch (err) {
      setError((err as Error).message); // keeps the text so nothing is lost
    } finally {
      setBusy(false);
    }
  };

  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') void submit();
    if (e.key === 'Escape' && parentId) onDone?.();
  };

  return (
    <form className={`cm-composer${parentId ? ' cm-composer--reply' : ''}`} onSubmit={submit} noValidate>
      {!parentId &&
        (ctx.pass ? (
          <IdentityChip pass={ctx.pass} />
        ) : (
          <div className="cm-newid">
            <button
              type="button"
              className="cm-avatar-btn"
              onClick={() => {
                // a fresh random character the first time; the builder edits it
                if (!avatar) setAvatar(serializeCustomAvatar(randomCustomAvatar()));
                setBuilder((b) => !b);
              }}
              aria-expanded={builder}
              aria-label="Edit your character"
            >
              <ReviewAvatar avatarId={avatar} size={40} />
            </button>
            <label className="cm-field" htmlFor={`${id}-name`}>
              <span className="cm-field__label">Your name</span>
              <input
                id={`${id}-name`}
                className="cm-input"
                value={name}
                maxLength={60}
                onChange={(e) => setName(e.target.value)}
                autoComplete="nickname"
              />
            </label>
          </div>
        ))}
      {builder && needsName && <AvatarBuilder value={avatar} onChange={setAvatar} onDone={() => setBuilder(false)} />}

      <label className="sr-only" htmlFor={`${id}-body`}>
        {parentId ? 'Your reply' : 'Your comment'}
      </label>
      <div className="cm-textarea-wrap">
      <textarea
        id={`${id}-body`}
        className="cm-input cm-textarea"
        value={body}
        maxLength={MAX}
        rows={parentId ? 2 : 3}
        placeholder={placeholder ?? 'Say what you think…'}
        onChange={(e) => setBody(e.target.value)}
        onKeyDown={onKey}
        autoFocus={autoFocus}
        aria-invalid={Boolean(error)}
        aria-describedby={`${id}-count${error ? ` ${id}-err` : ''}`}
      />
        {/* Inside the box, bottom-right; accent only near the limit. */}
        <span className={`cm-count${body.length > MAX * 0.9 ? ' is-near' : ''}`} id={`${id}-count`} aria-live={body.length > MAX * 0.9 ? 'polite' : 'off'}>
          {body.length.toLocaleString('en-US')}/{MAX.toLocaleString('en-US')}
        </span>
      </div>
      {/* Honeypot: invisible to people, irresistible to bots */}
      <input
        className="cm-hp"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        name="website"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
      />

      <div className="cm-composer__bar">
        {!parentId && (
          <div className="cm-seg" role="radiogroup" aria-label="Who can see it">
            <button type="button" role="radio" aria-checked={visibility === 'public'} className="cm-seg__btn" onClick={() => setVisibility('public')}>
              <Globe size={14} aria-hidden="true" /> Public
            </button>
            <button type="button" role="radio" aria-checked={visibility === 'private'} className="cm-seg__btn" onClick={() => setVisibility('private')}>
              <Lock size={14} aria-hidden="true" /> Private
            </button>
          </div>
        )}
        {parentId && (
          <button type="button" className="btn btn--secondary btn--md" onClick={onDone}>
            <span className="btn__label">Cancel</span>
          </button>
        )}
        <button type="submit" className="btn btn--primary btn--md" disabled={busy}>
          <span className="btn__label">{busy ? 'Posting…' : parentId ? 'Reply' : 'Post'}</span>
        </button>
      </div>
      {visibility === 'private' && !parentId && (
        <p className="cm-hint">
          <Lock size={12} aria-hidden="true" /> Only you and Reagan can see a private comment.
        </p>
      )}
      {error && (
        <p className="cm-error" id={`${id}-err`} role="alert">
          {error}
        </p>
      )}
    </form>
  );
}

/* =========================================================
   One comment
========================================================= */

export function OwnMenu({
  onEdit,
  onDelete,
  label = 'Your comment: edit or delete',
}: {
  onEdit: () => void;
  onDelete: () => void;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const tip = useId();
  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    const esc = (e: globalThis.KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);
  return (
    <div className="cm-own" ref={ref}>
      <button
        type="button"
        className="cm-icon"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={label}
        aria-describedby={tip}
        onClick={() => setOpen((o) => !o)}
      >
        <MoreHorizontal size={18} />
      </button>
      <span className="cm-own__tip" id={tip} role="tooltip">
        <Info size={12} aria-hidden="true" /> You can edit or delete this from this browser. Clearing your browser data removes that.
      </span>
      {open && (
        <div className="cm-pop cm-pop--menu" role="menu">
          <button
            type="button"
            role="menuitem"
            className="cm-pop__item"
            onClick={() => {
              setOpen(false);
              onEdit();
            }}
            autoFocus
          >
            Edit
          </button>
          <button
            type="button"
            role="menuitem"
            className="cm-pop__item cm-pop__item--danger"
            onClick={() => {
              setOpen(false);
              onDelete();
            }}
          >
            Delete
          </button>
        </div>
      )}
    </div>
  );
}

function CommentItem({
  row,
  replies,
  canReply,
  inDrawer,
}: {
  row: CommentRow;
  replies?: CommentRow[];
  canReply?: boolean;
  inDrawer?: boolean;
}) {
  const ctx = useComments()!;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(row.body);
  const [err, setErr] = useState('');
  const [replying, setReplying] = useState(false);
  const own = Boolean(ctx.pass && row.guest_id === ctx.pass.guestId && !row.id.startsWith('pending-'));
  const mine = ctx.mine[row.id] ?? [];

  const save = async () => {
    if (!draft.trim()) return setErr('A comment needs some words.');
    try {
      await ctx.edit(row, draft);
      setEditing(false);
      setErr('');
    } catch (e) {
      setErr((e as Error).message);
    }
  };

  return (
    <li id={`comment-${row.id}`} className={`cm-item${ctx.highlight === row.id ? ' is-highlight' : ''}${row.id.startsWith('pending-') ? ' is-pending' : ''}`}>
      <ReviewAvatar avatarId={row.avatar ?? ''} size={36} />
      <div className="cm-item__main">
        <div className="cm-item__head">
          <strong className="cm-item__name">{row.display_name}</strong>
          {row.is_owner && <span className="cm-badge cm-badge--author">Author</span>}
          {typeof row.rating === 'number' && row.rating >= 1 && !row.parent_id && (
            <span className="cm-rating" role="img" aria-label={`Rated ${row.rating} out of 5`}>
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} size={12} strokeWidth={1.75} fill={i < row.rating! ? 'currentColor' : 'none'} aria-hidden="true" className={i < row.rating! ? 'is-on' : undefined} />
              ))}
            </span>
          )}
          <span className="cm-item__time">
            <time dateTime={row.created_at}>{relativeTime(row.created_at)}</time>
            {row.edited_at && (
              <>
                {' · '}
                <span title={new Date(row.edited_at).toLocaleString()}>edited {relativeTime(row.edited_at)}</span>
              </>
            )}
          </span>
          {row.anchor && !inDrawer && (
            <button type="button" className="cm-badge cm-badge--anchor" onClick={() => ctx.openDrawer(row.anchor!, anchorLabel(row.anchor!))}>
              on {anchorLabel(row.anchor)}
            </button>
          )}
          {own && !editing && <OwnMenu onEdit={() => { setDraft(row.body); setEditing(true); }} onDelete={() => ctx.remove(row)} />}
        </div>

        {row.visibility === 'private' && (
          <p className="cm-badge cm-badge--private">
            <Lock size={12} aria-hidden="true" /> Only you and Reagan can see this
          </p>
        )}
        {row.local && (
          <p className="cm-badge cm-badge--local">Saved on this device — it&apos;ll be published once comments go live</p>
        )}

        {editing ? (
          <div className="cm-edit">
            <label className="sr-only" htmlFor={`edit-${row.id}`}>
              Edit your comment
            </label>
            <textarea
              id={`edit-${row.id}`}
              className="cm-input cm-textarea"
              value={draft}
              maxLength={MAX}
              autoFocus
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  e.stopPropagation();
                  setEditing(false);
                }
                if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') void save();
              }}
            />
            <div className="cm-row">
              <span className="cm-hint">Esc cancels · Ctrl/⌘ + Enter saves</span>
              <button type="button" className="btn btn--secondary btn--md" onClick={() => setEditing(false)}>
                <span className="btn__label">Cancel</span>
              </button>
              <button type="button" className="btn btn--primary btn--md" onClick={save}>
                <span className="btn__label">Save</span>
              </button>
            </div>
            {err && (
              <p className="cm-error" role="alert">
                {err}
              </p>
            )}
          </div>
        ) : (
          <p className="cm-item__body">{row.body}</p>
        )}

        {!row.local && row.visibility === 'public' && !row.id.startsWith('pending-') && (
          <div className="cm-item__actions">
            <div className="cm-reacts" role="group" aria-label="Reactions">
              {REACTIONS.map((e) => {
                const n = row.reactions?.[e] ?? 0;
                const on = mine.includes(e);
                return (
                  <button
                    key={e}
                    type="button"
                    className={`cm-react${on ? ' is-on' : ''}`}
                    aria-pressed={on}
                    aria-label={`React ${e}${n ? `, ${n}` : ''}`}
                    onClick={() => ctx.react(row, e)}
                  >
                    <span aria-hidden="true">{e}</span>
                    {n > 0 && <span className="cm-react__n">{n}</span>}
                  </button>
                );
              })}
            </div>
            {canReply && (
              <button type="button" className="btn btn--link btn--md cm-link" onClick={() => setReplying((r) => !r)} aria-expanded={replying}>
                <Reply size={14} aria-hidden="true" /> <span className="btn__label">Reply</span>
              </button>
            )}
          </div>
        )}

        {replies && replies.length > 0 && (
          <ul className="cm-list cm-list--replies">
            {replies.map((r) => (
              <CommentItem key={r.id} row={r} inDrawer={inDrawer} />
            ))}
          </ul>
        )}
        {replying && (
          <Composer
            anchor={row.anchor}
            parentId={row.id}
            autoFocus
            placeholder={`Reply to ${row.display_name}…`}
            onDone={() => setReplying(false)}
          />
        )}
      </div>
    </li>
  );
}

/* =========================================================
   Thread (main section and drawer share it)
========================================================= */

function Skeleton() {
  return (
    <ul className="cm-list" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <li key={i} className="cm-item cm-item--skeleton">
          <span className="cm-skel cm-skel--avatar" />
          <span className="cm-item__main">
            <span className="cm-skel cm-skel--line" style={{ width: '30%' }} />
            <span className="cm-skel cm-skel--line" style={{ width: '90%' }} />
            <span className="cm-skel cm-skel--line" style={{ width: '70%' }} />
          </span>
        </li>
      ))}
    </ul>
  );
}

/** In place of the page's comment form once this guest has commented. */
function EditOwnComment() {
  const [open, setOpen] = useState(false);
  return (
    <div className="cm-own-edit">
      <button type="button" className="btn btn--link btn--md" onClick={() => setOpen(true)} aria-haspopup="dialog">
        <span className="btn__label">Edit your comment</span>
      </button>
      <CommentModal open={open} onClose={() => setOpen(false)} />
    </div>
  );
}

function CommentThread({ anchor, compact }: { anchor: string | null | undefined; compact?: boolean }) {
  const ctx = useComments()!;
  const [sort, setSort] = useState<'new' | 'top'>('new');
  // main section: everything; drawer: only that element's thread
  const scoped = anchor === undefined || anchor === null ? ctx.rows : ctx.rows.filter((r) => r.anchor === anchor);
  const ids = new Set(scoped.map((r) => r.id));
  const roots = scoped.filter((r) => !r.parent_id || !ids.has(r.parent_id));
  const repliesOf = (id: string) =>
    scoped.filter((r) => r.parent_id === id).sort((a, b) => a.created_at.localeCompare(b.created_at));
  const sorted = [...roots].sort((a, b) =>
    sort === 'top'
      ? reactionTotal(b) + repliesOf(b.id).length * 2 - (reactionTotal(a) + repliesOf(a.id).length * 2) ||
        b.created_at.localeCompare(a.created_at)
      : b.created_at.localeCompare(a.created_at),
  );
  const empty = getV2Asset('comments-empty-art');

  return (
    <div className={`cm-thread${compact ? ' cm-thread--compact' : ''}`}>
      {/* one comment per person per page: once posted, it is edited, not repeated */}
      {!anchor && ctx.myComment ? (
        <EditOwnComment />
      ) : anchor ? (
        /* v3: no inline form any more; the shared pop-up takes the comment */
        <button
          type="button"
          className="btn btn--link btn--md btn--comment cm-thread__leave"
          onClick={() => ctx.openComposer(anchor)}
          aria-haspopup="dialog"
        >
          <span className="btn__icon" aria-hidden="true">
            <MessageCirclePlus />
          </span>
          <span className="btn__label">Leave a comment on {anchorLabel(anchor)}</span>
        </button>
      ) : (
        <Composer anchor={null} />
      )}

      {!ctx.live && ctx.status === 'ready' && (
        <p className="cm-note">Comments are being switched on. Anything you post now is saved on this device and published automatically once they go live.</p>
      )}

      {ctx.status === 'loading' && <Skeleton />}

      {ctx.status === 'error' && (
        <div className="cm-state" role="alert">
          <p>Comments didn&apos;t load.</p>
          <button type="button" className="btn btn--secondary btn--md" onClick={ctx.reload}>
            <span className="btn__icon" aria-hidden="true">
              <RefreshCw />
            </span>
            <span className="btn__label">Try again</span>
          </button>
        </div>
      )}

      {ctx.status === 'ready' && sorted.length === 0 && (
        <div className="cm-state cm-state--empty">
          {empty && !compact && (
            <Image src={empty.src} alt="" width={240} height={150} className="cm-state__art" />
          )}
          <p>No comments yet — tell me what you think of {anchor ? anchorLabel(anchor) : ctx.targetTitle}.</p>
        </div>
      )}

      {ctx.status === 'ready' && sorted.length > 0 && (
        <>
          <div className="cm-sort" role="radiogroup" aria-label="Sort comments">
            <span className="cm-sort__n">
              {scoped.length} comment{scoped.length === 1 ? '' : 's'}
            </span>
            {(['new', 'top'] as const).map((s) => (
              <button key={s} type="button" role="radio" aria-checked={sort === s} className="cm-seg__btn" onClick={() => setSort(s)}>
                {s === 'new' ? 'Newest' : 'Top'}
              </button>
            ))}
          </div>
          <ul className="cm-list">
            {sorted.map((r) => (
              <CommentItem key={r.id} row={r} replies={repliesOf(r.id)} canReply inDrawer={compact} />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

/** The comments section on a project page. */
export function ProjectComments() {
  const ctx = useComments();
  if (!ctx) return null;
  return (
    <section className="pj-block cm-section" id="comments" aria-labelledby="cm-title">
      <BlockHead kicker="Comments" title="What do you think?" id="cm-title" />
      <CommentThread anchor={null} />
    </section>
  );
}

/**
 * The comment pop-up: the homepage review pop-up ("Leave a Note") in its
 * comment variant (same header, stars, note, avatar builder, name field,
 * buttons and ×), posting to this page's comments. The rating is optional and
 * per page (kept apart from the homepage's overall review rating); no
 * recommend question; one Public / Private toggle (Public by default). It
 * sends the same cue as the review pop-up, so a page that mounts
 * HomeCharacter gets the character standing beside it. Render inside a
 * CommentsProvider.
 */
export function CommentModal({ open, onClose, anchor = null }: { open: boolean; onClose: () => void; anchor?: string | null }) {
  const ctx = useComments();
  if (!ctx) return null;
  // one comment per person per page: theirs opens to edit (page-level only)
  const mine = anchor ? null : ctx.myComment;
  const profileOf = (values: ReviewFormValues) => ({
    displayName: values.displayName.trim(),
    avatar: values.avatar || serializeCustomAvatar(randomCustomAvatar()),
    relationship: values.relationship,
  });
  const submit = (values: ReviewFormValues) =>
    mine
      ? ctx.update(
          mine,
          {
            body: values.publicReview.trim(),
            rating: values.rating >= 1 ? values.rating : null,
            visibility: values.visibility,
          },
          profileOf(values),
        )
      : ctx.post(
          {
            body: values.publicReview.trim(),
            anchor,
            parentId: null,
            visibility: values.visibility,
            rating: values.rating >= 1 ? values.rating : null,
            honeypot: '',
          },
          profileOf(values),
        );
  return (
    <ReviewModal
      open={open}
      onClose={onClose}
      onSubmit={submit}
      pass={ctx.pass}
      variant="comment"
      editComment={
        mine
          ? { id: mine.id, text: mine.body, rating: typeof mine.rating === 'number' ? mine.rating : 0, visibility: mine.visibility }
          : null
      }
      onDelete={mine ? () => ctx.remove(mine) : undefined}
      targetLabel={ctx.targetTitle}
    />
  );
}

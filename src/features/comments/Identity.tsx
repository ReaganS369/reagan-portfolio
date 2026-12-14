/** @format */

'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Check, Copy, KeyRound, LogOut, Pencil } from 'lucide-react';
import {
  clearGuestPass,
  exportGuestPass,
  importGuestPass,
  updateGuestPass,
  type GuestPass,
} from '@/src/lib/guestPass';
import { ReviewAvatar } from '@/src/features/testimonials/components/ReviewAvatar';
import { AvatarBuilder } from '@/src/features/testimonials/components/AvatarBuilder';
import { fetchGuestProfile, syncGuest } from './api';

type Panel = null | 'menu' | 'edit' | 'export' | 'import' | 'forget';

/** Pushes a profile change to the server (no-op until comments are live). */
async function pushProfile(pass: GuestPass) {
  try {
    await syncGuest(pass, true);
  } catch {
    /* offline: the next write re-syncs it */
  }
}

/**
 * "Commenting as {avatar} {name} · Change". Opens the identity menu: edit the
 * name/character (every earlier comment follows), move the pass to another
 * device, paste a code from one, or forget it on this browser.
 */
export function IdentityChip({ pass, verb = 'Commenting' }: { pass: GuestPass; verb?: string }) {
  const [panel, setPanel] = useState<Panel>(null);
  const [name, setName] = useState(pass.displayName);
  const [avatar, setAvatar] = useState(pass.avatar);
  const [builder, setBuilder] = useState(false);
  const [copied, setCopied] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!panel) return;
    const onDown = (e: PointerEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setPanel(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setPanel(null);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [panel]);

  const open = (p: Panel) => {
    setName(pass.displayName);
    setAvatar(pass.avatar);
    setBuilder(false);
    setCopied(false);
    setPanel(p);
  };

  const saveProfile = async () => {
    const next = updateGuestPass({ displayName: name.trim() || pass.displayName, avatar });
    setPanel(null);
    if (next) await pushProfile(next);
  };

  const code = exportGuestPass(pass) ?? '';

  return (
    <div className="cm-id" ref={root}>
      <span className="cm-id__label">
        {verb} as
        <ReviewAvatar avatarId={pass.avatar} size={26} />
        <strong>{pass.displayName}</strong>
      </span>
      <button
        type="button"
        className="btn btn--link btn--md cm-link"
        aria-haspopup="menu"
        aria-expanded={panel !== null}
        aria-controls={menuId}
        onClick={() => (panel ? setPanel(null) : open('menu'))}
      >
        <span className="btn__label">Change</span>
      </button>

      {panel && (
        <div className="cm-pop" id={menuId} role={panel === 'menu' ? 'menu' : 'dialog'} aria-label="Your identity">
          {panel === 'menu' && (
            <>
              <button type="button" role="menuitem" className="cm-pop__item" onClick={() => open('edit')}>
                <Pencil size={16} aria-hidden="true" /> Edit name &amp; character
              </button>
              {/* The "Use on another device" recovery code is hidden from
                  visitors (Reagan, Dec 2026): the pass still works silently on
                  this browser. ExportPanel / ImportCode stay for a later,
                  clearer design. */}
              <button type="button" role="menuitem" className="cm-pop__item cm-pop__item--danger" onClick={() => open('forget')}>
                <LogOut size={16} aria-hidden="true" /> Forget me on this browser
              </button>
            </>
          )}

          {panel === 'edit' && (
            <div className="cm-pop__form">
              <div className="cm-id-edit">
                <button
                  type="button"
                  className="cm-avatar-btn"
                  onClick={() => setBuilder((b) => !b)}
                  aria-expanded={builder}
                  aria-label="Edit your character"
                >
                  <ReviewAvatar avatarId={avatar} size={40} />
                </button>
                <label className="cm-field">
                  <span className="cm-field__label">Name</span>
                  <input className="cm-input" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} autoFocus />
                </label>
              </div>
              {builder && <AvatarBuilder value={avatar} onChange={setAvatar} onDone={() => setBuilder(false)} />}
              <p className="cm-hint">Your earlier comments and reviews show the new name and character too.</p>
              <div className="cm-row">
                <button type="button" className="btn btn--secondary btn--md" onClick={() => setPanel(null)}>
                  <span className="btn__label">Cancel</span>
                </button>
                <button type="button" className="btn btn--primary btn--md" onClick={saveProfile}>
                  <span className="btn__label">Save</span>
                </button>
              </div>
            </div>
          )}

          {panel === 'export' && (
            <div className="cm-pop__form">
              <p className="cm-pop__title">Your recovery code</p>
              <code className="cm-code">{code}</code>
              <p className="cm-warn">Anyone with this code can edit your comments. Paste it under “I have a code” on the other device.</p>
              <button
                type="button"
                className="btn btn--secondary btn--md"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(code);
                    setCopied(true);
                  } catch {
                    setCopied(false);
                  }
                }}
              >
                <span className="btn__icon" aria-hidden="true">
                  {copied ? <Check /> : <Copy />}
                </span>
                <span className="btn__label">{copied ? 'Copied' : 'Copy code'}</span>
              </button>
            </div>
          )}

          {panel === 'forget' && (
            <div className="cm-pop__form">
              <p className="cm-pop__title">Forget this browser&apos;s pass?</p>
              <p className="cm-hint">
                Your comments stay up, but you won&apos;t be able to edit or delete them from here again — unless you
                saved your recovery code.
              </p>
              <div className="cm-row">
                <button type="button" className="btn btn--secondary btn--md" onClick={() => setPanel(null)}>
                  <span className="btn__label">Keep it</span>
                </button>
                <button
                  type="button"
                  className="btn btn--secondary btn--md"
                  onClick={() => {
                    clearGuestPass();
                    setPanel(null);
                  }}
                >
                  <span className="btn__label">Forget me</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/** "I have a code" — adopt a pass from another device. */
export function ImportCode({ onDone }: { onDone?: () => void }) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const inputId = useId();

  if (!open) {
    return (
      <button type="button" className="btn btn--link btn--md cm-link" onClick={() => setOpen(true)}>
        <KeyRound size={14} aria-hidden="true" /> <span className="btn__label">I have a code</span>
      </button>
    );
  }

  const submit = async () => {
    setBusy(true);
    setError('');
    const pass = importGuestPass(value, { displayName: 'Guest', avatar: '', relationship: '' });
    if (!pass) {
      setBusy(false);
      setError("That doesn't look like a recovery code. It's two parts joined by a dot.");
      return;
    }
    const profile = await fetchGuestProfile(pass).catch(() => null);
    if (profile) {
      updateGuestPass({
        displayName: profile.display_name,
        avatar: profile.avatar ?? '',
        relationship: profile.relationship ?? '',
      });
    }
    setBusy(false);
    setOpen(false);
    onDone?.();
  };

  return (
    <div className="cm-import">
      <label className="cm-field" htmlFor={inputId}>
        <span className="cm-field__label">Recovery code</span>
      </label>
      <div className="cm-row">
        <input
          id={inputId}
          className="cm-input"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Paste the code from your other device"
          autoComplete="off"
          spellCheck={false}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-err` : undefined}
        />
        <button type="button" className="btn btn--secondary btn--md" onClick={submit} disabled={busy || !value.trim()}>
          <span className="btn__label">{busy ? 'Checking…' : 'Use it'}</span>
        </button>
      </div>
      {error && (
        <p className="cm-error" id={`${inputId}-err`} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

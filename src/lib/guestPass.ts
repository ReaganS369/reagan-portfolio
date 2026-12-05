/** @format */

/**
 * Guest pass — a browser-held identity for comments and reviews.
 *
 * No accounts, no email. The first time a visitor comments or leaves a review
 * the browser mints a pass: a public `guestId` and a private 32-byte `secret`.
 * The server only ever stores sha256(secret); every write sends both, and the
 * database functions check the hash. Whoever holds the pass can edit or delete
 * what it wrote — from this browser, or from another one they've moved the
 * recovery code to. Clearing browser data loses the pass, by design.
 *
 * SSR-safe: nothing here touches `window` at import time, and every reader
 * returns null on the server.
 */

export const GUEST_PASS_KEY = 'rs-guest-v1';

export interface GuestPass {
  guestId: string;
  secret: string;
  displayName: string;
  /** Serialized custom avatar (see reviewAvatars.serializeCustomAvatar). */
  avatar: string;
  relationship: string;
  createdAt: string;
}

export type GuestProfile = Pick<GuestPass, 'displayName' | 'avatar' | 'relationship'>;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const SECRET_RE = /^[A-Za-z0-9_-]{43}$/; // 32 bytes, base64url, no padding

type Listener = (pass: GuestPass | null) => void;
const listeners = new Set<Listener>();

function storage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null; // storage disabled (private mode, policy)
  }
}

function emit(pass: GuestPass | null) {
  listeners.forEach((fn) => fn(pass));
}

/** Subscribe to pass changes in this tab and in other tabs. */
export function subscribeGuestPass(fn: Listener): () => void {
  listeners.add(fn);
  const onStorage = (e: StorageEvent) => {
    if (e.key === GUEST_PASS_KEY) fn(getGuestPass());
  };
  if (typeof window !== 'undefined') window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(fn);
    if (typeof window !== 'undefined') window.removeEventListener('storage', onStorage);
  };
}

export function base64url(bytes: Uint8Array): string {
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  const b64 = typeof btoa === 'function' ? btoa(bin) : Buffer.from(bytes).toString('base64');
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function newSecret(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return base64url(bytes);
}

function newId(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const b = new Uint8Array(16);
  crypto.getRandomValues(b);
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export function isValidPass(p: unknown): p is GuestPass {
  if (!p || typeof p !== 'object') return false;
  const g = p as Record<string, unknown>;
  return (
    typeof g.guestId === 'string' &&
    UUID_RE.test(g.guestId) &&
    typeof g.secret === 'string' &&
    SECRET_RE.test(g.secret) &&
    typeof g.displayName === 'string' &&
    typeof g.avatar === 'string' &&
    typeof g.relationship === 'string' &&
    typeof g.createdAt === 'string'
  );
}

function clean(profile: Partial<GuestProfile>): Partial<GuestProfile> {
  const out: Partial<GuestProfile> = {};
  if (profile.displayName !== undefined) out.displayName = profile.displayName.trim().slice(0, 60);
  if (profile.avatar !== undefined) out.avatar = profile.avatar.slice(0, 2000);
  if (profile.relationship !== undefined) out.relationship = profile.relationship.trim().slice(0, 60);
  return out;
}

export function getGuestPass(): GuestPass | null {
  const s = storage();
  if (!s) return null;
  try {
    const raw = s.getItem(GUEST_PASS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return isValidPass(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function save(pass: GuestPass): GuestPass {
  storage()?.setItem(GUEST_PASS_KEY, JSON.stringify(pass));
  emit(pass);
  return pass;
}

/** Mint a new pass. Replaces any existing one — callers check first. */
export function createGuestPass(profile: GuestProfile): GuestPass {
  const p = clean(profile) as GuestProfile;
  return save({
    guestId: newId(),
    secret: newSecret(),
    displayName: p.displayName || 'Guest',
    avatar: p.avatar ?? '',
    relationship: p.relationship ?? '',
    createdAt: new Date().toISOString(),
  });
}

/** The existing pass, or a new one with this profile. */
export function ensureGuestPass(profile: GuestProfile): GuestPass {
  return getGuestPass() ?? createGuestPass(profile);
}

export function updateGuestPass(profile: Partial<GuestProfile>): GuestPass | null {
  const current = getGuestPass();
  if (!current) return null;
  return save({ ...current, ...clean(profile) });
}

/** "Forget me on this browser". */
export function clearGuestPass(): void {
  storage()?.removeItem(GUEST_PASS_KEY);
  emit(null);
}

/**
 * The one-time recovery code: `guestId.secret`. Anyone with it can edit the
 * pass's comments, so the UI says so wherever it shows it.
 */
export function exportGuestPass(pass: GuestPass | null = getGuestPass()): string | null {
  return pass ? `${pass.guestId}.${pass.secret}` : null;
}

/**
 * Adopt a recovery code from another device. The profile (name, avatar) is
 * the one the server holds for that guest; until it's fetched, the caller's
 * fallback profile is used.
 */
export function importGuestPass(code: string, fallback: GuestProfile): GuestPass | null {
  const trimmed = code.trim();
  const dot = trimmed.indexOf('.');
  if (dot < 0) return null;
  const guestId = trimmed.slice(0, dot);
  const secret = trimmed.slice(dot + 1);
  const p = clean(fallback) as GuestProfile;
  const pass: GuestPass = {
    guestId,
    secret,
    displayName: p.displayName || 'Guest',
    avatar: p.avatar ?? '',
    relationship: p.relationship ?? '',
    createdAt: new Date().toISOString(),
  };
  return isValidPass(pass) ? save(pass) : null;
}

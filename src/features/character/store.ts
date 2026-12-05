/** @format */

'use client';

import { useSyncExternalStore } from 'react';
import { DEFAULT_CHARACTER, isValidLook, resolveCharacterConfig, type CharacterConfig, type Look } from '@/src/config/character';

/**
 * Hero character state, shared by the fixed desktop avatar, the compact hero
 * avatar and the wardrobe picker.
 *
 * - `look: null` → the default split (casual preset | formal preset).
 * - `look: Look` → one character in that look (the split collapses).
 *
 * The visitor's choice persists in localStorage `rs-wardrobe-v1`. It is not
 * shared with the paper-cut character further down the page: that rig draws
 * its own outfits per scene and has no equivalent of these garments.
 */
const KEY = 'rs-wardrobe-v1';

export interface AvatarFallback {
  casual: string | null;
  formal: string | null;
}

interface State {
  look: Look | null;
  config: CharacterConfig;
  /** The profile's old avatar PNGs — shown only if a kit file fails to load. */
  fallback: AvatarFallback;
  /** true once the saved choice has been read (client only). */
  hydrated: boolean;
}

const SERVER_STATE: State = { look: null, config: DEFAULT_CHARACTER, fallback: { casual: null, formal: null }, hydrated: false };
let state: State = SERVER_STATE;
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

function readSaved(): Look | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { look?: unknown };
    return isValidLook(parsed.look) ? parsed.look : null;
  } catch {
    return null;
  }
}

function ensureHydrated() {
  if (state.hydrated || typeof window === 'undefined') return;
  state = { ...state, look: readSaved(), hydrated: true };
}

function subscribe(l: () => void) {
  listeners.add(l);
  // Another tab changed the outfit.
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    state = { ...state, look: readSaved() };
    emit();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener('storage', onStorage);
  };
}

function getSnapshot(): State {
  ensureHydrated();
  return state;
}

export function useCharacterState(): State {
  return useSyncExternalStore(subscribe, getSnapshot, () => SERVER_STATE);
}

export function setLook(look: Look | null) {
  ensureHydrated();
  state = { ...state, look };
  try {
    if (look) localStorage.setItem(KEY, JSON.stringify({ look }));
    else localStorage.removeItem(KEY);
  } catch {
    /* storage off: the choice lasts for this page */
  }
  emit();
}

/** Apply the profile row: the admin `character_config` (if the column
    exists) and the old avatar URLs as a load-failure fallback. */
export function setCharacterProfile(profile: {
  character_config?: unknown;
  casual_avatar?: string | null;
  formal_avatar?: string | null;
} | null) {
  if (!profile) return;
  ensureHydrated();
  state = {
    ...state,
    config: resolveCharacterConfig(profile.character_config),
    fallback: { casual: profile.casual_avatar ?? null, formal: profile.formal_avatar ?? null },
  };
  emit();
}

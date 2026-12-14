/** @format */

'use client';

import { useSyncExternalStore } from 'react';
import {
  CASUAL_ROTATION,
  DEFAULT_CHARACTER,
  FORMAL_ROTATION,
  SIGNATURE_SPLIT,
  pickerLook,
  resolveCharacterConfig,
  type CharacterConfig,
  type Look,
} from '@/src/config/character';

/**
 * Hero character state, shared by the fixed desktop avatar, the compact hero
 * avatar and the wardrobe picker.
 *
 * Each visit advances the outfit rotation. A wardrobe choice overrides the
 * visit's outfit until reset or the next visit.
 */
const ROT_KEY = 'rs-split-rot';
const OLD_KEY = 'rs-wardrobe-v1';
/** v3: the casual | formal split is back (the old hero Reagan prefers). */
const SHOW_OUTFIT_SPLIT = true;
/** false: every visit shows the signature split (the same two outfits as the
    paper-cut character); true: each visit advances through the fitted tops. */
const ROTATE_SPLIT = false;

const WHOLE_OUTFITS = CASUAL_ROTATION.flatMap<{ look: Look; side: keyof AvatarFallback }>((casual, index) => {
  const formal = FORMAL_ROTATION[index];
  const left = { look: pickerLook(casual), side: 'casual' as const };
  return formal ? [left, { look: pickerLook(formal), side: 'formal' }] : [left];
});

export interface AvatarFallback {
  casual: string | null;
  formal: string | null;
}

interface State {
  look: Look | null;
  defaultOutfit: (typeof WHOLE_OUTFITS)[number] | null;
  split: { casual: Look; formal: Look } | null;
  config: CharacterConfig;
  /** The profile's old avatar PNGs — shown only if a kit file fails to load. */
  fallback: AvatarFallback;
  /** true once the saved choice has been read (client only). */
  hydrated: boolean;
}

const SERVER_STATE: State = { look: null, defaultOutfit: null, split: null, config: DEFAULT_CHARACTER, fallback: { casual: null, formal: null }, hydrated: false };
let state: State = SERVER_STATE;
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

function ensureHydrated() {
  if (state.hydrated || typeof window === 'undefined') return;
  state = { ...state, hydrated: true };
  try {
    localStorage.removeItem(OLD_KEY);
  } catch {
    /* storage off */
  }
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

let lastRotate = 0;

/** Advance once on mount, including under React's dev double-mount. */
export function rotateOutfit() {
  ensureHydrated();
  const now = Date.now();
  if ((state.defaultOutfit || state.split) && now - lastRotate < 1000) return;
  lastRotate = now;
  let i = -1;
  try {
    i = Number(localStorage.getItem(ROT_KEY) ?? -1);
    if (!Number.isInteger(i) || i < -1 || i >= 1000) i = -1;
  } catch {
    i = Math.floor(Math.random() * 100);
  }
  i += 1;
  try {
    localStorage.setItem(ROT_KEY, String(i % 1000));
  } catch {
    /* storage off: random start each load */
  }
  const casualIndex = i % CASUAL_ROTATION.length;
  // Advance the formal offset after each pass so every casual top meets every formal top.
  const formalIndex = (casualIndex + Math.floor(i / CASUAL_ROTATION.length)) % FORMAL_ROTATION.length;
  state = {
    ...state,
    look: null,
    defaultOutfit: SHOW_OUTFIT_SPLIT ? null : WHOLE_OUTFITS[i % WHOLE_OUTFITS.length],
    split: !SHOW_OUTFIT_SPLIT
      ? null
      : ROTATE_SPLIT
        ? { casual: CASUAL_ROTATION[casualIndex], formal: FORMAL_ROTATION[formalIndex] }
        : SIGNATURE_SPLIT,
  };
  emit();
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

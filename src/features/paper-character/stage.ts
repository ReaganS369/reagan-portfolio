/** @format */

'use client';

import { useSyncExternalStore } from 'react';
import { motionValue } from 'motion/react';

/**
 * What the homepage's sections tell the character that walks through them.
 *
 * He is one fixed figure for the whole lower page (see HomeCharacter), but the
 * things he reacts to live inside the sections: the brain region in focus, the
 * review popup's rating, the contact button under the cursor. Each section
 * publishes its part here and clears it when it unmounts, so nothing has to be
 * passed through the page.
 */

export type ScreenPoint = { x: number; y: number };

/** How I Think: what the brain explorer has in focus. */
export interface ThinkCue {
  /** Where the focused region is on screen, or null when nothing is in focus. */
  lookAt: (() => ScreenPoint | null) | null;
  /** Goes up each time the explorer goes a level deeper. */
  aha: number;
}

/** The review popup, while it is open. */
export interface ReviewCue {
  /** The rating shown right now: the star under the cursor, else the chosen one. */
  rating: number;
  recommend: 'yes' | 'maybe' | 'no' | '';
  /** The text field being typed in, or null. */
  field: (() => ScreenPoint | null) | null;
}

/** Contact: the action button under the cursor. */
export interface ContactCue {
  button: (() => ScreenPoint | null) | null;
}

export interface CharacterCues {
  think: ThinkCue | null;
  review: ReviewCue | null;
  contact: ContactCue | null;
}

const NOTHING: CharacterCues = { think: null, review: null, contact: null };
let cues: CharacterCues = NOTHING;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Publish one section's cue (or null to clear it). */
export function setCharacterCue<K extends keyof CharacterCues>(key: K, value: CharacterCues[K]) {
  if (cues[key] === value) return;
  cues = { ...cues, [key]: value };
  listeners.forEach((listener) => listener());
}

/** Read one section's cue, re-rendering when it changes. */
export function useCharacterCue<K extends keyof CharacterCues>(key: K): CharacterCues[K] {
  return useSyncExternalStore(
    subscribe,
    () => cues[key],
    () => NOTHING[key],
  );
}

/**
 * The hand-off from the 3D image to the paper-cut character: 0 while the 3D
 * image has the stage, 1 once the SVG has taken over. ScrollAvatar fades the
 * 3D image by it and HomeCharacter drives it, so the two cross over exactly.
 */
export const characterHandoff = motionValue(0);

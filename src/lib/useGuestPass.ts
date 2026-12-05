/** @format */

'use client';

import { useMemo, useSyncExternalStore } from 'react';
import { GUEST_PASS_KEY, getGuestPass, subscribeGuestPass, type GuestPass } from './guestPass';

function raw(): string | null {
  try {
    return window.localStorage.getItem(GUEST_PASS_KEY);
  } catch {
    return null;
  }
}

/**
 * The current guest pass, kept in sync across components and tabs. Null on
 * the server and during hydration, so markup never depends on it there.
 */
export function useGuestPass(): GuestPass | null {
  const snapshot = useSyncExternalStore(subscribeGuestPass, raw, () => null);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- re-parse only when the stored string changes
  return useMemo(() => (snapshot ? getGuestPass() : null), [snapshot]);
}

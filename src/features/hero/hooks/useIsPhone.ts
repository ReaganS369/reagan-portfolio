/** @format */

'use client';

import { useSyncExternalStore } from 'react';

/** Phone-width screens (≤600px). The hero ribbons use a steeper tilt / lower
 *  rest offset there so the gray nav ribbon doesn't cover the CV ribbon. */
export const PHONE_QUERY = '(max-width: 600px)';

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(PHONE_QUERY);
  mq.addEventListener('change', onChange);
  return () => mq.removeEventListener('change', onChange);
}

export function useIsPhone() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(PHONE_QUERY).matches,
    () => false,
  );
}

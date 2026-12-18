/** @format */
'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Routes that render bare: no nav, scroll track, cursor ribbons, film grain
 * or button ripple. None today: the only one, the dev-only /avatar-gallery,
 * moved to the admin (nngtw-admin /portfolio/avatar-gallery, Dec 2026; the
 * portfolio copy is in design/archive/avatar-2026-12). Every route renders
 * the full chrome.
 */
export const BARE_ROUTES: readonly string[] = [];

export function isBareRoute(pathname: string | null): boolean {
  if (!pathname) return false;
  return BARE_ROUTES.some((r) => pathname === r || pathname.startsWith(`${r}/`));
}

/** Renders the site chrome it wraps, except on a bare route. */
export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return isBareRoute(pathname) ? null : <>{children}</>;
}

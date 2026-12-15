/** @format */
'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Routes that render bare: no nav, scroll track, cursor ribbons, film grain
 * or button ripple. Only the dev-only /avatar-gallery review page (its
 * full-screen viewer needs the top edge, and boss reviews it on a phone).
 * Every other route renders exactly as before.
 */
export const BARE_ROUTES = ['/avatar-gallery'] as const;

export function isBareRoute(pathname: string | null): boolean {
  if (!pathname) return false;
  return BARE_ROUTES.some((r) => pathname === r || pathname.startsWith(`${r}/`));
}

/** Renders the site chrome it wraps, except on a bare route. */
export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return isBareRoute(pathname) ? null : <>{children}</>;
}

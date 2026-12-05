'use client';

import { useEffect, type ReactNode } from 'react';

/**
 * Route change fade (≤ 300ms, opacity only so it can't move fixed or sticky
 * children). The first page load isn't animated — the server HTML is shown
 * as-is — only client-side navigations after it. Never blocks navigation;
 * off under reduced motion (globals.css).
 */
const mounts = { count: 0 };

export default function Template({ children }: { children: ReactNode }) {
  const animate = mounts.count > 0;
  useEffect(() => {
    mounts.count += 1;
  }, []);
  return <div className={animate ? 'route-fade' : undefined}>{children}</div>;
}

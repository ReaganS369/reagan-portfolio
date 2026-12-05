/** @format */

/** Entrance motion shared by every /origin section. */

import { EASE } from '@/src/lib/motion';

export { EASE };

/** Scroll-in reveal; `i` staggers siblings. Spread onto a `motion.*` element. */
export function reveal(i = 0) {
  return {
    initial: { opacity: 0, y: 28, filter: 'blur(8px)' },
    whileInView: { opacity: 1, y: 0, filter: 'blur(0px)' },
    viewport: { once: true, margin: '-60px' } as const,
    transition: { duration: 0.75, delay: i * 0.08, ease: EASE },
  };
}

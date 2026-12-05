/** @format */

'use client';

import { MotionConfig } from 'motion/react';
import type { ReactNode } from 'react';

/** Every motion/react animation honours the visitor's reduced-motion setting. */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

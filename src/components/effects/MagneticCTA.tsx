/** @format */

'use client';

import type { ReactNode } from 'react';
import Magnet from './Magnet';

/** The site's one magnetic hover, for primary CTAs only (gentle pull, mouse only). */
export function MagneticCTA({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <Magnet padding={36} magnetStrength={9} wrapperClassName={['magnetic-cta', className].filter(Boolean).join(' ')}>
      {children}
    </Magnet>
  );
}

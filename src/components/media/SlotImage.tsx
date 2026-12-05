/** @format */

'use client';

import Image, { type ImageProps } from 'next/image';
import { variantLoaderFor } from '@/src/lib/imageLoader';

/**
 * next/image for v2 asset slots: when the slot has sm/md copies the srcset is
 * built from them (see src/lib/imageLoader.ts); otherwise it is a plain
 * next/image through the optimiser.
 */
export function SlotImage(props: ImageProps) {
  const src = typeof props.src === 'string' ? props.src : '';
  const loader = props.loader ?? variantLoaderFor(src);
  return <Image {...props} loader={loader} alt={props.alt} />;
}

/** @format */

'use client';

import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { reveal } from './originMotion';
import '../../styles/origin-page.css';

interface OriginHeadProps {
  /** two-digit section index, e.g. "01" */
  index: string;
  eyebrow: string;
  title: string;
  sub?: string;
  /** right-aligned slot on the header row */
  aside?: ReactNode;
  /** drop the bottom rule — for headers that sit beside their content */
  bare?: boolean;
}

/** The one section header every /origin section uses. */
export function OriginHead({ index, eyebrow, title, sub, aside, bare }: OriginHeadProps) {
  return (
    <motion.header className={bare ? 'op-head op-head--bare' : 'op-head'} {...reveal()}>
      <div className="op-head__text">
        <span className="op-eyebrow">
          <span className="op-eyebrow__rule" aria-hidden />
          <span className="op-eyebrow__num">{index}</span>
          {eyebrow}
        </span>
        <h2 className="op-head__title">{title}</h2>
        {sub && <p className="op-head__sub">{sub}</p>}
      </div>
      {aside && <div className="op-head__aside">{aside}</div>}
    </motion.header>
  );
}

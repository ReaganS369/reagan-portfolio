/** @format */

'use client';

import { motion } from 'motion/react';
import { CURRENT_FOCUS } from '../../constants';
import { SectionHead } from '@/src/components/site/SectionHead';
import '../../styles/origin-page.css';
import { reveal } from './originMotion';
import '../../styles/about-focus.css';

export function AboutFocus() {
  return (
    <section className="op-section about-focus">
      <div className="op-split">
        <SectionHead
          index="06"
          eyebrow="Right Now"
          title="Active Initiatives"
          aside={
            <span className="op-badge op-badge--live">
              <span className="op-badge__dot" aria-hidden />
              In progress
            </span>
          }
          variant="bare"
          reveal
        />

        <ol className="about-focus__list">
          {CURRENT_FOCUS.map((item, i) => {
            const Icon = item.icon;
            return (
              <motion.li key={item.label} className="about-focus__item" {...reveal(i)}>
                <span className="about-focus__num" aria-hidden>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="about-focus__label">{item.label}</span>
                <span className="about-focus__icon" aria-hidden>
                  <Icon size={20} strokeWidth={1.7} />
                </span>
              </motion.li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

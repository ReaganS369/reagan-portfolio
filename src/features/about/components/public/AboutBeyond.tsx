/** @format */

'use client';

import { motion } from 'motion/react';
import { BEYOND_WORK } from '../../constants';
import { SectionHead } from '@/src/components/site/SectionHead';
import '../../styles/origin-page.css';
import { reveal } from './originMotion';
import '../../styles/about-beyond.css';

export function AboutBeyond() {
  return (
    <section className="op-section about-beyond">
      <SectionHead index="05" eyebrow="Off the Clock" title="Beyond Work" variant="rule" reveal />

      <ul className="about-beyond__grid">
        {BEYOND_WORK.map((item, i) => {
          const Icon = item.icon;
          return (
            <motion.li key={item.title} className="about-beyond__item" {...reveal(i)}>
              <Icon className="about-beyond__icon" size={24} strokeWidth={1.6} aria-hidden />
              <h3 className="about-beyond__title">{item.title}</h3>
              <p className="about-beyond__desc">{item.description}</p>
            </motion.li>
          );
        })}
      </ul>
    </section>
  );
}

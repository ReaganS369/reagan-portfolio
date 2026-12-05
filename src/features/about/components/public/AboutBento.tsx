/** @format */

'use client';

import { motion } from 'motion/react';
import { WHAT_I_DO } from '../../constants';
import { SectionHead } from '@/src/components/site/SectionHead';
import '../../styles/origin-page.css';
import { reveal } from './originMotion';
import '../../styles/about-bento.css';

export function AboutBento() {
  return (
    <section className="op-section about-bento">
      <SectionHead index="02" eyebrow="What I Do" title="Core Disciplines" variant="rule" reveal />

      <ul className="about-bento__grid">
        {WHAT_I_DO.map((item, i) => {
          const Icon = item.icon;
          return (
            <motion.li key={item.title} className="op-card about-bento__card" {...reveal(i)}>
              <div className="about-bento__top">
                <span className="op-icon">
                  <Icon size={22} strokeWidth={1.7} aria-hidden />
                </span>
                <span className="about-bento__num" aria-hidden>
                  {String(i + 1).padStart(2, '0')}
                </span>
              </div>
              <h3 className="about-bento__title">{item.title}</h3>
              <p className="about-bento__desc">{item.description}</p>
            </motion.li>
          );
        })}
      </ul>
    </section>
  );
}

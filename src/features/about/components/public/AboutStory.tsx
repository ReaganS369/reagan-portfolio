/** @format */

'use client';

import { motion } from 'motion/react';
import { OriginHead } from './OriginHead';
import { reveal } from './originMotion';
import '../../styles/about-story.css';

const LEAD =
  'My background is rooted in curiosity rather than specialization. Instead of confining myself to one discipline, I sought to understand the entire architecture of digital experiences — from the first line of code to the final visual polish.';

const PARAGRAPHS = [
  'Today, I operate at the intersection of game development, technical art, web engineering, and design. I believe the most compelling experiences emerge when raw technical capability meets intentional creative direction.',
  'Currently, I am architecting next-generation interactive web experiences, pioneering AI-driven workflows, and laying the groundwork for NNGTW Studio.',
];

export function AboutStory() {
  return (
    <section className="op-section about-story">
      <div className="op-split">
        <OriginHead index="01" eyebrow="My Story" title="My Journey" bare />

        <div className="about-story__body">
          <motion.p className="about-story__lead" {...reveal(1)}>
            {LEAD}
          </motion.p>

          <div className="about-story__columns">
            {PARAGRAPHS.map((paragraph, i) => (
              <motion.p key={i} className="about-story__paragraph" {...reveal(2 + i)}>
                {paragraph}
              </motion.p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

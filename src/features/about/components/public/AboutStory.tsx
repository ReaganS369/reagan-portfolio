/** @format */

'use client';

import { motion } from 'motion/react';
import { SectionHead } from '@/src/components/site/SectionHead';
import '../../styles/origin-page.css';
import { reveal } from './originMotion';
import '../../styles/about-story.css';

const LEAD =
  'My background is rooted in curiosity rather than specialization. Instead of sticking to one discipline, I wanted to understand how a digital experience is made end to end — from the first line of code to the final visual polish.';

const PARAGRAPHS = [
  "Today I work across game development, technical art, web engineering and design. The work I'm proudest of happens where solid engineering meets a clear creative direction.",
  "Right now I'm building interactive web experiences, putting AI to work in real production pipelines, and laying the groundwork for NNGTW Studio.",
];

export function AboutStory() {
  return (
    <section className="op-section about-story">
      <div className="op-split">
        <SectionHead index="01" eyebrow="Background" title="My Story" variant="bare" reveal />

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

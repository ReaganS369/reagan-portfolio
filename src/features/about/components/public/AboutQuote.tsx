/** @format */

'use client';

import { motion } from 'motion/react';
import { Quote } from 'lucide-react';
import { reveal } from './originMotion';
import '../../styles/origin-page.css';
import '../../styles/about-quote.css';

const LINES = [
  'The most memorable experiences',
  'emerge when code and design',
  'operate as a single force.',
];

export function AboutQuote() {
  return (
    <section className="about-quote">
      <div className="about-quote__container">
        <motion.div className="about-quote__mark" aria-hidden {...reveal()}>
          <span className="about-quote__mark-rule" />
          <Quote size={22} strokeWidth={1.8} />
          <span className="about-quote__mark-rule about-quote__mark-rule--flip" />
        </motion.div>

        <blockquote className="about-quote__text">
          {LINES.map((line, i) => (
            <motion.span key={line} className="about-quote__line" {...reveal(1 + i * 2)}>
              {line}
            </motion.span>
          ))}
        </blockquote>
      </div>
    </section>
  );
}

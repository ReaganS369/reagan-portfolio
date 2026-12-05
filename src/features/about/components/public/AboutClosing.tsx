/** @format */

'use client';

import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { reveal } from './originMotion';
import '../../styles/origin-page.css';
import '../../styles/about-closing.css';
import '../../../hero/styles/buttons.css';

export function AboutClosing() {
  return (
    <section className="about-closing">
      <div className="about-closing__container">
        <motion.p className="about-closing__line" {...reveal()}>
          I don’t just write code.
        </motion.p>
        <motion.p className="about-closing__line about-closing__line--accent" {...reveal(2)}>
          I engineer digital worlds that feel alive.
        </motion.p>

        <motion.div className="hero-buttons about-closing__buttons" {...reveal(4)}>
          <div className="btn-3d btn-3d--primary">
            <span className="btn-3d__base btn-3d__base--primary" aria-hidden="true" />
            <Link href="/comms" className="primary-btn">
              Get In Touch <ArrowRight size={18} aria-hidden />
            </Link>
          </div>
          <div className="btn-3d btn-3d--secondary">
            <span className="btn-3d__base btn-3d__base--secondary" aria-hidden="true" />
            <Link href="/stats" className="secondary-btn">
              Explore My Skills
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

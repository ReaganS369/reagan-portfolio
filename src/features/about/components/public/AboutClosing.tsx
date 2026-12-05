/** @format */

'use client';

import { Button } from '@/src/components/ui/Button';
import { MagneticCTA } from '@/src/components/effects/MagneticCTA';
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
          I build worlds that feel alive.
        </motion.p>

        <motion.div className="hero-buttons about-closing__buttons" {...reveal(4)}>
          <MagneticCTA>
            <Button href="/comms" variant="primary" size="lg" lift className="hero-btn" iconEnd={<ArrowRight />}>
              Get In Touch
            </Button>
          </MagneticCTA>
          <Button href="/stats" variant="secondary" size="lg" lift className="hero-btn">
            Explore My Skills
          </Button>
        </motion.div>
      </div>
    </section>
  );
}

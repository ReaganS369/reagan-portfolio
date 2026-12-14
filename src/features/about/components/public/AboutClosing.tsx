/** @format */

import { ArrowRight } from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import '../../styles/about-closing.css';

export function AboutClosing() {
  return (
    <section className="about-closing" aria-labelledby="origin-closing-title">
      <h2 id="origin-closing-title" className="about-closing__heading">Have something in mind?</h2>
      <p className="about-closing__description">
        Let&apos;s talk about the game, tool or interactive experience you want to build.
      </p>
      <div className="about-closing__buttons">
        <Button href="/comms" variant="primary" iconEnd={<ArrowRight />}>
          Get In Touch
        </Button>
        <Button href="/stats" variant="secondary">
          Explore My Skills
        </Button>
      </div>
    </section>
  );
}

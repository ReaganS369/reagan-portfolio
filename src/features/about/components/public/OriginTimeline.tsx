/** @format */

'use client';

import { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useSpring } from 'motion/react';
import { ORIGIN_JOURNEY } from '../../constants';
import { SectionHead } from '@/src/components/site/SectionHead';
import '../../styles/origin-page.css';
import { reveal } from './originMotion';
import '../../styles/origin-timeline.css';

const STEPS = ORIGIN_JOURNEY.length;

export function OriginTimeline() {
  const trackRef = useRef<HTMLDivElement>(null);

  // The spine fills as the reader scrolls the story; each node lights up as
  // the fill reaches it. One progress value drives both orientations — the
  // track runs left-to-right on desktop and top-to-bottom below it.
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start 0.82', 'end 0.5'],
  });
  const progress = useSpring(scrollYProgress, { stiffness: 80, damping: 24 });

  const [reached, setReached] = useState(1);
  useMotionValueEvent(progress, 'change', (value) => {
    const next = Math.min(STEPS, Math.floor(value * STEPS + 0.04) + 1);
    setReached((prev) => (prev === next ? prev : next));
  });

  return (
    <section className="op-section origin-timeline">
      <SectionHead index="03" eyebrow="Timeline" title="Personal Evolution & Milestones" variant="rule" reveal />

      <div className="origin-track" ref={trackRef}>
        <div className="origin-track__spine" aria-hidden>
          <motion.span
            className="origin-track__fill origin-track__fill--x"
            style={{ scaleX: progress }}
          />
          <motion.span
            className="origin-track__fill origin-track__fill--y"
            style={{ scaleY: progress }}
          />
        </div>

        <ol className="origin-track__list">
          {ORIGIN_JOURNEY.map((entry, i) => {
            const isNow = i === STEPS - 1;
            const classes = [
              'origin-step',
              i < reached ? 'is-reached' : '',
              isNow ? 'origin-step--now' : '',
            ]
              .filter(Boolean)
              .join(' ');

            return (
              <motion.li key={entry.year} className={classes} {...reveal(i)}>
                <span className="origin-step__dot" aria-hidden />
                <span className="origin-step__year">{entry.year}</span>
                <p className="origin-step__desc">{entry.description}</p>
              </motion.li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

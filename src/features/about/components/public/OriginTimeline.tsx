/** @format */

'use client';

import { useRef } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import { ORIGIN_JOURNEY } from '../../constants';
import '../../styles/origin-page.css';

const EASE = [0.22, 1, 0.36, 1] as [number, number, number, number];

const entrance = {
  initial: { opacity: 0, y: 36, filter: 'blur(8px)' },
  whileInView: { opacity: 1, y: 0, filter: 'blur(0px)' },
  viewport: { once: true, margin: '-80px' } as const,
};

export function OriginTimeline() {
  const timelineRef = useRef<HTMLDivElement>(null);

  // timeline spine fills as the reader scrolls the story
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 0.75', 'end 0.6'],
  });
  const spineScale = useSpring(scrollYProgress, { stiffness: 80, damping: 24 });

  return (
    <div className="origin-container">
      <section className="origin-block">
        <motion.h2 className="origin-block__title" {...entrance} transition={{ duration: 0.7, ease: EASE }}>
          Personal Evolution & Milestones
        </motion.h2>
        <div className="simple-timeline" ref={timelineRef}>
          <div className="origin-spine" aria-hidden>
            <motion.span
              className="origin-spine__fill"
              style={{ scaleY: spineScale }}
            />
          </div>
          {ORIGIN_JOURNEY.map((entry, i) => (
            <div key={entry.year}>
              <motion.div
                className="simple-entry"
                {...entrance}
                transition={{ duration: 0.7, delay: 0.06 * i, ease: EASE }}
              >
                <div className="simple-entry__yearcol">
                  <span className="simple-entry__dot" aria-hidden />
                  <span className="simple-entry__year">{entry.year}</span>
                </div>
                <p className="simple-entry__desc">{entry.description}</p>
              </motion.div>
              {i < ORIGIN_JOURNEY.length - 1 && (
                <span className="simple-entry__arrow" aria-hidden>
                  ↓
                </span>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

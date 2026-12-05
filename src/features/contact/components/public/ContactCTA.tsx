/** @format */

'use client';

import { useEffect, useRef, type FocusEvent, type PointerEvent } from 'react';
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { Mail, Link2, GitBranch, FileText } from 'lucide-react';
import { RESUME_URL } from '@/src/lib/storage';
import { COMPACT_LAYOUT_QUERY } from '@/src/lib/breakpoints';
import { useMediaQuery } from '@/src/hooks/useMediaQuery';
import { PaperCharacter } from '@/src/features/paper-character/components/PaperCharacter';
import { setCharacterCue } from '@/src/features/paper-character/stage';
import '../../styles/contact-cta.css';

const EASE = [0.22, 1, 0.36, 1] as [number, number, number, number];

const LINES = ["LET'S", 'BUILD', 'SOMETHING', 'TOGETHER'];

/** How far each heading line starts out of place (px) before the scroll brings it home. */
const DRIFT = [-34, 22, -16, 28];

/** The still figure on small screens: a small smile. */
const SMILE = { pleased: 0.55 };

const ACTIONS = [
  {
    key: 'email',
    label: 'Email',
    href: 'mailto:reagan.gamedesign@gmail.com',
    icon: Mail,
    variant: 'primary' as const,
  },
  {
    key: 'linkedin',
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/reagans369',
    icon: Link2,
    variant: 'outline' as const,
  },
  {
    key: 'github',
    label: 'GitHub',
    href: 'https://github.com/ReaganS369',
    icon: GitBranch,
    variant: 'outline' as const,
  },
  {
    key: 'resume',
    label: 'Resume',
    href: RESUME_URL,
    icon: FileText,
    variant: 'outline' as const,
  },
];

/**
 * One line of the heading. Two movements on two elements, so they never fight:
 * the outer one drifts sideways with the scroll as the character arrives, the
 * inner one is the one-off reveal when the section first comes into view.
 */
function HeadingLine({
  text,
  index,
  shown,
  progress,
}: {
  text: string;
  index: number;
  shown: boolean;
  progress: MotionValue<number>;
}) {
  const x = useTransform(progress, [0, 1], [DRIFT[index] ?? 0, 0]);
  return (
    // the server cannot know about reduced motion, so its starting offset may differ from the client's
    <motion.div className="contact-cta-line" style={{ x }} suppressHydrationWarning>
      <motion.span
        className="contact-cta-line__text"
        initial={{ opacity: 0, x: -60 }}
        animate={shown ? { opacity: 1, x: 0 } : {}}
        transition={{ duration: 0.85, ease: EASE, delay: index * 0.1 }}
      >
        {text}
      </motion.span>
    </motion.div>
  );
}

export function ContactCTA() {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-60px' });
  const reduced = useReducedMotion() ?? false;
  // phones and upright tablets have no fixed character, so the section shows a small still one
  const compact = useMediaQuery(COMPACT_LAYOUT_QUERY, false);

  // 0 as the section's top edge enters the screen, 1 once it is a third of the way up
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 0.3'] });
  const still = useTransform(scrollYProgress, () => 1);
  const progress = reduced ? still : scrollYProgress;

  // The character leaning on the heading turns to whichever button is under
  // the cursor (or has the keyboard focus) and presents it.
  const point = (e: PointerEvent<HTMLAnchorElement> | FocusEvent<HTMLAnchorElement>) => {
    const el = e.currentTarget;
    setCharacterCue('contact', {
      button: () => {
        const rect = el.getBoundingClientRect();
        return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      },
    });
  };
  const unpoint = () => setCharacterCue('contact', null);
  useEffect(() => () => setCharacterCue('contact', null), []);

  return (
    <section className="contact-cta-section" ref={ref} aria-labelledby="contact-heading">
      <h2 id="contact-heading" className="sr-only">Contact and Connect with Reagan Sagolsem</h2>
      <div className="contact-cta-container">
        {/* Editorial big type */}
        <div className="contact-cta-type">
          {LINES.map((line, i) => (
            <HeadingLine key={line} text={line} index={i} shown={isInView} progress={progress} />
          ))}

          {/* a span, so the lines stay the first and last <div> for their own styles */}
          {compact && (
            <span className="contact-cta-figure" aria-hidden="true">
              <PaperCharacter idPrefix="contact-" crop="half" pose="idle" expression={SMILE} still />
            </span>
          )}
        </div>

        {/* Action buttons */}
        <motion.div
          className="contact-cta-actions"
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: EASE, delay: 0.5 }}
        >
          {ACTIONS.map(({ key, label, href, icon: Icon, variant }) => (
            <a
              key={key}
              href={href}
              target={href.startsWith('mailto') ? undefined : '_blank'}
              rel="noreferrer"
              className={`cta-action cta-action--${variant}`}
              onPointerEnter={point}
              onPointerLeave={unpoint}
              onFocus={point}
              onBlur={unpoint}
            >
              <Icon size={18} strokeWidth={2} />
              <span>{label}</span>
            </a>
          ))}
        </motion.div>
      </div>

      {/* Background glow */}
      <div className="contact-cta-glow" aria-hidden />
    </section>
  );
}

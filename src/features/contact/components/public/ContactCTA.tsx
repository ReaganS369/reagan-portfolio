/** @format */

'use client';

import { useEffect, useRef, useState, type FocusEvent, type PointerEvent } from 'react';
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { Mail, FileText, Copy, Check } from 'lucide-react';
import { GitHubIcon, LinkedInIcon } from '@/src/components/icons/BrandIcons';
import { buttonClass } from '@/src/components/ui/Button';
import { CONTACT_EMAIL, SOCIAL } from '@/src/config/site';
import { RESUME_URL } from '@/src/lib/storage';
import { COMPACT_LAYOUT_QUERY } from '@/src/lib/breakpoints';
import { useMediaQuery } from '@/src/hooks/useMediaQuery';
import { PaperCharacter } from '@/src/features/paper-character/components/PaperCharacter';
import { setCharacterCue } from '@/src/features/paper-character/stage';
import '@/src/components/site/section-head.css';
import '../../styles/contact-cta.css';
import { EASE } from '@/src/lib/motion';


const LINES = ["LET'S", 'BUILD', 'SOMETHING', 'TOGETHER'];

/** How far each heading line starts out of place (px) before the scroll brings it home. */
const DRIFT = [-34, 22, -16, 28];

/** The still figure on small screens: a small smile. */
const SMILE = { pleased: 0.55 };

const ACTIONS = [
  {
    key: 'email',
    label: 'Email',
    href: `mailto:${CONTACT_EMAIL}`,
    icon: Mail,
    variant: 'primary' as const,
  },
  {
    key: 'cv',
    label: 'CV',
    href: RESUME_URL,
    icon: FileText,
    variant: 'secondary' as const,
  },
  {
    key: 'linkedin',
    label: 'LinkedIn',
    href: SOCIAL.linkedin,
    icon: LinkedInIcon,
    variant: 'secondary' as const,
  },
  {
    key: 'github',
    label: 'GitHub',
    href: SOCIAL.github,
    icon: GitHubIcon,
    variant: 'secondary' as const,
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
    <motion.span className="contact-cta-line" style={{ x }} suppressHydrationWarning>
      <motion.span
        className="contact-cta-line__text"
        initial={{ opacity: 0, x: -60 }}
        animate={shown ? { opacity: 1, x: 0 } : {}}
        transition={{ duration: 0.85, ease: EASE, delay: index * 0.1 }}
      >
        {text}
      </motion.span>
    </motion.span>
  );
}

/** The address as text, with a one-tap copy for people without a mail app
 *  set up (common on recruiters' work machines). Optimistic: the tick shows
 *  at once and falls back to "Select it" if the clipboard is refused. */
function CopyEmail() {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  useEffect(() => {
    if (state === 'idle') return;
    const t = window.setTimeout(() => setState('idle'), 2400);
    return () => window.clearTimeout(t);
  }, [state]);

  const copy = () => {
    setState('copied');
    navigator.clipboard?.writeText(CONTACT_EMAIL).catch(() => setState('failed'));
    if (!navigator.clipboard) setState('failed');
  };

  return (
    <p className="contact-cta-email">
      <span className="contact-cta-email__address">{CONTACT_EMAIL}</span>
      <button type="button" className="contact-cta-email__copy" onClick={copy}>
        <span className="contact-cta-email__icon" aria-hidden="true">
          {state === 'copied' ? <Check size={16} /> : <Copy size={16} />}
        </span>
        <span>{state === 'copied' ? 'Copied' : state === 'failed' ? 'Select to copy' : 'Copy'}</span>
      </button>
      <span className="sr-only" aria-live="polite">
        {state === 'copied' ? 'Email address copied' : ''}
      </span>
    </p>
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
      <div className="contact-cta-container">
        <motion.p
          className="sh__eyebrow contact-cta-eyebrow"
          initial={{ opacity: 0, y: 16 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: EASE }}
        >
          <span className="sh__rule" aria-hidden="true" />
          <span className="sh__label">Let&apos;s Talk</span>
        </motion.p>

        {/* Editorial big type — the section's one visible heading */}
        <div className="contact-cta-type">
          <h2 id="contact-heading" className="contact-cta-heading" aria-label="Let's build something together">
            {LINES.map((line, i) => (
              <HeadingLine key={line} text={line} index={i} shown={isInView} progress={progress} />
            ))}
          </h2>

          {/* a span, so the lines stay the first and last <div> for their own styles */}
          {compact && (
            <span className="contact-cta-figure" aria-hidden="true">
              {/* Alive in place (BUG 12): he breathes and blinks only, no wave,
                  no cursor follow, no slide in; PaperCharacter draws nothing
                  while he is off screen or the tab is hidden, and stays calm
                  under reduced motion. */}
              <PaperCharacter idPrefix="contact-" crop="half" pose="idle" expression={SMILE} followCursor={false} />
            </span>
          )}
        </div>

        <motion.p
          className="contact-cta-lead"
          initial={{ opacity: 0, y: 16 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: EASE, delay: 0.4 }}
        >
          Open to technical art, 3D, game and web/app roles. Email reaches me fastest.
        </motion.p>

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
              rel={href.startsWith('mailto') ? undefined : 'noopener noreferrer'}
              className={buttonClass({ variant, size: 'lg', className: 'cta-action' })}
              onPointerEnter={point}
              onPointerLeave={unpoint}
              onFocus={point}
              onBlur={unpoint}
            >
              <span className="btn__icon" aria-hidden="true">
                <Icon size={18} />
              </span>
              <span className="btn__label">{label}</span>
            </a>
          ))}
        </motion.div>

        <CopyEmail />
      </div>

      {/* Background glow */}
      <div className="contact-cta-glow" aria-hidden />
    </section>
  );
}

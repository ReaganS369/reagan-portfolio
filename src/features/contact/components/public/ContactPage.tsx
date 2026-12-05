/** @format */

'use client';

import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, MapPin, Clock3, Send, CheckCircle2, AlertCircle } from 'lucide-react';

import { getSocialLinks, type SocialLink } from '@/src/features/social-links/api/social-links';
import { Button } from '@/src/components/ui/Button';
import { AVAILABILITY, CONTACT_EMAIL } from '@/src/config/site';
import { createContactSubmission } from '../../api/contactSubmissions';
import './contact.css';
import { EASE } from '@/src/lib/motion';
import { getV2Asset } from '@/src/config/v2Assets';
import { SlotImage } from '@/src/components/media/SlotImage';

const DOOR = getV2Asset('comms-door-detail');

const LIMITS = { name: 120, email: 254, project: 160, message: 4000 } as const;
const COOLDOWN_MS = 30_000;
const COOLDOWN_KEY = 'rs-contact-last-sent';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const EMPTY_FORM = { name: '', email: '', project: '', message: '' };
type Field = keyof typeof EMPTY_FORM;
type Errors = Partial<Record<Field, string>>;

// Opacity + position only (no blur filter): cheap, and fine with reduced motion
// because MotionConfig at the root shortens it to a fade.
const rise = {
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0 },
};

function validate(f: typeof EMPTY_FORM): Errors {
  const e: Errors = {};
  if (!f.name.trim()) e.name = 'Add your name so I know who’s writing.';
  if (!f.email.trim()) e.email = 'Add your email so I can reply.';
  else if (!EMAIL_RE.test(f.email.trim())) e.email = 'That email doesn’t look right — check for a typo.';
  if (!f.message.trim()) e.message = 'Tell me a little about what you have in mind.';
  else if (f.message.trim().length < 10) e.message = 'A few more words, please.';
  return e;
}

export function ContactPage() {
  const id = useId();
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<'idle' | 'pending' | 'success' | 'error' | 'cooldown'>('idle');
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    let active = true;
    getSocialLinks()
      .then((links) => {
        if (active) setSocialLinks(links);
      })
      .catch(() => {
        /* the card simply shows no extra links */
      });
    return () => {
      active = false;
    };
  }, []);

  function updateField(field: Field, value: string) {
    if (status !== 'pending') setStatus('idle');
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (status === 'pending') return;

    const found = validate(form);
    setErrors(found);
    const first = (['name', 'email', 'message'] as const).find((f) => found[f]);
    if (first) {
      (first === 'name' ? nameRef : first === 'email' ? emailRef : messageRef).current?.focus();
      return;
    }

    // Bots fill hidden fields; people never see it. Pretend it worked.
    if (honeypot) {
      setStatus('success');
      setForm(EMPTY_FORM);
      return;
    }

    // One message every 30 seconds from this browser.
    try {
      const last = Number(sessionStorage.getItem(COOLDOWN_KEY) || 0);
      if (Date.now() - last < COOLDOWN_MS) {
        setStatus('cooldown');
        return;
      }
    } catch {
      /* storage off: no client cooldown, the database still checks lengths */
    }

    setStatus('pending');
    try {
      await createContactSubmission({
        name: form.name.trim().slice(0, LIMITS.name),
        email: form.email.trim().slice(0, LIMITS.email),
        project: form.project.trim().slice(0, LIMITS.project) || null,
        message: form.message.trim().slice(0, LIMITS.message),
      });
      try {
        sessionStorage.setItem(COOLDOWN_KEY, String(Date.now()));
      } catch {
        /* ignore */
      }
      setStatus('success');
      setForm(EMPTY_FORM);
    } catch {
      setStatus('error'); // the form keeps everything they typed
    }
  }

  const describedBy = (f: Field) => (errors[f] ? `${id}-${f}-err` : undefined);

  return (
    <section className="contact-section" aria-labelledby={`${id}-title`}>
      <div className="contact-container">
        <div className="contact-top">
          <div className="contact-left">
            <motion.p className="section-label" {...rise} transition={{ duration: 0.7, delay: 0.1, ease: EASE }}>
              WHERE CONNECTIONS BEGIN
            </motion.p>

            <motion.h1 id={`${id}-title`} {...rise} transition={{ duration: 0.9, delay: 0.2, ease: EASE }}>
              Let&apos;s build
              <br />
              something
              <br />
              <em className="contact-accent">worth remembering.</em>
            </motion.h1>

            <motion.p {...rise} transition={{ duration: 0.9, delay: 0.35, ease: EASE }}>
              Whether you need a technical artist, a game developer or an XR creator — or simply want to
              collaborate — I&apos;d love to hear about your next project.
            </motion.p>
          </div>

          <motion.aside
            className="contact-card"
            aria-labelledby={`${id}-card`}
            {...rise}
            transition={{ duration: 0.9, delay: 0.3, ease: EASE }}
          >
            {/* Quiet visual accent: warm doorway light in the card's corner */}
            {DOOR && (
              <span className="contact-card__door" aria-hidden="true">
                <SlotImage src={DOOR.src} alt="" fill sizes="240px" />
              </span>
            )}
            <h2 id={`${id}-card`}>CONTACT CARD</h2>

            <div className="info">
              <div>
                <Mail size={18} aria-hidden="true" />
                <div>
                  <span>Email</span>
                  <p>
                    <a href={`mailto:${CONTACT_EMAIL}`} className="contact-mail-link">
                      {CONTACT_EMAIL}
                    </a>
                  </p>
                </div>
              </div>

              <div>
                <Clock3 size={18} aria-hidden="true" />
                <div>
                  <span>Status</span>
                  <p>
                    <span className="contact-pulse" aria-hidden />
                    {AVAILABILITY}
                  </p>
                </div>
              </div>

              <div>
                <MapPin size={18} aria-hidden="true" />
                <div>
                  <span>Location</span>
                  <p>Manipur, India</p>
                </div>
              </div>
            </div>

            {socialLinks.length > 0 && (
              <div className="socials">
                {socialLinks.map((link) => (
                  <a key={link.id} href={link.url} target="_blank" rel="noopener noreferrer">
                    {link.platform}
                  </a>
                ))}
              </div>
            )}
          </motion.aside>
        </div>

        <motion.form
          className="contact-form"
          onSubmit={handleSubmit}
          noValidate
          aria-label="Send me a message"
          {...rise}
          transition={{ duration: 0.9, delay: 0.45, ease: EASE }}
        >
          <div className="contact-form__row">
            <div className="contact-field">
              <label htmlFor={`${id}-name`}>Name</label>
              <input
                ref={nameRef}
                id={`${id}-name`}
                type="text"
                autoComplete="name"
                maxLength={LIMITS.name}
                value={form.name}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={describedBy('name')}
                onChange={(e) => updateField('name', e.target.value)}
              />
              {errors.name && (
                <p className="contact-field__error" id={`${id}-name-err`}>
                  {errors.name}
                </p>
              )}
            </div>

            <div className="contact-field">
              <label htmlFor={`${id}-email`}>Email</label>
              <input
                ref={emailRef}
                id={`${id}-email`}
                type="email"
                autoComplete="email"
                inputMode="email"
                maxLength={LIMITS.email}
                value={form.email}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={describedBy('email')}
                onChange={(e) => updateField('email', e.target.value)}
              />
              {errors.email && (
                <p className="contact-field__error" id={`${id}-email-err`}>
                  {errors.email}
                </p>
              )}
            </div>
          </div>

          <div className="contact-field">
            <label htmlFor={`${id}-project`}>
              Project or company <span className="contact-field__opt">(optional)</span>
            </label>
            <input
              id={`${id}-project`}
              type="text"
              autoComplete="organization"
              maxLength={LIMITS.project}
              value={form.project}
              onChange={(e) => updateField('project', e.target.value)}
            />
          </div>

          <div className="contact-field">
            <label htmlFor={`${id}-message`}>Message</label>
            <textarea
              ref={messageRef}
              id={`${id}-message`}
              rows={7}
              maxLength={LIMITS.message}
              value={form.message}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={[describedBy('message'), `${id}-count`].filter(Boolean).join(' ')}
              onChange={(e) => updateField('message', e.target.value)}
            />
            <div className="contact-field__meta">
              {errors.message ? (
                <p className="contact-field__error" id={`${id}-message-err`}>
                  {errors.message}
                </p>
              ) : (
                <span />
              )}
              <span className="contact-field__count" id={`${id}-count`}>
                {form.message.length}/{LIMITS.message}
              </span>
            </div>
          </div>

          {/* Honeypot: hidden from people and assistive tech */}
          <div className="contact-hp" aria-hidden="true">
            <label htmlFor={`${id}-website`}>Website</label>
            <input
              id={`${id}-website`}
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          <Button type="submit" variant="primary" size="lg" icon={<Send />} disabled={status === 'pending'} className="contact-send">
            {status === 'pending' ? 'Sending…' : 'Send Message'}
          </Button>

          <div aria-live="polite" className="contact-form__live">
            <AnimatePresence>
              {status === 'success' && (
                <motion.p
                  key="ok"
                  className="contact-form__status contact-form__status--success"
                  role="status"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4, ease: EASE }}
                >
                  <CheckCircle2 size={16} aria-hidden="true" />
                  Thanks — I&apos;ll reply within two days.
                </motion.p>
              )}
              {status === 'error' && (
                <motion.p
                  key="err"
                  className="contact-form__status contact-form__status--error"
                  role="alert"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4, ease: EASE }}
                >
                  <AlertCircle size={16} aria-hidden="true" />
                  <span>
                    Something went wrong sending that. Email me directly at{' '}
                    <a href={`mailto:${CONTACT_EMAIL}`} className="contact-mail-link">
                      {CONTACT_EMAIL}
                    </a>
                    .
                  </span>
                </motion.p>
              )}
              {status === 'cooldown' && (
                <motion.p
                  key="wait"
                  className="contact-form__status contact-form__status--error"
                  role="status"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4, ease: EASE }}
                >
                  <AlertCircle size={16} aria-hidden="true" />
                  Your last message just went out — give it half a minute before sending another.
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </motion.form>
      </div>
    </section>
  );
}

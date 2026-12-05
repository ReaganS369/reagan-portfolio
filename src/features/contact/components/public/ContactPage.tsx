/** @format */

'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, MapPin, Clock3, Send, CheckCircle2, AlertCircle } from 'lucide-react';

import { getSocialLinks, type SocialLink } from '@/src/features/social-links/api/social-links';
import { createContactSubmission } from '../../api/contactSubmissions';
import './contact.css';

const EASE = [0.22, 1, 0.36, 1] as [number, number, number, number];

const EMPTY_FORM = { name: '', email: '', project: '', message: '' };

const rise = {
  initial: { opacity: 0, y: 32, filter: 'blur(8px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
};

export function ContactPage() {
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState<'idle' | 'pending' | 'success' | 'error'>('idle');

  useEffect(() => {
    let active = true;
    getSocialLinks()
      .then((links) => {
        if (active) setSocialLinks(links);
      })
      .catch(console.error);
    return () => {
      active = false;
    };
  }, []);

  function updateField(field: keyof typeof EMPTY_FORM, value: string) {
    if (status === 'success' || status === 'error') setStatus('idle');
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const name = form.name.trim();
    const email = form.email.trim();
    const project = form.project.trim();
    const message = form.message.trim();
    if (!name || !email || !message) {
      setStatus('error');
      return;
    }

    setStatus('pending');
    try {
      await createContactSubmission({
        name,
        email,
        project: project || null,
        message,
      });
      setStatus('success');
      setForm(EMPTY_FORM);
    } catch (err) {
      console.error(err);
      setStatus('error');
    }
  }

  return (
    <section className="contact-section">
      <div className="contact-container">
        {/* The pinned nav's RS monogram is the way home now. */}

        <div className="contact-top">
          <div className="contact-left">
            <motion.span
              className="section-label"
              {...rise}
              transition={{ duration: 0.7, delay: 0.1, ease: EASE }}
            >
              WHERE CONNECTIONS BEGIN
            </motion.span>

            <motion.h2 {...rise} transition={{ duration: 0.9, delay: 0.2, ease: EASE }}>
              Let&apos;s build
              <br />
              something
              <br />
              <em className="contact-accent">worth remembering.</em>
            </motion.h2>

            <motion.p {...rise} transition={{ duration: 0.9, delay: 0.35, ease: EASE }}>
              Whether you&apos;re looking for a Game Designer, Technical Artist, 3D
              Generalist, or simply want to collaborate, I&apos;d love to hear about
              your next project.
            </motion.p>
          </div>

          <motion.div
            className="contact-card"
            {...rise}
            transition={{ duration: 0.9, delay: 0.3, ease: EASE }}
          >
            <h4>CONTACT CARD</h4>

            <div className="info">
              <div>
                <Mail size={18} />
                <div>
                  <span>Email</span>
                  <p>
                    <a href="mailto:reagan.gamedesign@gmail.com" className="contact-mail-link">
                      reagan.gamedesign@gmail.com
                    </a>
                  </p>
                </div>
              </div>

              <div>
                <Clock3 size={18} />
                <div>
                  <span>Status</span>
                  <p>
                    <span className="contact-pulse" aria-hidden />
                    Available for Work
                  </p>
                </div>
              </div>

              <div>
                <MapPin size={18} />
                <div>
                  <span>Location</span>
                  <p>Manipur, India</p>
                </div>
              </div>
            </div>

            {socialLinks.length > 0 && (
              <div className="socials">
                {socialLinks.map((link) => (
                  <a key={link.id} href={link.url} target="_blank" rel="noreferrer">
                    {link.platform}
                  </a>
                ))}
              </div>
            )}
          </motion.div>
        </div>

        <motion.form
          className="contact-form"
          onSubmit={handleSubmit}
          {...rise}
          transition={{ duration: 0.9, delay: 0.45, ease: EASE }}
        >
          <div className="contact-form__row">
            <input
              type="text"
              placeholder="Your Name"
              aria-label="Your Name"
              required
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
            />

            <input
              type="email"
              placeholder="Email Address"
              aria-label="Email Address"
              required
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
            />
          </div>

          <input
            type="text"
            placeholder="Project / Company"
            aria-label="Project or Company"
            value={form.project}
            onChange={(e) => updateField('project', e.target.value)}
          />

          <textarea
            rows={7}
            placeholder="Tell me about your project..."
            aria-label="Message"
            required
            value={form.message}
            onChange={(e) => updateField('message', e.target.value)}
          />

          <button type="submit" className="send-btn" disabled={status === 'pending'}>
            <Send size={18} />
            <span>{status === 'pending' ? 'Sending…' : 'Send Message'}</span>
          </button>

          <AnimatePresence>
            {status === 'success' && (
              <motion.p
                className="contact-form__status contact-form__status--success"
                role="status"
                aria-live="polite"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4, ease: EASE }}
              >
                <CheckCircle2 size={16} />
                Thanks — I&apos;ll get back to you soon.
              </motion.p>
            )}
            {status === 'error' && (
              <motion.p
                className="contact-form__status contact-form__status--error"
                role="alert"
                aria-live="assertive"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4, ease: EASE }}
              >
                <AlertCircle size={16} />
                Please fill in your name, email, and message and try again.
              </motion.p>
            )}
          </AnimatePresence>
        </motion.form>
      </div>
    </section>
  );
}

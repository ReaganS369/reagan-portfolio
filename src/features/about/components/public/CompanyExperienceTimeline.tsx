/** @format */

'use client';

import { useRef } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import { Briefcase, GraduationCap, MapPin, type LucideIcon } from 'lucide-react';
import { COMPANY_WORKS } from '@/src/features/featured-work/data/projectsData';
import { SectionHead } from '@/src/components/site/SectionHead';
import '../../styles/origin-page.css';
import { reveal } from './originMotion';
import '../../styles/experience-timeline.css';

interface ExperienceItem {
  title: string;
  subtitle?: string;
  description?: string;
  metric?: string;
  tags?: string[];
}

/** One row of the track — a role or the degree, normalised to the same shape. */
interface ExperienceEntry {
  id: string;
  icon: LucideIcon;
  badge: string;
  period: string;
  title: string;
  role: string;
  place: string;
  summary: string;
  stat?: { label: string; value: string };
  items: ExperienceItem[];
  stack?: string[];
}

const WORK_ENTRIES: ExperienceEntry[] = COMPANY_WORKS.map((work) => ({
  id: work.id,
  icon: Briefcase,
  badge: work.badge,
  period: work.period,
  title: work.company,
  role: work.role,
  place: [work.location, work.employmentType].filter(Boolean).join(' · '),
  summary: work.description,
  stat: work.scaleMetric,
  items: work.deliverables.map((deliverable) => ({
    title: deliverable.title,
    subtitle: deliverable.subtitle,
    description: deliverable.description,
    metric: deliverable.metrics,
    tags: deliverable.tags,
  })),
  stack: work.technologies,
}));

const EDUCATION_ENTRY: ExperienceEntry = {
  id: 'mtu',
  icon: GraduationCap,
  badge: 'GRADUATION',
  period: '2020 — 2024',
  title: 'Manipur Technical University',
  role: 'Bachelor of Technology in Computer Science & Engineering',
  place: 'Imphal, Manipur, India',
  summary:
    'Built foundational expertise across software engineering, computer graphics, distributed systems, and real-time multiplayer networking. Developed KingSummon (2D top-down strategy multiplayer game) as the B.Tech final-year capstone project.',
  items: [
    {
      title: 'Capstone: KingSummon',
      subtitle: 'B.Tech Final-Year Project',
      description: '2D top-down multiplayer strategy game built in Unity C#.',
      tags: ['Unity', 'C#', 'Multiplayer'],
    },
    {
      title: 'Core Coursework',
      subtitle: 'Computer Science & Engineering',
      tags: ['Computer Graphics', 'Algorithms', 'Distributed Networking', 'Software Engineering'],
    },
  ],
};

const ENTRIES: ExperienceEntry[] = [...WORK_ENTRIES, EDUCATION_ENTRY];

export function CompanyExperienceTimeline() {
  const trackRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start 0.8', 'end 0.55'],
  });
  const spineScale = useSpring(scrollYProgress, { stiffness: 100, damping: 26 });

  return (
    <section id="experience" className="op-section experience">
      <SectionHead
        index="04"
        eyebrow="Professional Track"
        title="Experience & Company Systems"
        lead="Detailed technical breakdowns, scale metrics, and production architectures developed across industry roles and engineering milestones."
        variant="rule"
        reveal
      />

      <div className="experience-track" ref={trackRef}>
        <div className="experience-spine" aria-hidden="true">
          <motion.div className="experience-spine__fill" style={{ scaleY: spineScale }} />
        </div>

        {ENTRIES.map((entry) => {
          const Icon = entry.icon;
          return (
            <motion.article key={entry.id} className="experience-entry" {...reveal()}>
              <span className="experience-node" aria-hidden="true">
                <Icon size={15} strokeWidth={1.9} />
              </span>

              {/* Who / when / where — pinned while its deliverables scroll past */}
              <div className="experience-entry__aside">
                <div className="experience-entry__meta">
                  <span className="op-badge">{entry.badge}</span>
                  <span className="experience-entry__period">{entry.period}</span>
                </div>

                <h3 className="experience-entry__title">{entry.title}</h3>
                <p className="experience-entry__role">{entry.role}</p>

                <p className="experience-entry__place">
                  <MapPin size={13} strokeWidth={2} aria-hidden />
                  {entry.place}
                </p>

                <p className="experience-entry__summary">{entry.summary}</p>

                {entry.stat && (
                  <div className="experience-entry__stat">
                    <span className="experience-entry__stat-label">{entry.stat.label}</span>
                    <span className="experience-entry__stat-value">{entry.stat.value}</span>
                  </div>
                )}
              </div>

              <div className="experience-entry__main">
                <ul className="experience-items">
                  {entry.items.map((item) => (
                    <li key={item.title} className="op-card experience-item">
                      <h4 className="experience-item__title">{item.title}</h4>
                      {item.subtitle && (
                        <span className="experience-item__sub">{item.subtitle}</span>
                      )}
                      {item.description && (
                        <p className="experience-item__desc">{item.description}</p>
                      )}
                      {item.tags && item.tags.length > 0 && (
                        <ul className="op-tags op-tags--sm experience-item__tags">
                          {item.tags.map((tag) => (
                            <li key={tag} className="op-tag">
                              {tag}
                            </li>
                          ))}
                        </ul>
                      )}
                      {item.metric && (
                        <div className="experience-item__foot">
                          <span className="experience-item__foot-label">Output</span>
                          <span className="experience-item__metric">{item.metric}</span>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>

                {entry.stack && entry.stack.length > 0 && (
                  <div className="experience-stack">
                    <span className="experience-stack__label">Stack</span>
                    <ul className="op-tags">
                      {entry.stack.map((tech) => (
                        <li key={tech} className="op-tag">
                          {tech}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}

/** @format */

'use client';

import { useRef } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import { COMPANY_WORKS } from '@/src/features/featured-work/data/projectsData';
import { GraduationCap, Briefcase, Sparkles } from 'lucide-react';
import '../../styles/experience-timeline.css';

const EASE = [0.22, 1, 0.36, 1] as [number, number, number, number];

const ENTRANCE = {
  initial: { opacity: 0, y: 32, filter: 'blur(6px)' },
  whileInView: { opacity: 1, y: 0, filter: 'blur(0px)' },
  viewport: { once: true, margin: '-60px' } as const,
};

const EDUCATION_ENTRY = {
  id: 'mtu',
  degree: 'Bachelor of Technology in Computer Science & Engineering',
  institution: 'Manipur Technical University',
  period: '2020 — 2024',
  location: 'Imphal, Manipur, India',
  badge: 'GRADUATION',
  description: 'Built foundational expertise across software engineering, computer graphics, distributed systems, and real-time multiplayer networking. Developed KingSummon (2D top-down strategy multiplayer game) as the B.Tech final-year capstone project.',
  highlights: [
    'Capstone: KingSummon (2D Top-Down Multiplayer Strategy Game in Unity C#)',
    'Coursework: Computer Graphics, Algorithms, Distributed Networking, Software Engineering'
  ]
};

export function CompanyExperienceTimeline() {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.8', 'end 0.5'],
  });

  const spineScale = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 26,
  });

  return (
    <section id="experience" className="experience-timeline-container" ref={containerRef}>
      <div className="experience-section-header">
        <span className="experience-section-eyebrow">Professional Track</span>
        <h2 className="experience-section-title">Experience & Company Systems</h2>
        <p className="experience-section-sub">
          Detailed technical breakdowns, scale metrics, and production architectures developed across industry roles and engineering milestones.
        </p>
      </div>

      <div className="experience-timeline">
        {/* Animated Scroll Spine */}
        <div className="experience-spine" aria-hidden="true">
          <motion.div 
            className="experience-spine__fill" 
            style={{ scaleY: spineScale }} 
          />
        </div>

        {/* 1. Professional Company Experience Nodes */}
        {COMPANY_WORKS.map((work, idx) => (
          <motion.div
            key={work.id}
            className="experience-entry"
            {...ENTRANCE}
            transition={{ duration: 0.65, delay: idx * 0.08, ease: EASE }}
          >
            <div className="experience-node-dot" aria-hidden="true" />

            <article className="experience-card">
              {/* Header */}
              <div className="experience-card__header">
                <div className="experience-card__title-group">
                  <div className="experience-card__meta-row">
                    <span className="experience-badge">{work.badge}</span>
                    <span className="experience-period">{work.period}</span>
                    <span className="experience-location">· {work.location}</span>
                  </div>
                  <h3 className="experience-company-name">{work.company}</h3>
                  <p className="experience-role-title">{work.role}</p>
                </div>

                <div className="experience-scale-badge">
                  <span className="experience-scale-label">{work.scaleMetric.label}</span>
                  <span className="experience-scale-val">{work.scaleMetric.value}</span>
                </div>
              </div>

              {/* Summary */}
              <p className="experience-summary">{work.description}</p>

              {/* Deep-Dive Deliverables Grid */}
              <div className="experience-deliverables-grid">
                {work.deliverables.map((deliv, dIdx) => (
                  <div key={dIdx} className="experience-deliverable-card">
                    <div className="experience-deliv-header">
                      <h4 className="experience-deliv-title">{deliv.title}</h4>
                      {deliv.metrics && (
                        <span className="experience-deliv-metric">{deliv.metrics}</span>
                      )}
                    </div>
                    <span className="experience-deliv-sub">{deliv.subtitle}</span>
                    <p className="experience-deliv-desc">{deliv.description}</p>
                    
                    {deliv.tags && (
                      <div className="experience-deliv-tags">
                        {deliv.tags.map((t) => (
                          <span key={t} className="experience-deliv-tag">
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Technologies Row */}
              <div className="experience-tech-row">
                <span className="experience-tech-label">Technologies:</span>
                {work.technologies.map((tech) => (
                  <span key={tech} className="experience-tech-pill">
                    {tech}
                  </span>
                ))}
              </div>
            </article>
          </motion.div>
        ))}

        {/* 2. Education Node */}
        <motion.div
          className="experience-entry"
          {...ENTRANCE}
          transition={{ duration: 0.65, delay: 0.28, ease: EASE }}
        >
          <div className="experience-node-dot" aria-hidden="true" />

          <article className="experience-card">
            <div className="experience-card__header">
              <div className="experience-card__title-group">
                <div className="experience-card__meta-row">
                  <span className="experience-badge">{EDUCATION_ENTRY.badge}</span>
                  <span className="experience-period">{EDUCATION_ENTRY.period}</span>
                  <span className="experience-location">· {EDUCATION_ENTRY.location}</span>
                </div>
                <h3 className="experience-company-name">{EDUCATION_ENTRY.institution}</h3>
                <p className="experience-role-title">{EDUCATION_ENTRY.degree}</p>
              </div>
            </div>

            <p className="experience-summary">{EDUCATION_ENTRY.description}</p>

            <div className="experience-deliverables-grid">
              {EDUCATION_ENTRY.highlights.map((highlight, hIdx) => (
                <div key={hIdx} className="experience-deliverable-card">
                  <div className="flex items-center gap-2">
                    <GraduationCap size={15} className="text-[#f58a1f]" />
                    <span className="experience-deliv-desc font-medium text-white">{highlight}</span>
                  </div>
                </div>
              ))}
            </div>
          </article>
        </motion.div>
      </div>
    </section>
  );
}

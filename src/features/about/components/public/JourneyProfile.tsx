/** @format */

'use client';

import { motion } from 'motion/react';
import type { JourneyMilestone } from '../../constants/journey';

const EASE = [0.22, 1, 0.36, 1] as [number, number, number, number];

/** Bars are drawn on a 0–10 track, matching JourneySkill.level. */
const SCALE = 10;

const WORD_DURATION = 0.24;
const WORD_STEP = 0.048;
const SECTION_GAP = 0.12;

interface JourneyProfileProps {
  milestone: JourneyMilestone;
}

/**
 * Everything below the chapter's year and title, revealed on hover.
 * Each text block enters sequentially: the next text comes only after the
 * previous text has finished its reveal.
 */
export function JourneyProfile({ milestone }: JourneyProfileProps) {
  const { subtitle, description, projectCount, skillCategories, tags } =
    milestone;

  const categories = skillCategories.filter((c) => c.skills.length > 0);

  const subtitleWords = subtitle ? subtitle.split(/\s+/).filter(Boolean) : [];
  const descWords = description ? description.split(/\s+/).filter(Boolean) : [];

  // Track timeline: each text block starts strictly AFTER the previous one finishes.
  let currentTime = 0.06;

  // 1. First text: Subtitle & Project Count
  const metaStartTime = currentTime;
  const metaWordCount = subtitleWords.length + (projectCount !== null ? 2 : 0);
  if (metaWordCount > 0) {
    currentTime =
      metaStartTime + (metaWordCount - 1) * WORD_STEP + WORD_DURATION + SECTION_GAP;
  }

  // 2. Next text: Description (starts only after the first text is completely done)
  const descStartTime = currentTime;
  if (descWords.length > 0) {
    currentTime =
      descStartTime + (descWords.length - 1) * WORD_STEP + WORD_DURATION + SECTION_GAP;
  }

  // 3. Next text: Skills & Categories (starts only after description is completely done)
  const skillsStartTime = currentTime;
  let totalSkillItems = 0;
  categories.forEach((cat) => {
    totalSkillItems += 1; // Category heading
    totalSkillItems += cat.skills.length; // Each skill row
  });
  if (totalSkillItems > 0) {
    currentTime = skillsStartTime + totalSkillItems * 0.09 + 0.45 + SECTION_GAP;
  }

  // 4. Final text: Tags (starts only after skills are completely done)
  const tagsStartTime = currentTime;

  // Helper for word entrance with alternating odd/even vertical nudge
  const getWordMotion = (delay: number, altIndex: number) => ({
    initial: {
      opacity: 0,
      y: altIndex % 2 === 0 ? -12 : 12,
    },
    animate: {
      opacity: 1,
      y: 0,
      transition: {
        duration: WORD_DURATION,
        ease: EASE,
        delay,
      },
    },
    exit: {
      opacity: 0,
      y: altIndex % 2 === 0 ? -6 : 6,
      transition: {
        duration: 0.12,
        ease: EASE,
      },
    },
  });

  return (
    <div className="jp">
      {(subtitleWords.length > 0 || projectCount !== null) && (
        <div className="jp__meta">
          {subtitleWords.length > 0 && (
            <span className="jp__subtitle">
              {subtitleWords.map((word, i) => (
                <motion.span
                  key={`sub-${i}`}
                  className="jp__word"
                  {...getWordMotion(metaStartTime + i * WORD_STEP, i)}
                >
                  {word}
                </motion.span>
              ))}
            </span>
          )}
          {projectCount !== null && (
            <span className="jp__count">
              <motion.span
                className="jp__word"
                {...getWordMotion(
                  metaStartTime + subtitleWords.length * WORD_STEP,
                  subtitleWords.length,
                )}
              >
                {projectCount}
              </motion.span>
              <motion.span
                className="jp__word"
                {...getWordMotion(
                  metaStartTime + (subtitleWords.length + 1) * WORD_STEP,
                  subtitleWords.length + 1,
                )}
              >
                projects
              </motion.span>
            </span>
          )}
        </div>
      )}

      {descWords.length > 0 && (
        <p className="jp__desc">
          {descWords.map((word, i) => (
            <motion.span
              key={`desc-${i}`}
              className="jp__word"
              {...getWordMotion(descStartTime + i * WORD_STEP, i)}
            >
              {word}
            </motion.span>
          ))}
        </p>
      )}

      {categories.length > 0 && (
        <div className="jp__grid">
          {(() => {
            let skillOffset = 0;
            return categories.map((category) => {
              const catDelay = skillsStartTime + skillOffset++ * 0.09;
              return (
                <div key={category.name} className="jp__cat">
                  <motion.span
                    className="jp__cat-name"
                    {...getWordMotion(catDelay, 0)}
                  >
                    {category.name}
                  </motion.span>
                  <ul className="jp__skills">
                    {category.skills.map((skill, si) => {
                      const skillDelay = skillsStartTime + skillOffset++ * 0.09;
                      const pct = Math.max(
                        0,
                        Math.min(100, (skill.level / SCALE) * 100),
                      );
                      return (
                        <motion.li
                          key={skill.name}
                          className="jp__skill"
                          {...getWordMotion(skillDelay, si + 1)}
                        >
                          <span className="jp__skill-name">{skill.name}</span>
                          <span
                            className="jp__track"
                            role="img"
                            aria-label={`${skill.name}: ${skill.level} out of ${SCALE}`}
                          >
                            <motion.span
                              className="jp__fill"
                              initial={{ transform: 'scaleX(0)' }}
                              animate={{ transform: 'scaleX(1)' }}
                              transition={{
                                duration: 0.55,
                                ease: EASE,
                                delay: skillDelay + 0.06,
                              }}
                              style={{ width: `${pct}%` }}
                            />
                          </span>
                        </motion.li>
                      );
                    })}
                  </ul>
                </div>
              );
            });
          })()}
        </div>
      )}

      {tags.length > 0 && (
        <div className="jp__tags">
          {tags.map((tag, i) => (
            <motion.span
              key={tag}
              className="jp__tag"
              {...getWordMotion(tagsStartTime + i * 0.08, i)}
            >
              {tag}
            </motion.span>
          ))}
        </div>
      )}
    </div>
  );
}

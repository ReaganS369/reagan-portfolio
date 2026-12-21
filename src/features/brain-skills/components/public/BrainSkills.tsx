/** @format */

'use client';

import { levelHasRatings } from '@/src/features/brain-skills/lib/allocateRegions';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import { SectionHead } from '@/src/components/site/SectionHead';
import { Button } from '@/src/components/ui/Button';
import { ArrowRight } from 'lucide-react';
import { setCharacterCue } from '@/src/features/paper-character/stage';
import type { SkillTreeNode } from '@/src/features/skills/lib/tree';
import { useKeyboardCarry } from '../../hooks/useKeyboardCarry';
import { useMindExplorer } from '../../hooks/useMindExplorer';
import { useSkillMind } from '../../hooks/useSkillMind';
import { BrainMap } from '../explorer/BrainMap';
import { MindTrail, RatingDots, ToolChip, describeNode, holdings, percent, plural } from '../explorer/MindParts';
import '../../styles/brain-explorer.css';
import '../../styles/brain-skills.css';
import { EASE } from '@/src/lib/motion';


/**
 * Homepage section 03, "How I Think": the paper-cut brain as a way into the
 * `skill_nodes` tree (edited in nngtw-admin), with the character beside it
 * thinking about whatever is in focus. He is the homepage's one fixed figure
 * (HomeCharacter); this section tells him what it has in focus through the
 * character stage and keeps the right-hand side of its layout free for him.
 *
 * Nothing about the hierarchy lives here. The top level's children claim the
 * hemispheres; stepping into one re-projects its children across the whole
 * brain. How much of the brain a skill takes is derived from its rating.
 */
export function BrainSkills() {
  const reduced = useReducedMotion() ?? false;

  const { status, index, retry } = useSkillMind();
  const [target, setTarget] = useState<string | null>(null);
  const { mind, bindArt, bindRoot } = useMindExplorer({ status, index, target, onTarget: setTarget });
  const { active, alloc, level, levelParent, selected } = mind;

  const [carryRef, carryKeys, carryPointer] = useKeyboardCarry(levelParent?.id ?? 'top', '.brain-row');

  const section = useRef<HTMLElement | null>(null);
  const attach = useCallback(
    (el: HTMLElement | null) => {
      section.current = el;
      bindRoot(el);
    },
    [bindRoot],
  );
  const seen = useInView(section, { once: true, margin: '-80px' });

  // What the character beside the section reacts to: where the focused node
  // is on screen, and a count that goes up on every dive.
  useEffect(() => {
    setCharacterCue('think', {
      lookAt: mind.focusId ? mind.focusPoint : null,
      aha: mind.dives,
    });
  }, [mind]);
  useEffect(() => () => setCharacterCue('think', null), []);

  const tagMeta = (node: SkillTreeNode) => {
    const stats = index?.statsById.get(node.id);
    if (stats?.tools) return plural(stats.tools, 'tool');
    return stats?.skills ? plural(stats.skills, 'skill') : null;
  };

  // The card under the brain: a region tapped once on a touch screen (with a
  // way inside), otherwise the picked leaf.
  const previewed = mind.previewId ? (level.find((n) => n.id === mind.previewId) ?? null) : null;
  const card = previewed ?? selected;
  const cardStats = card ? index?.statsById.get(card.id) : undefined;
  const cardTools = card ? (index?.toolsByNode.get(card.id) ?? []) : [];
  const cardHolds = previewed ? holdings(index, previewed) : null;
  const hint =
    status === 'loading'
      ? 'Loading the map…'
      : status === 'error'
        ? 'The skill map did not load.'
        : status === 'empty'
          ? 'No skills published yet.'
          : previewed
            ? `${previewed.name}. Tap it again to step inside.`
            : selected
            ? `One of ${plural(level.length, 'skill')} in ${levelParent?.name ?? 'the mind'}.`
            : !levelParent
              ? 'Point at a region to see what it holds. Pick it to step inside.'
              : level.some((n) => n.children.length > 0)
                ? `Inside ${levelParent.name}. Pick a region to go deeper.`
                : `Inside ${levelParent.name}. Pick a skill for its details.`;

  const fade = { duration: reduced ? 0 : 0.3, ease: EASE };

  return (
    <section className="brain-section mind-theme" ref={attach} aria-labelledby="skills-heading">
      <div className="section-heading-wrapper">
        <div className="heading-container">
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            animate={seen ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <SectionHead
              index="03"
              eyebrow="What I'm Made Of"
              title="How I Think"
              id="skills-heading"
            />
          </motion.div>
        </div>
      </div>

      <div className="brain-container">
        <motion.div
          className="brain-explorer"
          initial={{ opacity: 0, y: 24 }}
          animate={seen ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.2, duration: 0.8, ease: EASE }}
        >
          {/* ---------------- Brain ---------------- */}
          <div className="brain-explorer__stage">
            <BrainMap
              mind={mind}
              artRef={bindArt}
              label="Brain map of skills: each region is a skill area"
              tagMeta={tagMeta}
              describe={(node) => describeNode(mind, node)}
              message={
                status === 'loading' ? (
                  'Loading the map…'
                ) : status === 'empty' ? (
                  'No skills published yet.'
                ) : status === 'error' ? (
                  <>
                    The skill map did not load.
                    <button type="button" className="btn btn--secondary btn--md mind-retry" onClick={retry}>
                      Try again
                    </button>
                  </>
                ) : null
              }
            />
          </div>

          {/* ---------------- List, leaf card, way out to /stats ---------------- */}
          <div
            className="brain-explorer__panel"
            ref={carryRef}
            onKeyDownCapture={carryKeys}
            onPointerDownCapture={carryPointer}
          >
            <MindTrail mind={mind} />
            <p className="brain-hint" aria-live="polite">
              {hint}
            </p>

            <motion.ul
              key={levelParent?.id ?? 'top'}
              className={`brain-list${level.length > 7 ? ' brain-list--dense' : ''}${alloc.overflow.length > 0 ? ' brain-list--overflow' : ''}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: reduced ? 0 : 0.35, delay: reduced ? 0 : mind.move.duration * 0.4 }}
            >
              {level.map((node) => {
                const rated = levelHasRatings(level);
                const onMap = (alloc.regionsByNode.get(node.id)?.length ?? 0) > 0;
                const deeper = node.children.length > 0;
                const picked = node.id === selected?.id;
                return (
                  <li key={node.id}>
                    <button
                      type="button"
                      className={`brain-row${node.id === mind.focusId ? ' is-focus' : ''}${picked ? ' is-selected' : ''}${onMap ? '' : ' brain-row--off'}`}
                      aria-pressed={deeper ? undefined : picked}
                      onPointerEnter={() => mind.setHovered(node.id)}
                      onPointerLeave={() => mind.setHovered(null)}
                      onFocus={() => mind.setHovered(node.id)}
                      onBlur={() => mind.setHovered(null)}
                      onClick={() => mind.open(node)}
                    >
                      <span className="brain-row__dot" aria-hidden="true" />
                      <span className="brain-row__name">{node.name}</span>
                      {rated && <span className="brain-row__share">{percent(alloc.shareByNode.get(node.id) ?? 0)}</span>}
                      <span className="brain-row__go" aria-hidden="true">
                        {deeper ? '→' : ''}
                      </span>
                    </button>
                  </li>
                );
              })}
            </motion.ul>

            {alloc.overflow.length > 0 && (
              <p className="brain-note">
                {plural(alloc.overflow.length, 'skill')} with the lowest ratings {alloc.overflow.length === 1 ? 'is' : 'are'}{' '}
                listed here but not drawn on the brain.
              </p>
            )}

            <AnimatePresence mode="wait">
              {card && (
                <motion.article
                  key={card.id}
                  className="brain-card"
                  aria-label={`${card.name}: details`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4, transition: { duration: reduced ? 0 : 0.12 } }}
                  transition={fade}
                >
                  <header className="brain-card__head">
                    <h3 className="brain-card__name">{card.name}</h3>
                    <RatingDots rating={cardStats?.rating ?? null} derived={cardStats?.ratingDerived} showValue />
                  </header>
                  {(levelHasRatings(level) || cardHolds) && (
                    <p className="brain-card__place">
                      {[
                        levelHasRatings(level)
                          ? `${percent(alloc.shareByNode.get(card.id) ?? 0)} of ${levelParent?.name ?? 'the mind'}`
                          : null,
                        cardHolds,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  )}
                  {card.description && <p className="brain-card__body">{card.description}</p>}
                  {previewed ? (
                    <button type="button" className="btn btn--secondary btn--md brain-card__go" onClick={() => mind.open(previewed)}>
                      Step inside <ArrowRight aria-hidden="true" />
                    </button>
                  ) : cardTools.length > 0 ? (
                    <ul className="mind-chips" aria-label="Tools">
                      {cardTools.map((tool) => (
                        <ToolChip key={tool.id} tool={tool} />
                      ))}
                    </ul>
                  ) : (
                    !card.description && <p className="brain-card__none">No tools or notes listed for this one yet.</p>
                  )}
                </motion.article>
              )}
            </AnimatePresence>

            <Button
              variant="link"
              className="brain-more"
              href={active ? `/stats?node=${active.id}` : '/stats'}
              iconEnd={<ArrowRight />}
            >
              See the full breakdown
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/** @format */

'use client';

import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'motion/react';
import { COMPACT_LAYOUT_QUERY } from '@/src/lib/breakpoints';
import type { SkillTreeNode } from '@/src/features/skills/lib/tree';
import { BrainMap } from '@/src/features/brain-skills/components/explorer/BrainMap';
import { MindCharacter } from '@/src/features/brain-skills/components/explorer/MindCharacter';
import { MindTrail, describeNode, plural } from '@/src/features/brain-skills/components/explorer/MindParts';
import { useMediaQuery } from '@/src/hooks/useMediaQuery';
import { useMindExplorer } from '@/src/features/brain-skills/hooks/useMindExplorer';
import { useSkillMind } from '@/src/features/brain-skills/hooks/useSkillMind';
import type { MindSearchEntry } from '@/src/features/brain-skills/lib/mindIndex';
import { MindDetailPanel } from './MindDetailPanel';
import { MindSearch } from './MindSearch';
import '@/src/features/brain-skills/styles/brain-explorer.css';
import '../styles/skills-lab.css';
import { EASE } from '@/src/lib/motion';
import { getV2Asset } from '@/src/config/v2Assets';
import { SlotImage } from '@/src/components/media/SlotImage';

const MAP_FALLBACK = getV2Asset('stats-map-fallback');

const PARAM = 'node';

/** The address for a node (or for the top), keeping any other query parameters. */
function addressFor(id: string | null): string {
  const query = new URLSearchParams(window.location.search);
  if (id) query.set(PARAM, id);
  else query.delete(PARAM);
  const text = query.toString();
  return text ? `?${text}` : window.location.pathname;
}

/**
 * /stats, "Explore the mind": the same brain explorer as the homepage section,
 * with the whole skill tree behind it. The node in view lives in the address
 * (`?node=<id>`), so any level can be linked to and Back / Forward walk the
 * zooms. `window.history` is used directly: the Next router picks the change
 * up and `useSearchParams` follows, with no navigation or reload.
 */
export function SkillsLab() {
  const target = useSearchParams().get(PARAM);
  const compact = useMediaQuery(COMPACT_LAYOUT_QUERY, true);
  const { status, index, retry } = useSkillMind();
  const [foundTool, setFoundTool] = useState<string | null>(null);

  const goTo = useCallback((id: string | null) => {
    const current = new URLSearchParams(window.location.search).get(PARAM);
    if (id === current) return;
    window.history.pushState(null, '', addressFor(id));
  }, []);

  const { mind, bindArt, bindRoot } = useMindExplorer({ status, index, target, onTarget: goTo });

  // A link to a node that no longer exists opens at the top; tidy the address to match.
  useEffect(() => {
    if (index && target && !index.byId.has(target)) window.history.replaceState(null, '', addressFor(null));
  }, [index, target]);

  const tagMeta = (node: SkillTreeNode) => {
    const stats = index?.statsById.get(node.id);
    if (stats?.tools) return plural(stats.tools, 'tool');
    return stats?.skills ? plural(stats.skills, 'skill') : null;
  };

  const onFound = (entry: MindSearchEntry) => {
    setFoundTool(entry.toolId);
    goTo(entry.nodeId);
  };

  return (
    <section className="sl mind-theme" ref={bindRoot} aria-labelledby="sl-title">
      <div className="sl__layout">
        <div className="sl__main">
          <motion.header
            className="sl__intro"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE }}
          >
            <span className="sl__eyebrow">What I&apos;m Made Of</span>
            <h1 id="sl-title" className="sl__title">
              Explore the mind
            </h1>
            <p className="sl__sub">
              Every region of the brain is a piece of what I do. Point at one to see what it holds, pick it to step
              inside, or search for a skill or a tool by name.
            </p>
          </motion.header>

          <div className="sl__bar">
            <MindTrail mind={mind} />
            <MindSearch index={status === 'ready' ? index : null} onPick={onFound} />
          </div>

          <div className="sl__explorer">
            <div className="sl__stage">
              {/* A subdued drawing holds the map's footprint until the live
                  map is ready, then crossfades away. Decorative. */}
              {MAP_FALLBACK && (
                <div className={`sl__fallback${status === 'ready' ? ' is-done' : ''}`} aria-hidden="true">
                  <SlotImage src={MAP_FALLBACK.src} alt="" fill sizes="(max-width: 900px) 92vw, 760px" />
                </div>
              )}
              <BrainMap
                mind={mind}
                artRef={bindArt}
                label="Brain map of skills: each region is a skill area"
                tagMeta={tagMeta}
                describe={(node) => describeNode(mind, node)}
                message={
                  status === 'loading' ? (
                    'Loading the mind…'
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

            <MindDetailPanel mind={mind} highlightToolId={foundTool} />
          </div>
        </div>

        {!compact && (
          <div className="sl__side" aria-hidden="true">
            <motion.div
              className="sl__character"
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15, ease: EASE }}
            >
              <MindCharacter mind={mind} idPrefix="lab-" />
            </motion.div>
          </div>
        )}
      </div>
    </section>
  );
}

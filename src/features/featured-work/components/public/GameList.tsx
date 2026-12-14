/** @format */

'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { ArrowRight, Download, Gamepad2 } from 'lucide-react';
import type { ProjectItem } from '../../data/projectsData';
import { buildHref } from '../../lib/buildRoutes';
import { getGameCta, getGameFacts, getGamePoster, getGameSummary, isPortraitGame, loopKind } from '../../lib/gameMeta';
import { usePrefersReducedMotion } from '@/src/hooks/usePrefersReducedMotion';
import { FadeImage, TypographicCover } from '../project/media';
import '../../styles/game-list.css';

/**
 * /builds/game-development: one wide row per game. A real frame from the
 * game on one side (its gameplay loop plays on hover / focus, never under
 * reduced motion), the pitch and quick facts on the other. Rows alternate
 * sides on desktop and stack on phones. Never a generated `proj-*` slot:
 * a game with no real frame gets the typographic cover.
 * (Ported by hand from the unmerged commit 4bdb437.)
 */
function GameRow({ project, index }: { project: ProjectItem; index: number }) {
  const poster = getGamePoster(project);
  const portrait = isPortraitGame(project);
  const facts = getGameFacts(project).filter((f) => f.k !== 'Status');
  const cta = getGameCta(project);
  const reduced = usePrefersReducedMotion();
  const loop = project.gameplayLoop && loopKind(project.gameplayLoop) === 'video' ? project.gameplayLoop : null;
  const video = useRef<HTMLVideoElement>(null);
  const summary = getGameSummary(project);

  const start = () => {
    if (!reduced) video.current?.play().catch(() => undefined);
  };
  const stop = () => video.current?.pause();

  return (
    <li className={`gl-row${index % 2 ? ' gl-row--flip' : ''}`}>
      <Link href={buildHref(project)} className="gl-card" onPointerEnter={start} onPointerLeave={stop} onFocus={start} onBlur={stop}>
        <span className={`gl-media${!poster ? ' gl-media--cover' : portrait ? ' gl-media--portrait' : ''}`}>
          {poster ? (
            <>
              {portrait && (
                <span className="gl-media__backdrop" aria-hidden="true">
                  <FadeImage src={poster.src} alt="" sizes="240px" />
                </span>
              )}
              <span className="gl-media__frame">
                <FadeImage src={poster.src} alt="" sizes={portrait ? '260px' : '(max-width: 900px) 92vw, 760px'} fit="cover" />
                {loop && (
                  <video ref={video} className="gl-media__loop" src={loop.src} poster={loop.poster} muted loop playsInline preload="none" aria-hidden="true" />
                )}
              </span>
            </>
          ) : (
            <TypographicCover title={project.shortTitle ?? project.title} discipline="game" kicker={project.isCompanyWork ? 'Studio work' : 'Game'} />
          )}
        </span>

        <span className="gl-body">
          <span className="gl-kicker">
            <span className="gl-num">{String(index + 1).padStart(2, '0')}</span>
            <span className="gl-status">{project.statusBadge}</span>
          </span>
          <span className="gl-title">{project.title}</span>
          {summary && <span className="gl-summary">{summary}</span>}
          {facts.length > 0 && (
            <span className="gl-facts">
              {facts.map((f) => (
                <span key={f.k} className="gl-fact">
                  <span className="gl-fact__k">{f.k}</span>
                  <span className="gl-fact__v">{f.v}</span>
                </span>
              ))}
            </span>
          )}
          <span className="gl-foot">
            <span className="gl-open">
              {project.isCompanyWork ? 'Read the breakdown' : 'Open the build'} <ArrowRight size={16} aria-hidden="true" />
            </span>
            {cta && (cta.kind === 'download' || cta.kind === 'play' || cta.kind === 'store') && (
              <span className="gl-avail">
                {cta.kind === 'download' ? <Download size={14} aria-hidden="true" /> : <Gamepad2 size={14} aria-hidden="true" />}
                {cta.kind === 'download' ? 'Downloadable' : cta.kind === 'play' ? 'Playable in the browser' : 'On the store'}
              </span>
            )}
          </span>
        </span>
      </Link>
    </li>
  );
}

export function GameList({ projects }: { projects: ProjectItem[] }) {
  return (
    <ul className="gl">
      {projects.map((p, i) => (
        <GameRow key={p.slug} project={p} index={i} />
      ))}
    </ul>
  );
}

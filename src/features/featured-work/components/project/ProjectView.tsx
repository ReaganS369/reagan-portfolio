/** @format */

'use client';

import type { ProjectItem } from '../../data/projectsData';
import type { FrameStatus } from '../../lib/liveFrame';
import { ProjectShell } from './ProjectShell';
import { AppHero, hasAppHero } from './heroes';
import { AppTemplate, GameTemplate, GraphicTemplate, ThreeDTemplate } from './templates';

const TEMPLATE = {
  game: GameTemplate,
  '3d': ThreeDTemplate,
  app: AppTemplate,
  graphic: GraphicTemplate,
} as const;

/** One shell, one body per discipline. */
export function ProjectView({
  project,
  prev,
  next,
  related,
  frame = 'unknown',
}: {
  project: ProjectItem;
  prev: ProjectItem;
  next: ProjectItem;
  related: ProjectItem[];
  /** Whether the live site may be framed (checked on the server). */
  frame?: FrameStatus;
}) {
  const Body = TEMPLATE[project.discipline];
  // Web/app builds open on the real product. Games, 3D and graphic builds
  // keep the shell's default hero.
  const hero = project.discipline === 'app' && hasAppHero(project) ? <AppHero project={project} frame={frame} /> : undefined;
  return (
    <ProjectShell project={project} prev={prev} next={next} related={related} hero={hero}>
      <Body project={project} />
    </ProjectShell>
  );
}

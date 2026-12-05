/** @format */

'use client';

import type { ProjectItem } from '../../data/projectsData';
import { ProjectShell } from './ProjectShell';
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
}: {
  project: ProjectItem;
  prev: ProjectItem;
  next: ProjectItem;
  related: ProjectItem[];
}) {
  const Body = TEMPLATE[project.discipline];
  return (
    <ProjectShell project={project} prev={prev} next={next} related={related}>
      <Body project={project} />
    </ProjectShell>
  );
}

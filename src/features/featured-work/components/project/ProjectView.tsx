/** @format */

'use client';

import type { ProjectItem } from '../../data/projectsData';
import type { FrameStatus } from '../../lib/liveFrame';
import { ProjectShell } from './ProjectShell';
import { AppHero, hasAppHero } from './heroes';
import { GameBuildHero } from './gameHero';
import { AppTemplate, GameTemplate, GraphicTemplate, ThreeDTemplate } from './templates';
import { CompanyHero, CompanyTemplate, hasCompanyCase } from './companyCase';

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
  // Company case studies (SystemStar client work) share one body and a drawn hero.
  const company = hasCompanyCase(project);
  const Body = company ? CompanyTemplate : TEMPLATE[project.discipline];
  // Web/app builds open on the real product. Games get their own full hero
  // (title + gameplay side by side, like 3D). 3D and graphic builds keep the
  // shell's hero.
  const hero = company
    ? <CompanyHero project={project} />
    : project.discipline === 'app' && hasAppHero(project) ? <AppHero project={project} frame={frame} /> : undefined;
  const header = !company && project.discipline === 'game' && !project.modelUrl ? <GameBuildHero project={project} /> : undefined;
  return (
    <ProjectShell project={project} prev={prev} next={next} related={related} hero={hero} header={header}>
      <Body project={project} />
    </ProjectShell>
  );
}

/** @format */

import { notFound, permanentRedirect } from 'next/navigation';
import type { Metadata } from 'next';
import {
  ALL_PROJECTS,
  getProjectBySlug,
  getNextPrevProjects,
  getRelatedProjects,
  DISCIPLINE_LABEL,
} from '@/src/features/featured-work/data/projectsData';
import { pageMetadata } from '@/src/config/pageMeta';
import { getCategoryForDiscipline } from '@/src/features/featured-work/data/workCategories';
import { buildHref } from '@/src/features/featured-work/lib/buildRoutes';
import { ProjectView } from '@/src/features/featured-work/components/project/ProjectView';
import { HeartProjectView } from '@/src/features/featured-work/components/project/HeartProjectView';
import { getLiveLink } from '@/src/features/featured-work/lib/projectMedia';
import { checkFrame } from '@/src/features/featured-work/lib/liveFrame';
import { HomeFooter } from '@/src/components/home/HomeFooter';

interface PageProps {
  params: Promise<{ category: string; slug: string }>;
}

export async function generateStaticParams() {
  return ALL_PROJECTS.map((project) => ({
    category: getCategoryForDiscipline(project.discipline).slug,
    slug: project.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return { title: 'Project not found', robots: { index: false } };

  return pageMetadata({
    title: `${project.title} — ${DISCIPLINE_LABEL[project.discipline]}`,
    description: project.description,
    path: buildHref(project),
    // realMediaOnly builds skip their generated cover; the share card is the real thumbnail.
    ogSlot: project.brand && !project.realMediaOnly ? project.brand.boardSlot : project.realMediaOnly ? 'none' : `proj-${project.slug}-cover`,
    ogFallback: project.thumbnail && project.thumbnail !== project.logo ? project.thumbnail : undefined,
  });
}

export default async function ProjectPage({ params }: PageProps) {
  const { category, slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }
  // A build reached under the wrong category, or by a retired slug, goes to its one canonical URL.
  if (project.slug !== slug || getCategoryForDiscipline(project.discipline).slug !== category) permanentRedirect(buildHref(project));

  const { next, prev } = getNextPrevProjects(slug);
  const related = getRelatedProjects(slug);
  // Web/app heroes embed the live site; ask once whether it allows framing.
  const frame = project.discipline === 'app' ? await checkFrame(getLiveLink(project)) : undefined;

  return (
    <>
      <main id="main">
        {/* The Human Heart has its own page layout (HeartProjectView); every other build uses ProjectView. */}
        {project.slug === 'human-heart' ? (
          <HeartProjectView project={project} prev={prev} next={next} related={related} />
        ) : (
          <ProjectView project={project} prev={prev} next={next} related={related} frame={frame} />
        )}
      </main>
      <HomeFooter />
    </>
  );
}

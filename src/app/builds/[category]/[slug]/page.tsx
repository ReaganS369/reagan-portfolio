/** @format */

import { notFound, permanentRedirect } from 'next/navigation';
import type { Metadata } from 'next';
import {
  ALL_PROJECTS,
  getProjectBySlug,
  getNextPrevProjects,
  getRelatedProjects,
  DISCIPLINE_LABEL,
  type ProjectItem,
} from '@/src/features/featured-work/data/projectsData';
import { fitTitle, ogImage, pageMetadata } from '@/src/config/pageMeta';
import { getCategoryForDiscipline } from '@/src/features/featured-work/data/workCategories';
import { buildHref, categoryHref } from '@/src/features/featured-work/lib/buildRoutes';
import { JsonLd } from '@/src/components/seo/JsonLd';
import { absUrl, breadcrumbList, projectWork, webPage } from '@/src/config/structuredData';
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
    title: projectTitle(project),
    description: project.metaDescription ?? project.description,
    path: buildHref(project),
    ...projectShareSlot(project),
  });
}

/** "<Title> — <Discipline>", shortened to fit 60 characters with the name suffix. */
function projectTitle(project: ProjectItem): string {
  const label = DISCIPLINE_LABEL[project.discipline];
  const short = project.shortTitle ?? project.title.split(/:\s| \(/)[0];
  return fitTitle(`${project.title} — ${label}`, `${short} — ${label}`, project.title, short);
}

/** realMediaOnly builds skip their generated cover; the share card is the real thumbnail. */
function projectShareSlot(project: ProjectItem) {
  return {
    ogSlot: project.brand && !project.realMediaOnly ? project.brand.boardSlot : project.realMediaOnly ? 'none' : `proj-${project.slug}-cover`,
    ogFallback: project.thumbnail && project.thumbnail !== project.logo ? project.thumbnail : undefined,
  };
}

function projectJsonLd(project: ProjectItem) {
  const path = buildHref(project);
  const category = getCategoryForDiscipline(project.discipline);
  const { ogSlot, ogFallback } = projectShareSlot(project);
  const image = ogImage(ogSlot, ogFallback).url;
  const crumbs = [
    { name: 'Builds', path: '/builds' },
    { name: category.label, path: categoryHref(category.slug) },
    { name: project.title, path },
  ];
  return [
    webPage({ path, name: project.title, description: project.metaDescription ?? project.description, image, crumbs, extra: { mainEntity: { '@id': `${absUrl(path)}#work` } } }),
    projectWork({
      discipline: project.discipline,
      path,
      title: project.title,
      description: project.metaDescription ?? project.description,
      image,
      images: project.previewImages,
      isModel: project.discipline === '3d' && !!(project.liveModel || project.modelUrl),
      producer: project.producer,
      trailer: project.trailer,
      keywords: project.technologies ?? project.tags,
      year: project.meta?.year,
      platforms: project.game?.platforms,
      genre: category.label,
    }),
    breadcrumbList(crumbs),
  ];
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
      <JsonLd nodes={projectJsonLd(project)} />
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

/** @format */

import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  ALL_PROJECTS,
  getProjectBySlug,
  getNextPrevProjects,
  getRelatedProjects,
} from '@/src/features/featured-work/data/projectsData';
import { ProjectView } from '@/src/features/featured-work/components/project/ProjectView';
import { HomeFooter } from '@/src/components/home/HomeFooter';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return ALL_PROJECTS.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    return {
      title: 'Project Not Found | Reagan Sagolsem',
    };
  }

  return {
    title: `${project.title} — ${project.category}`,
    description: project.description,
    openGraph: {
      title: `${project.title} | Reagan Sagolsem Portfolio`,
      description: project.description,
      images: project.thumbnail ? [{ url: project.thumbnail }] : undefined,
    },
  };
}

export default async function ProjectPage({ params }: PageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const { next, prev } = getNextPrevProjects(slug);
  const related = getRelatedProjects(slug);

  return (
    <>
      <main id="main">
        <ProjectView project={project} prev={prev} next={next} related={related} />
      </main>
      <HomeFooter />
    </>
  );
}

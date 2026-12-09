/** @format */

import { notFound, permanentRedirect } from 'next/navigation';
import type { Metadata } from 'next';
import {
  WORK_CATEGORIES,
  getWorkCategory,
} from '@/src/features/featured-work/data/workCategories';
import { getProjectBySlug } from '@/src/features/featured-work/data/projectsData';
import { buildHref, categoryHref, resolveCategoryAlias } from '@/src/features/featured-work/lib/buildRoutes';
import { WorkCategoryPage } from '@/src/features/featured-work/components/public/WorkCategoryPage';
import { HomeFooter } from '@/src/components/home/HomeFooter';
import { pageMetadata } from '@/src/config/pageMeta';

/**
 * /builds/<category> — one discipline's builds. The same segment also
 * catches the old flat URLs and short names, and 308s them:
 *   /builds/<build-slug> → /builds/<category>/<build-slug>
 *   /builds/3d           → /builds/3d-design
 */
interface PageProps {
  params: Promise<{ category: string }>;
}

export function generateStaticParams() {
  return WORK_CATEGORIES.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { category: slug } = await params;
  const category = getWorkCategory(slug);
  if (!category) return { title: 'Category not found', robots: { index: false } };

  return pageMetadata({
    title: `${category.label} — ${category.title}`,
    description: category.description,
    path: categoryHref(category.slug),
    ogSlot: category.heroSlot,
  });
}

export default async function CategoryPage({ params }: PageProps) {
  const { category: slug } = await params;
  if (!getWorkCategory(slug)) {
    const project = getProjectBySlug(slug);
    if (project) permanentRedirect(buildHref(project));
    const alias = resolveCategoryAlias(slug);
    if (alias) permanentRedirect(categoryHref(alias.slug));
    notFound();
  }

  return (
    <>
      <main id="main">
        <WorkCategoryPage slug={slug} />
      </main>
      <HomeFooter />
    </>
  );
}

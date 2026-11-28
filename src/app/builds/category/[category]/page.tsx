/** @format */

import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  WORK_CATEGORIES,
  getWorkCategory,
} from '@/src/features/featured-work/data/workCategories';
import { WorkCategoryPage } from '@/src/features/featured-work/components/public/WorkCategoryPage';
import { HomeFooter } from '@/src/components/home/HomeFooter';

interface PageProps {
  params: Promise<{ category: string }>;
}

export function generateStaticParams() {
  return WORK_CATEGORIES.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { category: slug } = await params;
  const category = getWorkCategory(slug);
  if (!category) return { title: 'Category Not Found | Reagan Sagolsem' };

  return {
    title: `${category.label} — Projects`,
    description: category.description,
    openGraph: {
      title: `${category.label} | Reagan Sagolsem Portfolio`,
      description: category.description,
    },
  };
}

export default async function CategoryPage({ params }: PageProps) {
  const { category: slug } = await params;
  if (!getWorkCategory(slug)) notFound();

  return (
    <>
      <WorkCategoryPage slug={slug} />
      <HomeFooter />
    </>
  );
}

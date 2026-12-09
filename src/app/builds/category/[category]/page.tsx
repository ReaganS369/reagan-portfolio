/** @format */

import { notFound, permanentRedirect } from 'next/navigation';
import { getWorkCategory } from '@/src/features/featured-work/data/workCategories';
import { categoryHref, resolveCategoryAlias } from '@/src/features/featured-work/lib/buildRoutes';

/** Legacy /builds/category/<category> → /builds/<category> (308). */
export default async function LegacyCategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category: slug } = await params;
  const category = getWorkCategory(slug) ?? resolveCategoryAlias(slug);
  if (!category) notFound();
  permanentRedirect(categoryHref(category.slug));
}

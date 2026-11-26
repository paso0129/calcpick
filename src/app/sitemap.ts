import { MetadataRoute } from 'next';
import { SITE_URL, CALCULATORS } from '@/lib/constants';
import { UNIT_CATEGORIES } from '@/lib/units';
import { PAGE_LAST_MODIFIED, isUnitCategoryIndexed } from '@/lib/seo-pages';

// priority/changefreq are left out on purpose: Google ignores both.
function indexablePaths(): string[] {
  return [
    '/',
    '/calculator',
    ...CALCULATORS.map((calc) => `/calculator/${calc.slug}`),
    ...UNIT_CATEGORIES.filter((cat) => isUnitCategoryIndexed(cat.id)).map(
      (cat) => `/calculator/unit-converter/${cat.id}`,
    ),
    '/about',
    '/contact',
    '/privacy',
    '/terms',
  ];
}

function lastModifiedOf(path: string): string {
  const date = PAGE_LAST_MODIFIED[path];
  if (!date) {
    throw new Error(`sitemap: no PAGE_LAST_MODIFIED entry for "${path}" (src/lib/seo-pages.ts)`);
  }
  return date;
}

export default function sitemap(): MetadataRoute.Sitemap {
  return indexablePaths().map((path) => ({
    url: path === '/' ? SITE_URL : `${SITE_URL}${path}`,
    lastModified: lastModifiedOf(path),
  }));
}

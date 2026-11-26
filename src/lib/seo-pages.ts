// ─── Indexing policy and sitemap lastmod, kept in one place ─────────────────

/**
 * Unit-converter categories that stay in Google's index.
 *
 * Kept: everyday conversions with high US search demand (length, weight,
 * temperature, volume, area, speed, digital storage) plus radiation, which has
 * the deepest unique content of all categories. The other categories are short template
 * pages; they render `noindex, follow` and stay out of the sitemap, but their
 * URLs keep working.
 */
export const INDEXED_UNIT_CATEGORIES: readonly string[] = [
  'length',
  'weight',
  'temperature',
  'volume',
  'area',
  'speed',
  'digital',
  'radiation',
];

export function isUnitCategoryIndexed(categoryId: string): boolean {
  return INDEXED_UNIT_CATEGORIES.includes(categoryId);
}

/**
 * Last meaningful content change per sitemap path (YYYY-MM-DD).
 *
 * Maintained by hand because Vercel builds from a shallow clone, so git
 * history is not available at build time. Bump a page's date when its content
 * changes. A sitemap path without an entry here fails the build.
 */
export const PAGE_LAST_MODIFIED: Readonly<Record<string, string>> = {
  '/': '2026-11-26',
  '/calculator': '2026-06-30',
  '/calculator/basic': '2026-11-26',
  '/calculator/unit-converter': '2026-11-26',
  '/calculator/mortgage': '2026-06-30',
  '/calculator/auto-loan': '2026-06-30',
  '/calculator/personal-loan': '2026-06-30',
  '/calculator/student-loan': '2026-06-30',
  '/calculator/compound-interest': '2026-06-30',
  '/calculator/debt-payoff': '2026-06-30',
  '/calculator/tip': '2026-11-26',
  '/calculator/percentage': '2026-11-26',
  '/calculator/discount': '2026-11-26',
  '/calculator/sales-tax': '2026-06-30',
  '/calculator/roi': '2026-06-30',
  '/calculator/inflation': '2026-06-30',
  '/calculator/unit-converter/length': '2026-06-30',
  '/calculator/unit-converter/weight': '2026-06-30',
  '/calculator/unit-converter/temperature': '2026-06-30',
  '/calculator/unit-converter/volume': '2026-06-30',
  '/calculator/unit-converter/area': '2026-06-30',
  '/calculator/unit-converter/speed': '2026-06-30',
  '/calculator/unit-converter/digital': '2026-06-30',
  '/calculator/unit-converter/radiation': '2026-06-30',
  '/about': '2026-11-26',
  '/contact': '2026-11-26',
  '/privacy': '2026-11-26',
  '/terms': '2026-11-26',
};

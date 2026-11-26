/// <reference types="vite/client" />
import { describe, expect, it, vi } from 'vitest';
import type { Metadata } from 'next';
import { CALCULATORS, SITE_URL } from '@/lib/constants';
import { UNIT_CATEGORIES } from '@/lib/units';
import { isUnitCategoryIndexed } from '@/lib/seo-pages';
import { metadata as rootMetadata } from './layout';
import { metadata as homeMetadata } from './page';
import { metadata as hubMetadata } from './calculator/page';
import { metadata as aboutMetadata } from './about/page';
import { metadata as contactMetadata } from './contact/page';
import { metadata as privacyMetadata } from './privacy/page';
import { metadata as termsMetadata } from './terms/page';
import { generateMetadata as unitCategoryMetadata } from './calculator/unit-converter/[category]/layout';

// next/font only works inside the Next compiler; stub it so layouts can be imported.
vi.mock('next/font/google', () => ({
  Inter: () => ({ className: 'font-inter' }),
  Roboto_Mono: () => ({ variable: 'font-roboto-mono' }),
}));

const staticPages: [string, Metadata][] = [
  [SITE_URL, homeMetadata],
  [`${SITE_URL}/calculator`, hubMetadata],
  [`${SITE_URL}/about`, aboutMetadata],
  [`${SITE_URL}/contact`, contactMetadata],
  [`${SITE_URL}/privacy`, privacyMetadata],
  [`${SITE_URL}/terms`, termsMetadata],
];

const calculatorLayouts = import.meta.glob<{ metadata: Metadata }>('./calculator/*/layout.tsx', {
  eager: true,
});

const canonicalOf = (metadata: Metadata) => String(metadata.alternates?.canonical);
const categoryMetadata = (category: string) =>
  unitCategoryMetadata({ params: Promise.resolve({ category }), children: null });

describe('root layout metadata', () => {
  it('does not set a canonical or hreflang that child pages would inherit', () => {
    expect(rootMetadata.alternates).toBeUndefined();
  });
});

describe('canonical URLs', () => {
  it.each(staticPages)('%s is its own canonical', (url, metadata) => {
    expect(canonicalOf(metadata)).toBe(url);
  });

  it.each(CALCULATORS.map((c) => c.slug))('/calculator/%s is its own canonical', (slug) => {
    const layout = calculatorLayouts[`./calculator/${slug}/layout.tsx`];
    expect(layout).toBeDefined();
    expect(canonicalOf(layout.metadata)).toBe(`${SITE_URL}/calculator/${slug}`);
  });
});

describe('unit converter category metadata', () => {
  it.each(UNIT_CATEGORIES.map((c) => c.id))('%s has its own canonical', async (id) => {
    expect(canonicalOf(await categoryMetadata(id))).toBe(`${SITE_URL}/calculator/unit-converter/${id}`);
  });

  it.each(UNIT_CATEGORIES.map((c) => c.id))('%s is noindex,follow only when not indexed', async (id) => {
    const expected = isUnitCategoryIndexed(id) ? undefined : { index: false, follow: true };
    expect((await categoryMetadata(id)).robots).toEqual(expected);
  });
});

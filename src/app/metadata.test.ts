/// <reference types="vite/client" />
import { describe, expect, it, vi } from 'vitest';
import type { Metadata } from 'next';
import { CALCULATORS, SITE_NAME, SITE_URL } from '@/lib/constants';
import { UNIT_CATEGORIES } from '@/lib/units';
import { UNIT_SEO } from '@/lib/unit-seo';
import { isUnitCategoryIndexed } from '@/lib/seo-pages';
import { metadata as rootMetadata } from './layout';
import { metadata as homeMetadata } from './page';
import { metadata as hubMetadata } from './calculator/page';
import { metadata as aboutMetadata } from './about/page';
import { metadata as contactMetadata } from './contact/page';
import { metadata as privacyMetadata } from './privacy/page';
import { metadata as termsMetadata } from './terms/page';
import UnitCategoryLayout, {
  generateMetadata as unitCategoryMetadata,
} from './calculator/unit-converter/[category]/layout';

// next/font only works inside the Next compiler; stub it so layouts can be imported.
vi.mock('next/font/google', () => ({
  Inter: () => ({ className: 'font-inter' }),
  Roboto_Mono: () => ({ variable: 'font-roboto-mono' }),
}));

// Digest of the error thrown by next/navigation notFound() (was 'NEXT_NOT_FOUND' before Next 15).
const NOT_FOUND = 'NEXT_HTTP_ERROR_FALLBACK;404';
const UNKNOWN_CATEGORY = 'not-a-unit-category';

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
const ogUrlOf = (metadata: Metadata) => String(metadata.openGraph?.url);
const categoryProps = (category: string) => ({ params: Promise.resolve({ category }), children: null });
const categoryMetadata = (category: string) => unitCategoryMetadata(categoryProps(category));

describe('root layout metadata', () => {
  it('does not set a canonical or hreflang that child pages would inherit', () => {
    expect(rootMetadata.alternates).toBeUndefined();
  });

  it('does not set an og:url that child pages would inherit', () => {
    expect(rootMetadata.openGraph?.url).toBeUndefined();
  });
});

describe('static pages', () => {
  it.each(staticPages)('%s is its own canonical and og:url', (url, metadata) => {
    expect(canonicalOf(metadata)).toBe(url);
    expect(ogUrlOf(metadata)).toBe(url);
  });

  // These pages used to inherit the root Open Graph, image included; overriding it must keep the image.
  it.each(staticPages.filter(([url]) => url !== `${SITE_URL}/calculator`))(
    '%s keeps the site og:image',
    (_url, metadata) => {
      expect(metadata.openGraph?.images).toEqual([expect.objectContaining({ url: '/opengraph-image' })]);
    },
  );
});

describe('calculator pages', () => {
  it.each(CALCULATORS.map((c) => c.slug))('/calculator/%s is its own canonical and og:url', (slug) => {
    const layout = calculatorLayouts[`./calculator/${slug}/layout.tsx`];
    const url = `${SITE_URL}/calculator/${slug}`;
    expect(layout).toBeDefined();
    expect(canonicalOf(layout.metadata)).toBe(url);
    expect(ogUrlOf(layout.metadata)).toBe(url);
  });
});

describe('tip calculator search snippet', () => {
  const { metadata } = calculatorLayouts['./calculator/tip/layout.tsx'];

  it('keeps the title within 60 characters with the site suffix', () => {
    expect(`${metadata.title} | ${SITE_NAME}`.length).toBeLessThanOrEqual(60);
  });

  it('keeps the description within 155 characters', () => {
    expect(String(metadata.description).length).toBeLessThanOrEqual(155);
  });
});

describe('personal loan calculator search snippet', () => {
  const { metadata } = calculatorLayouts['./calculator/personal-loan/layout.tsx'];

  it('keeps the title within 60 characters with the site suffix', () => {
    expect(`${metadata.title} | ${SITE_NAME}`.length).toBeLessThanOrEqual(60);
  });
});

describe('unit converter category pages', () => {
  it('has SEO data for exactly the defined unit categories', () => {
    expect(Object.keys(UNIT_SEO).sort()).toEqual(UNIT_CATEGORIES.map((c) => c.id).sort());
  });

  it.each(UNIT_CATEGORIES.map((c) => c.id))('%s is its own canonical and og:url', async (id) => {
    const metadata = await categoryMetadata(id);
    const url = `${SITE_URL}/calculator/unit-converter/${id}`;
    expect(canonicalOf(metadata)).toBe(url);
    expect(ogUrlOf(metadata)).toBe(url);
  });

  it.each(UNIT_CATEGORIES.map((c) => c.id))('%s is noindex,follow only when not indexed', async (id) => {
    const expected = isUnitCategoryIndexed(id) ? undefined : { index: false, follow: true };
    expect((await categoryMetadata(id)).robots).toEqual(expected);
  });

  it('answers an unknown category with a real 404 from metadata', async () => {
    await expect(categoryMetadata(UNKNOWN_CATEGORY)).rejects.toThrow(NOT_FOUND);
  });

  it('answers an unknown category with a real 404 from the layout', async () => {
    await expect(UnitCategoryLayout(categoryProps(UNKNOWN_CATEGORY))).rejects.toThrow(NOT_FOUND);
  });

  it('renders the layout for a known category', async () => {
    await expect(UnitCategoryLayout(categoryProps('length'))).resolves.toBeTruthy();
  });
});

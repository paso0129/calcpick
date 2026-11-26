import { describe, expect, it } from 'vitest';
import sitemap from './sitemap';
import { CALCULATORS, SITE_URL } from '@/lib/constants';
import { UNIT_CATEGORIES } from '@/lib/units';
import { INDEXED_UNIT_CATEGORIES, PAGE_LAST_MODIFIED } from '@/lib/seo-pages';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

const entries = sitemap();
const urls = entries.map((e) => e.url);
const unitUrl = (id: string) => `${SITE_URL}/calculator/unit-converter/${id}`;

describe('sitemap', () => {
  it('lists every URL once', () => {
    expect(new Set(urls).size).toBe(urls.length);
  });

  it('includes home, the calculator hub, every calculator and the static pages', () => {
    const expected = [
      SITE_URL,
      `${SITE_URL}/calculator`,
      ...CALCULATORS.map((c) => `${SITE_URL}/calculator/${c.slug}`),
      `${SITE_URL}/about`,
      `${SITE_URL}/contact`,
      `${SITE_URL}/privacy`,
      `${SITE_URL}/terms`,
    ];
    expect(urls).toEqual(expect.arrayContaining(expected));
  });

  it('includes indexed unit categories and leaves out noindex ones', () => {
    const indexed = UNIT_CATEGORIES.filter((c) => INDEXED_UNIT_CATEGORIES.includes(c.id));
    const noindex = UNIT_CATEGORIES.filter((c) => !INDEXED_UNIT_CATEGORIES.includes(c.id));

    expect(urls).toEqual(expect.arrayContaining(indexed.map((c) => unitUrl(c.id))));
    expect(urls.filter((u) => noindex.some((c) => unitUrl(c.id) === u))).toEqual([]);
  });

  it.each(entries.map((e) => [e.url, e.lastModified] as const))(
    'gives %s a real YYYY-MM-DD lastmod that is not in the future',
    (_url, lastModified) => {
      expect(typeof lastModified).toBe('string');
      const date = String(lastModified);
      expect(date).toMatch(ISO_DATE);
      expect(new Date(date).toISOString().slice(0, 10)).toBe(date);
      expect(new Date(date).getTime()).toBeLessThanOrEqual(Date.now());
    },
  );

  it('does not emit priority or changefreq', () => {
    expect(entries.filter((e) => 'priority' in e || 'changeFrequency' in e)).toEqual([]);
  });

  it('keeps no PAGE_LAST_MODIFIED entries for pages outside the sitemap', () => {
    const paths = urls.map((u) => u.slice(SITE_URL.length) || '/');
    expect(Object.keys(PAGE_LAST_MODIFIED).filter((p) => !paths.includes(p))).toEqual([]);
  });
});

describe('INDEXED_UNIT_CATEGORIES', () => {
  it('names only existing unit categories', () => {
    const ids = UNIT_CATEGORIES.map((c) => c.id);
    expect(INDEXED_UNIT_CATEGORIES.filter((id) => !ids.includes(id))).toEqual([]);
  });
});

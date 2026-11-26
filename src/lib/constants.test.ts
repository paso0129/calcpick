import { describe, expect, it } from 'vitest';
import { CALCULATORS, RELATED_CALCULATORS } from './constants';

const MIN_RELATED_LINKS = 2;
const calculatorSlugs = CALCULATORS.map((c) => c.slug);

describe('RELATED_CALCULATORS', () => {
  it.each(calculatorSlugs)('has related links for calculator "%s"', (slug) => {
    expect(RELATED_CALCULATORS[slug]?.length ?? 0).toBeGreaterThanOrEqual(MIN_RELATED_LINKS);
  });

  it('has no keys for unknown calculators', () => {
    const unknownKeys = Object.keys(RELATED_CALCULATORS).filter((key) => !calculatorSlugs.includes(key));
    expect(unknownKeys).toEqual([]);
  });

  it.each(Object.entries(RELATED_CALCULATORS))(
    'links "%s" only to other existing calculators, without duplicates',
    (slug, related) => {
      expect(related.filter((s) => !calculatorSlugs.includes(s))).toEqual([]);
      expect(related).not.toContain(slug);
      expect(new Set(related).size).toBe(related.length);
    },
  );
});

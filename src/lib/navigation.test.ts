import { describe, expect, it } from 'vitest';
import { CALCULATORS } from './constants';
import {
  ALL_CALCULATORS_LINK,
  FINANCE_CALCULATORS,
  HEADER_DIRECT_LINKS,
  HEADER_MENUS,
  MOBILE_MENU_SECTIONS,
  UTILITY_CALCULATORS,
} from './navigation';

const slugs = (items: readonly { slug: string }[]) => items.map((c) => c.slug);

describe('calculator priority order', () => {
  it('lists finance calculators by priority, highest US demand first', () => {
    expect(slugs(FINANCE_CALCULATORS).slice(0, 4)).toEqual([
      'personal-loan',
      'mortgage',
      'auto-loan',
      'compound-interest',
    ]);
  });

  it('puts every finance calculator before every utility tool in CALCULATORS', () => {
    const categories = CALCULATORS.map((c) => c.category);
    expect(categories.lastIndexOf('Finance')).toBeLessThan(categories.indexOf('Utility'));
  });

  it('splits CALCULATORS into finance and utility without losing any', () => {
    expect([...slugs(FINANCE_CALCULATORS), ...slugs(UTILITY_CALCULATORS)]).toEqual(slugs(CALCULATORS));
  });
});

describe('header menu', () => {
  it('shows the top finance calculators as direct links', () => {
    expect(slugs(HEADER_DIRECT_LINKS)).toEqual(['personal-loan', 'mortgage', 'auto-loan']);
  });

  it('puts the remaining finance calculators first, then utility tools, in dropdowns', () => {
    expect(HEADER_MENUS.map((m) => m.label)).toEqual(['More Finance', 'Tools']);
    expect(slugs(HEADER_MENUS[1].items)).toEqual(slugs(UTILITY_CALCULATORS));
  });

  it('reaches every calculator exactly once, in priority order', () => {
    const headerSlugs = [...slugs(HEADER_DIRECT_LINKS), ...HEADER_MENUS.flatMap((m) => slugs(m.items))];
    expect(headerSlugs).toEqual(slugs(CALCULATORS));
  });

  it('links to the all-calculators hub', () => {
    expect(ALL_CALCULATORS_LINK.href).toBe('/calculator');
  });
});

describe('mobile menu', () => {
  it('uses the same order as the header: finance first, then tools', () => {
    expect(MOBILE_MENU_SECTIONS.map((s) => s.label)).toEqual(['Finance Calculators', 'Tools']);
    expect(MOBILE_MENU_SECTIONS.flatMap((s) => slugs(s.items))).toEqual(slugs(CALCULATORS));
  });
});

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
  it('ranks calculators by search impressions and clicks across categories', () => {
    expect(slugs(CALCULATORS)).toEqual([
      'tip',
      'personal-loan',
      'auto-loan',
      'unit-converter',
      'debt-payoff',
      'mortgage',
      'percentage',
      'discount',
      'compound-interest',
      'student-loan',
      'sales-tax',
      'roi',
      'inflation',
      'basic',
    ]);
  });

  it('keeps tip a utility tool', () => {
    expect(CALCULATORS.find((c) => c.slug === 'tip')?.category).toBe('Utility');
  });

  it('splits CALCULATORS into finance and utility without losing any, keeping the order', () => {
    expect(slugs(FINANCE_CALCULATORS)).toEqual(slugs(CALCULATORS.filter((c) => c.category === 'Finance')));
    expect(slugs(UTILITY_CALCULATORS)).toEqual(slugs(CALCULATORS.filter((c) => c.category === 'Utility')));
    expect(FINANCE_CALCULATORS.length + UTILITY_CALCULATORS.length).toBe(CALCULATORS.length);
  });
});

describe('header menu', () => {
  it('shows the top three calculators as direct links, whatever their category', () => {
    expect(slugs(HEADER_DIRECT_LINKS)).toEqual(['tip', 'personal-loan', 'auto-loan']);
  });

  it('lists the remaining calculators by category in dropdowns, in priority order', () => {
    expect(HEADER_MENUS.map((m) => m.label)).toEqual(['More Finance', 'Tools']);
    expect(slugs(HEADER_MENUS[0].items)).toEqual([
      'debt-payoff',
      'mortgage',
      'compound-interest',
      'student-loan',
      'sales-tax',
      'roi',
      'inflation',
    ]);
    expect(slugs(HEADER_MENUS[1].items)).toEqual(['unit-converter', 'percentage', 'discount', 'basic']);
  });

  it('reaches every calculator exactly once', () => {
    const headerSlugs = [...slugs(HEADER_DIRECT_LINKS), ...HEADER_MENUS.flatMap((m) => slugs(m.items))];
    expect(new Set(headerSlugs).size).toBe(headerSlugs.length);
    expect([...headerSlugs].sort()).toEqual(slugs(CALCULATORS).sort());
  });

  it('links to the all-calculators hub', () => {
    expect(ALL_CALCULATORS_LINK.href).toBe('/calculator');
  });
});

describe('mobile menu', () => {
  it('groups every calculator by category, each group in priority order', () => {
    expect(MOBILE_MENU_SECTIONS.map((s) => s.label)).toEqual(['Finance Calculators', 'Tools']);
    expect(slugs(MOBILE_MENU_SECTIONS[0].items)).toEqual(slugs(FINANCE_CALCULATORS));
    expect(slugs(MOBILE_MENU_SECTIONS[1].items)).toEqual(slugs(UTILITY_CALCULATORS));
    expect(slugs(MOBILE_MENU_SECTIONS[1].items).slice(0, 2)).toEqual(['tip', 'unit-converter']);
  });
});

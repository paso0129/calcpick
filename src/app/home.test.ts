import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import Home from './page';
import { MobileMenuProvider } from '@/components/layout/MobileMenuProvider';
import { FINANCE_CALCULATORS, HEADER_DIRECT_LINKS, UTILITY_CALCULATORS } from '@/lib/navigation';

// The hero button shares the header's mobile menu state, so render inside its provider.
const html = renderToStaticMarkup(createElement(MobileMenuProvider, null, createElement(Home)));

const sectionHtml = (id: string) => {
  const start = html.indexOf(`<section id="${id}"`);
  return html.slice(start, html.indexOf('</section>', start));
};
const hrefsIn = (fragment: string) =>
  Array.from(fragment.matchAll(/href="(\/calculator\/[^"]+)"/g), (m) => m[1]);

describe('home page', () => {
  it('shows the header direct links as popular tiles between the hero and finance calculators', () => {
    const hero = html.indexOf('</section>');
    const popular = html.indexOf('<section id="popular"');
    const finance = html.indexOf('<section id="calculators"');
    const row = sectionHtml('popular');

    expect(popular).toBeGreaterThan(hero);
    expect(popular).toBeLessThan(finance);
    expect(row).toMatch(/<h2[^>]*>\s*Popular Calculators\s*<\/h2>/);
    expect(hrefsIn(row)).toEqual(HEADER_DIRECT_LINKS.map((c) => `/calculator/${c.slug}`));
    expect(HEADER_DIRECT_LINKS.filter((c) => !row.includes(`>${c.shortTitle}</span>`))).toEqual([]);
    expect(HEADER_DIRECT_LINKS.filter((c) => !row.includes(`aria-hidden="true" class="text-2xl leading-none">${c.icon}<`))).toEqual([]);
    expect(HEADER_DIRECT_LINKS.filter((c) => row.includes(c.description))).toEqual([]);
  });

  it('shows finance calculators before utility tools, both before the "Why" section', () => {
    const finance = html.indexOf('<section id="calculators"');
    const tools = html.indexOf('<section id="tools"');
    const why = html.indexOf('Why Use');

    expect(finance).toBeGreaterThan(-1);
    expect(finance).toBeLessThan(tools);
    expect(tools).toBeLessThan(why);
  });

  it('lists finance cards in priority order', () => {
    expect(hrefsIn(sectionHtml('calculators'))).toEqual(
      FINANCE_CALCULATORS.map((c) => `/calculator/${c.slug}`),
    );
  });

  it('keeps utility tools compact: links only, without card descriptions', () => {
    const tools = sectionHtml('tools');

    expect(hrefsIn(tools)).toEqual(UTILITY_CALCULATORS.map((c) => `/calculator/${c.slug}`));
    expect(UTILITY_CALCULATORS.filter((c) => tools.includes(c.description))).toEqual([]);
  });

  it('keeps the hero short: heading and call to action, no description paragraph', () => {
    const hero = html.slice(html.indexOf('<section'), html.indexOf('</section>'));

    expect(hero).toContain('>Loan, Mortgage &amp; Money Calculators</h1>');
    expect(hero).not.toMatch(/<p[\s>]/);
  });

  it('renders the hero call to action as a real link to all calculators (works without JS, crawlable)', () => {
    const hero = html.slice(html.indexOf('<section'), html.indexOf('</section>'));
    const cta = hero.match(/<a[^>]*>[\s\S]*?<\/a>/)?.[0] ?? '';

    expect(cta).toContain('href="/calculator"');
    expect(cta).toContain('Browse All Calculators');
  });
});

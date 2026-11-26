import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import Home from './page';
import { FINANCE_CALCULATORS, UTILITY_CALCULATORS } from '@/lib/navigation';

const html = renderToStaticMarkup(createElement(Home));

const sectionHtml = (id: string) => {
  const start = html.indexOf(`<section id="${id}"`);
  return html.slice(start, html.indexOf('</section>', start));
};
const hrefsIn = (fragment: string) =>
  Array.from(fragment.matchAll(/href="(\/calculator\/[^"]+)"/g), (m) => m[1]);

describe('home page', () => {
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

    expect(hero).toContain('<h1');
    expect(hero).not.toMatch(/<p[\s>]/);
    expect(hero).toContain('href="#calculators"');
    expect(hero).toContain('Explore All Tools');
  });
});

import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import Header from './Header';
import { MOBILE_MENU_ID } from './MobileMenu';
import { MobileMenuProvider } from './MobileMenuProvider';

const html = renderToStaticMarkup(createElement(MobileMenuProvider, null, createElement(Header)));
const menuButton = html.match(/<button[^>]*aria-label="Open menu"[^>]*>[\s\S]*?<\/button>/)?.[0] ?? '';

const HAMBURGER_PATH = 'M4 6h16M4 12h16M4 18h16';

describe('mobile menu button', () => {
  it('keeps its accessible name and state', () => {
    expect(menuButton).toContain('aria-expanded="false"');
    expect(menuButton).toContain(`aria-controls="${MOBILE_MENU_ID}"`);
  });

  it('shows a calculator icon instead of the three-line hamburger', () => {
    expect(menuButton).not.toContain(HAMBURGER_PATH);
    expect(menuButton).toContain('data-icon="calculator-menu"');
  });
});

describe('desktop nav', () => {
  it('renders tip, personal loan and car payment as the first direct links', () => {
    const nav = html.match(/<nav[^>]*>[\s\S]*?<\/nav>/)?.[0] ?? '';
    const hrefs = [...nav.matchAll(/href="\/calculator\/([^"]+)"/g)].map((m) => m[1]);
    expect(hrefs.slice(0, 3)).toEqual(['tip', 'personal-loan', 'auto-loan']);
  });
});

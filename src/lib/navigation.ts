import type { CalculatorMeta } from '@/types/calculator';
import { CALCULATORS } from './constants';

// Everything here derives from the CALCULATORS order, the single priority list.

export interface NavMenu {
  label: string;
  items: readonly CalculatorMeta[];
}

export const FINANCE_CALCULATORS: readonly CalculatorMeta[] = CALCULATORS.filter(
  (c) => c.category === 'Finance',
);
export const UTILITY_CALCULATORS: readonly CalculatorMeta[] = CALCULATORS.filter(
  (c) => c.category === 'Utility',
);

/** How many top calculators (any category) the desktop header shows as direct links. */
const HEADER_DIRECT_LINK_COUNT = 3;

export const HEADER_DIRECT_LINKS: readonly CalculatorMeta[] = CALCULATORS.slice(0, HEADER_DIRECT_LINK_COUNT);

const withoutDirectLinks = (items: readonly CalculatorMeta[]) =>
  items.filter((c) => !HEADER_DIRECT_LINKS.includes(c));

export const HEADER_MENUS: readonly NavMenu[] = [
  { label: 'More Finance', items: withoutDirectLinks(FINANCE_CALCULATORS) },
  { label: 'Tools', items: withoutDirectLinks(UTILITY_CALCULATORS) },
];

export const MOBILE_MENU_SECTIONS: readonly NavMenu[] = [
  { label: 'Finance Calculators', items: FINANCE_CALCULATORS },
  { label: 'Tools', items: UTILITY_CALCULATORS },
];

export const ALL_CALCULATORS_LINK = { label: 'All Calculators', href: '/calculator' } as const;

/**
 * Tailwind `lg` breakpoint: from here the header shows the full nav (`hidden lg:flex`)
 * and hides the mobile menu button (`lg:hidden`). Keep in sync with those classes.
 */
export const DESKTOP_NAV_MEDIA_QUERY = '(min-width: 1024px)';

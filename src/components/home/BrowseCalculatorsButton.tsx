'use client';

import Link from 'next/link';
import type { MouseEvent } from 'react';
import { useMobileMenu } from '@/components/layout/MobileMenuProvider';
import { shouldOpenMenuOnClick } from '@/components/layout/mobile-menu-store';
import { ALL_CALCULATORS_LINK, DESKTOP_NAV_MEDIA_QUERY } from '@/lib/navigation';

/**
 * Hero call to action. A plain link to /calculator (works without JS and for
 * crawlers); below the lg breakpoint, where the header shows the menu button,
 * a click opens that same mobile menu instead.
 */
export default function BrowseCalculatorsButton() {
  const { open } = useMobileMenu();

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    const isDesktopNav = window.matchMedia(DESKTOP_NAV_MEDIA_QUERY).matches;
    if (!shouldOpenMenuOnClick(e, isDesktopNav)) return;
    e.preventDefault();
    open(e.currentTarget);
  };

  return (
    <Link
      href={ALL_CALCULATORS_LINK.href}
      onClick={handleClick}
      className="inline-flex items-center gap-2 bg-accent-500 hover:bg-accent-600 text-white font-medium px-6 py-3 rounded-lg transition-colors"
    >
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
      </svg>
      Browse All Calculators
    </Link>
  );
}

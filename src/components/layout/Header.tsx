'use client';

import Link from 'next/link';
import { useCallback, useRef, useState } from 'react';
import { useTheme } from '@/components/ui/ThemeProvider';
import { ALL_CALCULATORS_LINK, HEADER_DIRECT_LINKS, HEADER_MENUS } from '@/lib/navigation';
import MobileMenu, { MOBILE_MENU_ID } from './MobileMenu';
import NavDropdown from './NavDropdown';

const NAV_LINK_CLASS = 'text-sm text-text-secondary hover:text-accent-500 transition-colors whitespace-nowrap';

export default function Header() {
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // Closing the mobile menu (any way) returns focus to the button that opened it.
  const closeMobileMenu = useCallback(() => {
    setMobileMenuOpen(false);
    menuButtonRef.current?.focus();
  }, []);

  return (
    <>
      <header className="sticky top-0 z-40 bg-dark-surface/95 backdrop-blur-sm border-b border-dark-border">
        <div className="h-1 bg-gradient-to-r from-accent-500 via-accent-400 to-success-400" />
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 shrink-0">
              <div className="w-8 h-8 bg-accent-500 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
              </div>
              <span className="text-xl font-bold text-text-primary">
                Calc<span className="text-accent-500">Pick</span>
              </span>
            </Link>

            {/* Desktop Nav (lg+; the full list does not fit at md): top finance calculators first, the rest in menus */}
            <nav className="hidden lg:flex items-center gap-6">
              {HEADER_DIRECT_LINKS.map((calc) => (
                <Link key={calc.slug} href={`/calculator/${calc.slug}`} className={NAV_LINK_CLASS}>
                  {calc.shortTitle}
                </Link>
              ))}
              {HEADER_MENUS.map((menu) => (
                <NavDropdown key={menu.label} menu={menu} />
              ))}
              <Link href={ALL_CALCULATORS_LINK.href} className={NAV_LINK_CLASS}>
                {ALL_CALCULATORS_LINK.label}
              </Link>
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-3">
              <button
                onClick={toggleTheme}
                className="p-2 text-text-secondary hover:text-text-primary rounded-lg hover:bg-dark-elevated transition-colors"
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                  </svg>
                )}
              </button>

              {/* Mobile menu button */}
              <button
                ref={menuButtonRef}
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-expanded={mobileMenuOpen}
                aria-controls={MOBILE_MENU_ID}
                className="lg:hidden p-2 text-text-secondary hover:text-text-primary rounded-lg hover:bg-dark-elevated transition-colors"
                aria-label="Open menu"
              >
                {/* Calculator icon (user request) in place of the three-line hamburger. Kept apart from the
                    logo mark: outlined gray stroke with a 3x3 key grid, not a filled blue tile. */}
                <svg data-icon="calculator-menu" aria-hidden="true" className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <rect x="5" y="2.75" width="14" height="18.5" rx="2.25" strokeWidth={1.75} />
                  <rect x="8" y="5.75" width="8" height="3" rx="0.75" strokeWidth={1.5} />
                  <path strokeLinecap="round" strokeWidth={2.25} d="M8.75 12.25h.01M12 12.25h.01M15.25 12.25h.01M8.75 15.25h.01M12 15.25h.01M15.25 15.25h.01M8.75 18.25h.01M12 18.25h.01M15.25 18.25h.01" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      <MobileMenu open={mobileMenuOpen} onClose={closeMobileMenu} />
    </>
  );
}

'use client';

import Link from 'next/link';
import { useEffect, useId, useReducer, useRef } from 'react';
import type { FocusEvent, KeyboardEvent, PointerEvent } from 'react';
import type { NavMenu } from '@/lib/navigation';
import { nextDropdownOpen } from './dropdown-state';

interface NavDropdownProps {
  menu: NavMenu;
}

export default function NavDropdown({ menu }: NavDropdownProps) {
  const [isOpen, dispatch] = useReducer(nextDropdownOpen, false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  // Tap or click anywhere else closes the menu (pointerdown covers mouse and touch).
  useEffect(() => {
    const handlePointerDownOutside = (e: globalThis.PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        dispatch({ type: 'close' });
      }
    };
    document.addEventListener('pointerdown', handlePointerDownOutside);
    return () => document.removeEventListener('pointerdown', handlePointerDownOutside);
  }, []);

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Escape' || !isOpen) return;
    dispatch({ type: 'close' });
    buttonRef.current?.focus();
  };

  const handleBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (!containerRef.current?.contains(e.relatedTarget as Node | null)) {
      dispatch({ type: 'close' });
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative"
      onPointerEnter={(e: PointerEvent) => dispatch({ type: 'pointerEnter', pointerType: e.pointerType })}
      onPointerLeave={(e: PointerEvent) => dispatch({ type: 'pointerLeave', pointerType: e.pointerType })}
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
    >
      <button
        ref={buttonRef}
        type="button"
        onClick={() => dispatch({ type: 'toggle' })}
        aria-haspopup="true"
        aria-expanded={isOpen}
        aria-controls={panelId}
        className="flex items-center gap-1 text-sm text-text-secondary hover:text-accent-500 transition-colors whitespace-nowrap"
      >
        {menu.label}
        <svg className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        // pt-2 instead of a margin: the gap stays inside the hover area, so moving the
        // mouse from the button down to the panel does not count as leaving.
        <div id={panelId} className="absolute top-full left-1/2 -translate-x-1/2 pt-2 w-56">
          <div className="py-1 bg-dark-surface border border-dark-border rounded-xl shadow-xl overflow-hidden">
            {menu.items.map((calc) => (
              <Link
                key={calc.slug}
                href={`/calculator/${calc.slug}`}
                onClick={() => dispatch({ type: 'close' })}
                className="flex items-center gap-3 px-4 py-2.5 text-sm text-text-secondary hover:text-accent-500 hover:bg-dark-elevated transition-colors"
              >
                <span className="text-base">{calc.icon}</span>
                {calc.shortTitle}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { NavMenu } from '@/lib/navigation';

interface NavDropdownProps {
  menu: NavMenu;
}

export default function NavDropdown({ menu }: NavDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        onMouseEnter={() => setIsOpen(true)}
        aria-haspopup="true"
        aria-expanded={isOpen}
        className="flex items-center gap-1 text-sm text-text-secondary hover:text-accent-500 transition-colors whitespace-nowrap"
      >
        {menu.label}
        <svg className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div
          onMouseLeave={() => setIsOpen(false)}
          className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-56 bg-dark-surface border border-dark-border rounded-xl shadow-xl overflow-hidden"
        >
          <div className="py-1">
            {menu.items.map((calc) => (
              <Link
                key={calc.slug}
                href={`/calculator/${calc.slug}`}
                onClick={() => setIsOpen(false)}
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

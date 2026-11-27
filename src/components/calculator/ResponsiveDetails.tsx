'use client';

import { ReactNode, useEffect, useState } from 'react';

const DESKTOP_QUERY = '(min-width: 1024px)';

interface ResponsiveDetailsProps {
  title: string;
  children: ReactNode;
}

/** Box that starts collapsed on mobile and open on desktop. */
export default function ResponsiveDetails({ title, children }: ResponsiveDetailsProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(window.matchMedia(DESKTOP_QUERY).matches);
  }, []);

  return (
    <details
      open={open}
      onToggle={(e) => setOpen((e.currentTarget as HTMLDetailsElement).open)}
      className="group bg-dark-surface border border-dark-border rounded-xl p-6"
    >
      <summary className="flex items-center justify-between cursor-pointer text-lg font-semibold text-text-primary">
        {title}
        <svg
          className="w-5 h-5 text-text-tertiary transition-transform group-open:rotate-180 flex-shrink-0 ml-3"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </summary>
      <div className="mt-3">{children}</div>
    </details>
  );
}

'use client';

import { ReactNode, useId } from 'react';

interface AdvancedOptionsProps {
  open: boolean;
  onToggle: (open: boolean) => void;
  /** One-line summary of chosen options, shown while collapsed. */
  summary: string;
  children: ReactNode;
}

export default function AdvancedOptions({ open, onToggle, summary, children }: AdvancedOptionsProps) {
  const summaryId = useId();
  return (
    <details
      open={open}
      onToggle={(e) => onToggle((e.currentTarget as HTMLDetailsElement).open)}
      className="group mt-2 border-t border-dark-border pt-3"
    >
      <summary
        aria-describedby={summary ? summaryId : undefined}
        className="flex items-center justify-between cursor-pointer py-2 text-sm font-medium text-text-primary"
      >
        <span className="flex items-baseline gap-2 min-w-0">
          <span className="whitespace-nowrap shrink-0">More options</span>
          {summary && (
            <span id={summaryId} className="text-xs font-normal text-text-tertiary truncate">
              · {summary}
            </span>
          )}
        </span>
        <svg
          className="w-4 h-4 text-text-tertiary transition-transform group-open:rotate-180 flex-shrink-0 ml-3"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </summary>
      <div className="pt-3">{children}</div>
    </details>
  );
}

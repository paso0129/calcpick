'use client';

import { KeyboardEvent, useId, useRef } from 'react';

interface SegmentOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  label: string;
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  helpText?: string;
}

const NEXT_KEYS = ['ArrowRight', 'ArrowDown'];
const PREV_KEYS = ['ArrowLeft', 'ArrowUp'];

export default function SegmentedControl<T extends string>({
  label, options, value, onChange, helpText,
}: SegmentedControlProps<T>) {
  const labelId = useId();
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const step = NEXT_KEYS.includes(e.key) ? 1 : PREV_KEYS.includes(e.key) ? -1 : 0;
    if (step === 0) return;
    e.preventDefault();
    const next = (index + step + options.length) % options.length;
    onChange(options[next].value);
    buttons.current[next]?.focus();
  };

  return (
    <div className="mb-4">
      <p id={labelId} className="block text-sm font-medium text-text-secondary mb-1.5">{label}</p>
      <div role="radiogroup" aria-labelledby={labelId} className="flex flex-wrap bg-dark-elevated rounded-lg p-1 gap-1">
        {options.map((option, index) => {
          const isSelected = option.value === value;
          return (
            <button
              key={option.value}
              ref={(el) => { buttons.current[index] = el; }}
              type="button"
              role="radio"
              aria-checked={isSelected}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => onChange(option.value)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={`flex-1 py-2 px-2 text-sm font-medium rounded-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 ${
                isSelected ? 'bg-accent-500 text-white' : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
      {helpText && <p className="text-text-tertiary text-xs mt-1">{helpText}</p>}
    </div>
  );
}

'use client';

import { useCallback, useId, useState } from 'react';
import { formatNumber } from '@/lib/format';
import { nextNumberDraft } from '@/lib/number-input';

interface NumberInputProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  prefix?: string;
  suffix?: string;
  showSlider?: boolean;
  helpText?: string;
}

export default function NumberInput({
  label,
  value,
  onChange,
  min = 0,
  max = 1000000,
  step = 1,
  prefix,
  suffix,
  showSlider = false,
  helpText,
}: NumberInputProps) {
  const inputId = useId();
  const helpId = useId();
  // Text typed while focused; null shows the formatted value (blur, slider, presets).
  const [draft, setDraft] = useState<string | null>(null);
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const next = nextNumberDraft(e.target.value, min, max);
    setDraft(next.text);
    onChange(next.value);
  }, [onChange, min, max]);

  const handleSliderChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(parseFloat(e.target.value));
  }, [onChange]);

  const displayValue = draft ?? (suffix === '%'
    ? value.toString()
    : formatNumber(value, step < 1 ? 2 : 0));

  return (
    <div className="mb-4">
      <label htmlFor={inputId} className="block text-sm font-medium text-text-secondary mb-1.5">
        {label}
      </label>
      <div className="relative">
        {prefix && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary text-sm pointer-events-none">
            {prefix}
          </span>
        )}
        <input
          id={inputId}
          aria-describedby={helpText ? helpId : undefined}
          type="text"
          inputMode="decimal"
          value={displayValue}
          onChange={handleInputChange}
          onBlur={() => setDraft(null)}
          className={`w-full bg-dark-elevated border border-dark-border rounded-lg px-3 py-2.5 text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent transition-colors ${
            prefix ? 'pl-7' : ''
          } ${suffix ? 'pr-8' : ''}`}
        />
        {suffix && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-text-tertiary text-sm pointer-events-none">
            {suffix}
          </span>
        )}
      </div>
      {showSlider && (
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={handleSliderChange}
          aria-label={`${label} slider`}
          className="w-full mt-2"
        />
      )}
      {helpText && (
        <p id={helpId} className="text-text-tertiary text-xs mt-1">{helpText}</p>
      )}
    </div>
  );
}

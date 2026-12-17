'use client';

import { useCallback, useId } from 'react';
import { formatNumber } from '@/lib/format';
import { fieldDecimals } from '@/lib/number-input';
import DecimalInput from './DecimalInput';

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
  /** Whole numbers only (months, years): typed fractions are rounded so the field shows what is used. */
  integer?: boolean;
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
  integer = false,
}: NumberInputProps) {
  const inputId = useId();
  const helpId = useId();
  const handleSliderChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(parseFloat(e.target.value));
  }, [onChange]);

  const decimals = fieldDecimals(step, integer);
  // A fraction (e.g. $4.50 in a whole-dollar field) is shown, not rounded away.
  const format = (v: number) => {
    if (suffix === '%') return v.toString();
    return formatNumber(v, Number.isInteger(v) && step >= 1 ? 0 : decimals);
  };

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
        <DecimalInput
          id={inputId}
          aria-describedby={helpText ? helpId : undefined}
          value={value}
          onChange={onChange}
          min={min}
          max={max}
          decimals={decimals}
          format={format}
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

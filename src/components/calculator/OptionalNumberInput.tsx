'use client';

import { ChangeEvent, useEffect, useId, useState } from 'react';

interface OptionalNumberInputProps {
  label: string;
  /** null = left blank */
  value: number | null;
  onChange: (value: number | null) => void;
  max: number;
  prefix?: string;
  suffix?: string;
  placeholder?: string;
  helpText?: string;
}

function toText(value: number | null): string {
  return value === null ? '' : String(value);
}

/**
 * Number input that can stay blank. Blank is different from 0 (e.g. "rate not entered").
 * Unlike NumberInput it never raises the value to a minimum while typing.
 */
export default function OptionalNumberInput({
  label, value, onChange, max, prefix, suffix, placeholder, helpText,
}: OptionalNumberInputProps) {
  const inputId = useId();
  const helpId = useId();
  const [text, setText] = useState(toText(value));

  useEffect(() => {
    const parsed = text.trim() === '' ? null : Number(text.replace(/,/g, ''));
    if (parsed !== value) setText(toText(value));
    // Only sync when the value changes from outside (e.g. share URL, reset).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/[^0-9.]/g, '');
    setText(raw);
    if (raw === '' || raw === '.') {
      onChange(null);
      return;
    }
    const parsed = parseFloat(raw);
    if (Number.isNaN(parsed)) return;
    const clamped = Math.min(max, parsed);
    if (clamped !== parsed) setText(String(clamped));
    onChange(clamped);
  };

  return (
    <div className="mb-4">
      <label htmlFor={inputId} className="block text-sm font-medium text-text-secondary mb-1.5">{label}</label>
      <div className="relative">
        {prefix && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary text-sm pointer-events-none">{prefix}</span>
        )}
        <input
          id={inputId}
          type="text"
          inputMode="decimal"
          value={text}
          placeholder={placeholder}
          onChange={handleChange}
          aria-describedby={helpText ? helpId : undefined}
          className={`w-full bg-dark-elevated border border-dark-border rounded-lg px-3 py-2.5 text-text-primary text-sm placeholder:text-text-tertiary focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent transition-colors ${
            prefix ? 'pl-7' : ''
          } ${suffix ? 'pr-10' : ''}`}
        />
        {suffix && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-text-tertiary text-sm pointer-events-none">{suffix}</span>
        )}
      </div>
      {helpText && <p id={helpId} className="text-text-tertiary text-xs mt-1">{helpText}</p>}
    </div>
  );
}

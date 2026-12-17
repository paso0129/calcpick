'use client';

import { InputHTMLAttributes, useState } from 'react';
import { nextNumberDraft } from '@/lib/number-input';

interface DecimalInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'inputMode' | 'value' | 'onChange' | 'min' | 'max'> {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  /** Decimal places the reported value is rounded to (0 = whole numbers); omitted = keep what was typed. */
  decimals?: number;
  /** How the value is shown when the field is not being typed in. */
  format?: (value: number) => string;
}

/**
 * Bare numeric text field. While focused it shows exactly what was typed ("4.", "0.", "4.0"),
 * reporting each parsable value rounded and clamped to [min, max]; on blur it shows format(value) again.
 * A value changed from outside while typing (slider, preset, reset) replaces the typed text.
 * Known limit: text below min (e.g. "0.5" with min 1) stays on screen until blur while min is reported.
 */
export default function DecimalInput({
  value, onChange, min = 0, max = Infinity, decimals, format = String, onBlur, ...rest
}: DecimalInputProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const [lastValue, setLastValue] = useState(value);

  // Adjust state during render when the prop changes (no effect needed). Our own keystrokes report
  // exactly what the draft parses to (including a min clamp), so only outside changes drop the draft.
  if (value !== lastValue) {
    setLastValue(value);
    if (draft !== null && nextNumberDraft(draft, min, max, decimals).value !== value) setDraft(null);
  }

  return (
    <input
      {...rest}
      type="text"
      inputMode="decimal"
      value={draft ?? format(value)}
      onChange={(e) => {
        const next = nextNumberDraft(e.target.value, min, max, decimals);
        setDraft(next.text);
        onChange(next.value);
      }}
      onBlur={(e) => {
        setDraft(null);
        onBlur?.(e);
      }}
    />
  );
}

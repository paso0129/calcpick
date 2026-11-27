'use client';

import { useId } from 'react';

interface CheckboxProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  helpText?: string;
}

export default function Checkbox({ label, checked, onChange, helpText }: CheckboxProps) {
  const id = useId();
  const helpId = useId();
  return (
    <div className="mb-4">
      <label htmlFor={id} className="flex items-start gap-2 text-sm text-text-secondary cursor-pointer">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          aria-describedby={helpText ? helpId : undefined}
          className="mt-0.5 h-4 w-4 rounded border-dark-border accent-accent-500"
        />
        <span>{label}</span>
      </label>
      {helpText && <p id={helpId} className="text-text-tertiary text-xs mt-1 ml-6">{helpText}</p>}
    </div>
  );
}

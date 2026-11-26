import type { UnitDef } from '@/lib/units';

interface UnitSelectProps {
  id: string;
  label: string;
  units: readonly UnitDef[];
  value: string;
  onChange: (unitId: string) => void;
}

/**
 * Unit picker that fits narrow screens: options show only the symbol (mm, ft, lb),
 * and the full name of the selected unit sits under the select as its description.
 */
export default function UnitSelect({ id, label, units, value, onChange }: UnitSelectProps) {
  const captionId = `${id}-name`;
  const selected = units.find((u) => u.id === value);

  return (
    <>
      <label htmlFor={id} className="block text-xs text-text-tertiary mb-1.5">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-describedby={captionId}
        className="w-full h-10 px-3 rounded-lg bg-dark-elevated border border-dark-border text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/40 transition-all cursor-pointer"
      >
        {units.map((u) => (
          <option key={u.id} value={u.id} aria-label={u.label}>
            {u.symbol}
          </option>
        ))}
      </select>
      {/* Two lines reserved on narrow screens so From and To stay aligned when a long name wraps. */}
      <p id={captionId} className="mt-1 mb-2 min-h-8 sm:min-h-4 text-xs leading-4 text-text-tertiary">
        {selected?.label ?? ''}
      </p>
    </>
  );
}

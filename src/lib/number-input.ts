/**
 * Text handling shared by the calculator number inputs.
 * While a field is being typed in, the raw text is kept as-is so "4." or "4.0" are not
 * rewritten to "4" before the user finishes typing.
 */

/** Keeps digits, dots and thousands separators, plus a leading minus when negatives are allowed. */
export function sanitizeNumberText(input: string, allowNegative = false): string {
  const kept = input.replace(/[^0-9.,]/g, '');
  const dot = kept.indexOf('.');
  // Only the first dot counts: "4.5.6" -> "4.56".
  const digits = dot < 0 ? kept : kept.slice(0, dot + 1) + kept.slice(dot + 1).replace(/\./g, '');
  return allowNegative && input.trimStart().startsWith('-') ? `-${digits}` : digits;
}

/** Parses typed text ("25,000", "4.", ".5"); null when there is no number yet ("" or "."). */
export function parseNumberText(text: string): number | null {
  const parsed = parseFloat(text.replace(/,/g, ''));
  return Number.isNaN(parsed) ? null : parsed;
}

export interface NumberDraft {
  /** Text to show while the field is focused. */
  text: string;
  /** Value to report to the parent. */
  value: number;
}

/**
 * Next state of a required number field after a keystroke. The value is rounded to `decimals` places
 * when given; without it the typed precision is kept (fields that show the raw value, e.g. percentages).
 * Values below min are clamped but the typed text stays (the user may still be typing "0.5" toward a
 * larger number, or "-" before the digits); values above max replace the text with max so the field
 * matches the value used.
 */
export function nextNumberDraft(input: string, min: number, max: number, decimals?: number): NumberDraft {
  const text = sanitizeNumberText(input, min < 0);
  const typed = parseNumberText(text) ?? 0;
  const parsed = decimals === undefined ? typed : roundTo(typed, decimals);
  if (parsed > max) return { text: String(max), value: max };
  return { text, value: Math.max(min, parsed) };
}

/** Rounds so the value used in calculations is the one shown after blur (no hidden digits). */
export function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

/** Decimal places a field keeps: whole numbers only, otherwise 2 or the step's own precision (0.125 -> 3). */
export function fieldDecimals(step: number, isInteger: boolean): number {
  if (isInteger) return 0;
  const stepDecimals = String(step).split('.')[1]?.length ?? 0;
  return Math.max(2, stepDecimals);
}

/** Display for amount fields that show their placeholder instead of 0. */
export function blankWhenZero(value: number): string {
  return value ? String(value) : '';
}

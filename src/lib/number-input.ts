/**
 * Text handling shared by the calculator number inputs.
 * While a field is being typed in, the raw text is kept as-is so "4." or "4.0" are not
 * rewritten to "4" before the user finishes typing.
 */

/** Keeps digits, dots and thousands separators. */
export function sanitizeNumberText(input: string): string {
  return input.replace(/[^0-9.,]/g, '');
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
 * Next state of a required number field after a keystroke.
 * Values below min are clamped but the typed text stays (the user may still be typing "0.5" toward a
 * larger number); values above max replace the text with max so the field matches the value used.
 */
export function nextNumberDraft(input: string, min: number, max: number): NumberDraft {
  const text = sanitizeNumberText(input);
  const parsed = parseNumberText(text) ?? 0;
  if (parsed > max) return { text: String(max), value: max };
  return { text, value: Math.max(min, parsed) };
}

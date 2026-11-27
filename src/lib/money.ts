/**
 * Money helpers. Amounts are computed in integer cents and rounded half-up.
 * Conversion between cents (calculation) and dollars (display rows) happens only here.
 */

/** Half-up rounding of a (possibly fractional) cent amount to a whole cent. */
export function roundCents(cents: number): number {
  return Math.round(cents);
}

export function toCents(dollars: number): number {
  return Math.round(dollars * 100);
}

export function toDollars(cents: number): number {
  return cents / 100;
}

/**
 * Money helpers. Amounts are computed in integer cents and rounded half-up.
 * Conversion between cents (calculation) and dollars (display rows) happens only here.
 */

/** Half-up rounding of a (possibly fractional) cent amount to a whole cent. */
export function roundCents(cents: number): number {
  return Math.round(cents);
}

// dollars * 100 can land just below .5 in binary (1.005 * 100 = 100.49999…).
// Trimming to 8 decimals first removes that noise without touching real fractions of a cent.
const CENT_NOISE_DIGITS = 8;

/** Dollars to whole cents, half away from zero. */
export function toCents(dollars: number): number {
  const scaled = Number((Math.abs(dollars) * 100).toFixed(CENT_NOISE_DIGITS));
  return Math.sign(dollars) * Math.round(scaled) || 0; // `|| 0` turns -0 into 0
}

export function toDollars(cents: number): number {
  return cents / 100;
}

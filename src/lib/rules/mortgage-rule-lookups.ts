import { pickUsable, Rule } from './rule';
import { FhaAnnualMipRow, VaFeeBand } from './mortgage-rules';

const FHA_SHORT_TERM_YEARS = 15;

/** VA funding fee % for the down payment band. Integer comparison: down * 100 >= price * min%. */
export function vaFundingFeePercent(
  bands: readonly VaFeeBand[], downCents: number, priceCents: number, firstUse: boolean,
): number {
  const band = [...bands]
    .sort((a, b) => b.minDownPercent - a.minDownPercent)
    .find((b) => downCents * 100 >= priceCents * b.minDownPercent);
  if (!band) return 0;
  return firstUse ? band.firstUsePercent : band.afterFirstUsePercent;
}

export interface ConformingNotice {
  year: number;
  limit: number;
}

/** Above-baseline notice, conventional loans only, compared with the base loan (fees excluded). */
export function conformingLimitNotice(
  baseLoan: number,
  loanType: string,
  today: string | null,
  limits: readonly Rule<{ year: number; baselineOneUnit: number }>[],
): ConformingNotice | null {
  if (loanType !== 'conventional') return null;
  const rule = pickUsable(limits, today);
  if (!rule || baseLoan <= rule.value.baselineOneUnit) return null;
  return { year: rule.value.year, limit: rule.value.baselineOneUnit };
}

function fitsLimit(value: number, limit: number | null): boolean {
  return limit === null || value <= limit;
}

/** First row matching term, base loan and LTV. Rows are ordered from the lowest band up. */
export function fhaAnnualMipRow(
  rows: readonly FhaAnnualMipRow[], termYears: number, baseLoan: number, ltvPercent: number,
): FhaAnnualMipRow | null {
  const termOver15Years = termYears > FHA_SHORT_TERM_YEARS;
  return rows.find((row) => row.termOver15Years === termOver15Years
    && fitsLimit(baseLoan, row.maxBaseLoan)
    && fitsLimit(ltvPercent, row.maxLtvPercent)) ?? null;
}

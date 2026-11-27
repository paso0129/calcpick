import { AmortizationRow } from '@/types/calculator';
import { roundCents, toCents } from '@/lib/money';

const MONTHS_PER_YEAR = 12;

export interface FhaMipTotals {
  firstMonthlyCents: number;
  totalCents: number;
}

/**
 * Estimate: FHA annual MIP for year y = average of that year's 12 scheduled month-end balances
 * of the base loan (upfront MIP excluded) × annual rate / 12. HUD's exact monthly method may differ.
 */
export function fhaAnnualMip(
  baseLoanSchedule: readonly AmortizationRow[],
  annualRatePercent: number,
  chargeMonths: number,
): FhaMipTotals {
  const monthlyForYear = (yearIndex: number): number => {
    const rows = baseLoanSchedule.slice(yearIndex * MONTHS_PER_YEAR, (yearIndex + 1) * MONTHS_PER_YEAR);
    if (rows.length === 0) return 0;
    const averageCents = rows.reduce((sum, row) => sum + toCents(row.balance), 0) / rows.length;
    return roundCents((averageCents * annualRatePercent) / 100 / MONTHS_PER_YEAR);
  };
  let totalCents = 0;
  for (let month = 1; month <= chargeMonths; month++) {
    totalCents += monthlyForYear(Math.floor((month - 1) / MONTHS_PER_YEAR));
  }
  return { firstMonthlyCents: chargeMonths > 0 ? monthlyForYear(0) : 0, totalCents };
}

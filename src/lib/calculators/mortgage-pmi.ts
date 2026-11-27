import { AmortizationRow } from '@/types/calculator';
import { toCents } from '@/lib/money';

// CFPB: PMI ends automatically at 78% of original value (scheduled), or the month after
// the loan's midpoint; you can ask to cancel at 80% (actual balance).
const AUTO_END_PERCENT = 78;
const REQUEST_PERCENT = 80;
const LTV_PMI_THRESHOLD_PERCENT = 80;

/** Integer comparison: loan * 100 > price * 80. */
export function isLtvOver80(loanCents: number, priceCents: number): boolean {
  return loanCents * 100 > priceCents * LTV_PMI_THRESHOLD_PERCENT;
}

function firstMonthAtOrBelow(schedule: readonly AmortizationRow[], priceCents: number, percent: number): number | null {
  const row = schedule.find((r) => toCents(r.balance) * 100 <= priceCents * percent);
  return row ? row.month : null;
}

export interface PmiTiming {
  autoEndMonth: number;
  requestMonth: number | null;
}

/**
 * @param scheduled  original schedule without extra payments
 * @param actual     schedule including extra payments
 */
export function pmiTiming(
  scheduled: readonly AmortizationRow[],
  actual: readonly AmortizationRow[],
  homePriceCents: number,
  termMonths: number,
): PmiTiming {
  const midpointMonth = termMonths / 2 + 1;
  const scheduledAt78 = firstMonthAtOrBelow(scheduled, homePriceCents, AUTO_END_PERCENT) ?? termMonths;
  return {
    autoEndMonth: Math.min(scheduledAt78, midpointMonth),
    requestMonth: firstMonthAtOrBelow(actual, homePriceCents, REQUEST_PERCENT),
  };
}

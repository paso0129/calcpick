/**
 * APR per Regulation Z Appendix J: find the monthly rate i such that
 * amountFinanced = Σ payment_k / (1 + i)^k, then APR = 12 * i * 100.
 * Solved by bisection on i in [0, 1] (0%–1,200% a year).
 */
const MAX_MONTHLY_RATE = 1;
const ITERATIONS = 100;
const MONTHS_PER_YEAR = 12;

function presentValue(payments: readonly number[], monthlyRate: number): number {
  return payments.reduce((sum, payment, index) => sum + payment / Math.pow(1 + monthlyRate, index + 1), 0);
}

export function solveAprPercent(amountFinancedCents: number, paymentsCents: readonly number[]): number {
  if (amountFinancedCents <= 0 || paymentsCents.length === 0) return 0;
  if (presentValue(paymentsCents, 0) <= amountFinancedCents) return 0;
  let low = 0;
  let high = MAX_MONTHLY_RATE;
  for (let i = 0; i < ITERATIONS; i++) {
    const mid = (low + high) / 2;
    if (presentValue(paymentsCents, mid) > amountFinancedCents) low = mid;
    else high = mid;
  }
  return MONTHS_PER_YEAR * ((low + high) / 2) * 100;
}

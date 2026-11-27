import { describe, it, expect } from 'vitest';
import { calculatePersonalLoan } from '@/lib/calculators/personal-loan';
import { buildPersonalLoanResultItems } from './results';

const base = { loanAmount: 15000, loanTerm: 36, interestRate: 8.5 };
const ctx = { loanTerm: 36, interestRate: 8.5, method: 'levelPayment' as const, showFee: false, feeDeducted: true };

describe('buildPersonalLoanResultItems', () => {
  it('no fee: payment, interest, total repaid only', () => {
    const items = buildPersonalLoanResultItems(calculatePersonalLoan(base), ctx);
    expect(items.map((i) => i.label)).toEqual(['Monthly Payment', 'Total Interest', 'Total Repaid']);
    expect(items[1].subtext).toBe('36mo term');
  });

  it('deducted fee shows APR, cash received, fee and cost of borrowing', () => {
    const r = calculatePersonalLoan({ ...base, feeValue: 5 });
    const items = buildPersonalLoanResultItems(r, { ...ctx, showFee: true });
    expect(items.find((i) => i.label === 'APR')?.value).toBe('12.03%');
    expect(items.find((i) => i.label === 'Cash You Receive')?.value).toBe('$14,250.00');
    expect(items.find((i) => i.label === 'Cost of Borrowing')?.value).toBe('$2,796.50');
  });

  it('fixed principal shows the first payment and where it falls to', () => {
    const r = calculatePersonalLoan({ ...base, method: 'fixedPrincipal' });
    const items = buildPersonalLoanResultItems(r, { ...ctx, method: 'fixedPrincipal' });
    expect(items[0]).toMatchObject({ label: 'First Payment', value: '$522.92', subtext: 'falls to $419.50' });
  });

  it('extra payments show the early payoff time', () => {
    const r = calculatePersonalLoan({ ...base, extraMonthly: 200 });
    const items = buildPersonalLoanResultItems(r, ctx);
    expect(items.find((i) => i.label === 'Total Interest')?.subtext).toMatch(/^paid off in /);
  });
});

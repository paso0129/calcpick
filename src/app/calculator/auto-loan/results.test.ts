import { describe, it, expect } from 'vitest';
import { calculateAutoLoan } from '@/lib/calculators/auto-loan';
import { buildAutoLoanResultItems } from './results';

describe('buildAutoLoanResultItems', () => {
  const base = { vehiclePrice: 35000, downPayment: 5000, tradeInValue: 0, loanTerm: 60, interestRate: 5.5 };

  it('hides the Sales Tax cell when no rate is entered', () => {
    const items = buildAutoLoanResultItems(calculateAutoLoan(base), 60, 5.5, false);
    expect(items.map((i) => i.label)).toEqual([
      'Monthly Payment', 'Out-the-Door Price', 'Amount Financed', 'Total Interest', 'Total Repaid', 'Total Cost',
    ]);
    expect(items[5].value).toBe('$39,382.13');
    expect(items[0].value).toBe('$573.03');
  });

  it('shows the Sales Tax cell when a rate is entered', () => {
    const items = buildAutoLoanResultItems(calculateAutoLoan({ ...base, salesTaxRate: 7 }), 60, 5.5, true);
    expect(items.find((i) => i.label === 'Sales Tax')?.value).toBe('$2,450.00');
  });

  it('no loan: amount financed shows $0 and no interest share', () => {
    const items = buildAutoLoanResultItems(calculateAutoLoan({ ...base, downPayment: 40000 }), 60, 5.5, false);
    expect(items.find((i) => i.label === 'Amount Financed')?.value).toBe('$0.00');
    expect(items.find((i) => i.label === 'Total Interest')?.subtext).toBeUndefined();
  });
});

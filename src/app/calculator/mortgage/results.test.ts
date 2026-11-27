import { describe, it, expect } from 'vitest';
import { calculateMortgage } from '@/lib/calculators/mortgage';
import { buildMortgageResultItems } from './results';

const base = { homePrice: 350000, downPayment: 70000, loanTerm: 30, interestRate: 6.5, propertyTax: 3600, homeInsurance: 1200 };

describe('buildMortgageResultItems', () => {
  it('default options keep the original six cells', () => {
    const items = buildMortgageResultItems(calculateMortgage(base), 360, { mortgageInsurance: false, hoa: false });
    expect(items.map((i) => i.label)).toEqual([
      'Monthly Payment', 'Principal & Interest', 'Property Tax', 'Home Insurance', 'Total Interest', 'Total of Payments',
    ]);
    expect(items[0].subtext).toBe('PITI');
  });

  it('PMI and HOA add their cells and cost of borrowing', () => {
    const result = calculateMortgage({ ...base, downPayment: 35000, pmiRate: 0.5, hoa: 250 });
    const items = buildMortgageResultItems(result, 360, { mortgageInsurance: true, hoa: true });
    expect(items.map((i) => i.label)).toContain('Cost of Borrowing');
    expect(items.find((i) => i.label === 'PMI')?.subtext).toBe('ends after month 109 (year 10)');
    expect(items[0].subtext).toBe('PITI + HOA');
  });
});

describe('buildMortgageResultItems FHA/VA', () => {
  it('FHA shows an FHA MIP cell and cost of borrowing', () => {
    const r = calculateMortgage({ ...base, downPayment: 12250, loanType: 'fha', fhaUpfrontRate: 1.75, fhaAnnualRate: 0.55 });
    const items = buildMortgageResultItems(r, 360, { mortgageInsurance: true, insuranceLabel: 'FHA MIP', hoa: false });
    expect(items.find((i) => i.label === 'FHA MIP')).toMatchObject({ value: '$153.87', subtext: 'first year, estimate' });
    expect(items.map((i) => i.label)).toContain('Cost of Borrowing');
  });

  it('VA funding fee alone adds cost of borrowing but no MI cell', () => {
    const r = calculateMortgage({ ...base, downPayment: 0, loanType: 'va', vaFundingFeeRate: 2.15 });
    const items = buildMortgageResultItems(r, 360, { mortgageInsurance: false, hoa: false });
    expect(items.map((i) => i.label)).toEqual([
      'Monthly Payment', 'Principal & Interest', 'Property Tax', 'Home Insurance', 'Total Interest', 'Cost of Borrowing', 'Total of Payments',
    ]);
  });
});

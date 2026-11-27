import { describe, it, expect } from 'vitest';
import { calculateDebtPayoff } from '@/lib/calculators/debt-payoff';
import { buildComparisonItems, buildDebtResultItems, comparisonFootnote } from './results';

const neverCard = { id: '1', name: 'Store card', balance: 10000, rate: 24, minPayment: 200 };
const visa = { id: '1', name: 'Visa', balance: 5000, rate: 18.99, minPayment: 100 };
const loan = { id: '2', name: 'Loan', balance: 10000, rate: 8.5, minPayment: 250 };

describe('buildComparisonItems', () => {
  it('unpaid: months and date say "Not paid off", totals stay plain numbers with a footnote, no checks', () => {
    const s = calculateDebtPayoff([neverCard], 0, 'snowball');
    const a = calculateDebtPayoff([neverCard], 0, 'avalanche');
    const items = buildComparisonItems(s, a);
    const byLabel = Object.fromEntries(items.map((i) => [i.label, i]));
    expect(byLabel['Months to Payoff'].values).toEqual(['Not paid off', 'Not paid off']);
    expect(byLabel['Payoff Date'].values).toEqual(['Not paid off', 'Not paid off']);
    expect(byLabel['Total Interest'].values[0]).toMatch(/^\$[\d,]+\.\d{2}$/);
    expect(comparisonFootnote(s, a)).toBe('Not paid off: Total Interest and Total Payment cover the first 30 years (360 months) only.');
    items.forEach((i) => expect(i.highlight).toBeUndefined());
  });

  it('a tie gets no check on either side', () => {
    const s = calculateDebtPayoff([visa], 0, 'snowball');
    const a = calculateDebtPayoff([visa], 0, 'avalanche');
    buildComparisonItems(s, a).forEach((i) => expect(i.highlight).toBeUndefined());
    expect(comparisonFootnote(s, a)).toBeNull();
  });

  it('the better strategy gets the check when they differ', () => {
    // Small low-rate debt vs big high-rate debt: snowball and avalanche pick different targets.
    const small = { id: '1', name: 'Small', balance: 2000, rate: 5, minPayment: 50 };
    const big = { id: '2', name: 'Big', balance: 10000, rate: 22, minPayment: 250 };
    const s = calculateDebtPayoff([small, big], 200, 'snowball');
    const a = calculateDebtPayoff([small, big], 200, 'avalanche');
    expect(a.totalInterest).toBeLessThan(s.totalInterest);
    const interest = buildComparisonItems(s, a).find((i) => i.label === 'Total Interest');
    expect(interest?.highlight).toBe(1);
  });
});

describe('buildDebtResultItems', () => {
  it('unpaid: debt-free date is "Not paid off" and interest says first 30 years', () => {
    const r = calculateDebtPayoff([neverCard], 0, 'avalanche');
    const other = calculateDebtPayoff([neverCard], 0, 'snowball');
    const items = buildDebtResultItems(r, other, { totalMinPayments: 200, extraPayment: 0, otherLabel: 'snowball' });
    expect(items.find((i) => i.label === 'Debt-Free Date')).toMatchObject({ value: 'Not paid off', subtext: 'within 30 years' });
    expect(items.find((i) => i.label === 'Total Interest')?.subtext).toBe('first 30 years');
    expect(items.find((i) => i.label === 'vs snowball')).toMatchObject({ value: '—', subtext: 'not comparable' });
  });

  it('paid off: shows the date and months', () => {
    const r = calculateDebtPayoff([visa, loan], 200, 'avalanche');
    const other = calculateDebtPayoff([visa, loan], 200, 'snowball');
    const items = buildDebtResultItems(r, other, { totalMinPayments: 350, extraPayment: 200, otherLabel: 'snowball' });
    expect(items.find((i) => i.label === 'Debt-Free Date')).toMatchObject({ value: r.payoffDate, subtext: `${r.payoffMonths} months` });
  });
});

import { describe, it, expect } from 'vitest';
import {
  DEFAULT_AUTO_LOAN_OPTIONS,
  parseAutoLoanOptions,
  autoLoanOptionsParams,
  autoLoanOptionsSummary,
  hasCustomAutoLoanOptions,
} from './auto-loan-options';

const toParams = (r: Record<string, string | number>) =>
  new URLSearchParams(Object.entries(r).map(([k, v]) => [k, String(v)]));

describe('auto loan options', () => {
  it('old share URLs parse to defaults', () => {
    const o = parseAutoLoanOptions(new URLSearchParams('vp=35000&dp=5000'));
    expect(o).toEqual(DEFAULT_AUTO_LOAN_OPTIONS);
    expect(hasCustomAutoLoanOptions(o)).toBe(false);
    expect(autoLoanOptionsParams(o)).toEqual({});
  });

  it('round-trips non-default options', () => {
    const o = {
      salesTaxRate: 7, tradeInReducesTax: false, amountOwed: 10000, rebate: 1000,
      taxBeforeRebate: false, taxableFees: 200, nonTaxableFees: 400,
    };
    const params = autoLoanOptionsParams(o);
    expect(params).toEqual({ tx: 7, tic: 0, ow: 10000, rb: 1000, trb: 0, tf: 200, ntf: 400 });
    expect(parseAutoLoanOptions(toParams(params))).toEqual(o);
  });

  it('broken values fall back to defaults', () => {
    expect(parseAutoLoanOptions(new URLSearchParams('tx=99&ow=-1&tf=abc&tic=2'))).toEqual(DEFAULT_AUTO_LOAN_OPTIONS);
  });

  it('summarizes chosen options', () => {
    expect(autoLoanOptionsSummary(DEFAULT_AUTO_LOAN_OPTIONS)).toBe('');
    expect(autoLoanOptionsSummary({ ...DEFAULT_AUTO_LOAN_OPTIONS, salesTaxRate: 7, amountOwed: 10000, rebate: 1000, taxableFees: 200, nonTaxableFees: 400 }))
      .toBe('Tax 7% · Owed $10,000 · Rebate $1,000 · Fees $600');
  });
});

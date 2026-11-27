import { describe, it, expect } from 'vitest';
import {
  DEFAULT_MORTGAGE_OPTIONS,
  parseMortgageOptions,
  mortgageOptionsParams,
  mortgageOptionsSummary,
  hasCustomMortgageOptions,
} from './mortgage-options';

describe('mortgage options', () => {
  it('old share URLs (no option keys) parse to defaults', () => {
    const opts = parseMortgageOptions(new URLSearchParams('hp=400000&dp=80000'));
    expect(opts).toEqual(DEFAULT_MORTGAGE_OPTIONS);
    expect(hasCustomMortgageOptions(opts)).toBe(false);
  });

  it('round-trips non-default options through share params', () => {
    const opts = { ...DEFAULT_MORTGAGE_OPTIONS, pmiRate: 0.5, hoa: 250, extraMonthly: 200, biweekly: true };
    const params = mortgageOptionsParams(opts);
    expect(params).toEqual({ pmi: 0.5, hoa: 250, xp: 200, bw: 1 });
    const back = parseMortgageOptions(new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)])));
    expect(back).toEqual(opts);
    expect(hasCustomMortgageOptions(back)).toBe(true);
  });

  it('defaults are left out of share params', () => {
    expect(mortgageOptionsParams(DEFAULT_MORTGAGE_OPTIONS)).toEqual({});
  });

  it('broken values fall back to defaults', () => {
    const opts = parseMortgageOptions(new URLSearchParams('pmi=-1&hoa=abc&xp=-5&bw=maybe'));
    expect(opts).toEqual(DEFAULT_MORTGAGE_OPTIONS);
  });

  it('summarizes chosen options in one line', () => {
    expect(mortgageOptionsSummary(DEFAULT_MORTGAGE_OPTIONS)).toBe('');
    expect(mortgageOptionsSummary({ ...DEFAULT_MORTGAGE_OPTIONS, pmiRate: 0.5, hoa: 250, extraMonthly: 200, biweekly: true }))
      .toBe('PMI 0.5% · HOA $250 · Extra $200/mo · Biweekly');
  });
});

describe('mortgage options: loan type, FHA, VA, income', () => {
  it('round-trips FHA/VA/income options', () => {
    const opts = {
      ...DEFAULT_MORTGAGE_OPTIONS, loanType: 'va' as const, fhaUpfrontRate: 1.75, fhaAnnualRate: 0.55,
      vaFirstUse: false, vaExempt: true, vaFeeRate: 2, grossMonthlyIncome: 9000, otherMonthlyDebts: 400,
    };
    const params = mortgageOptionsParams(opts);
    expect(params).toEqual({ lty: 'va', fup: 1.75, fam: 0.55, vfu: 0, vx: 1, vfr: 2, inc: 9000, od: 400 });
    expect(parseMortgageOptions(new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)])))).toEqual(opts);
  });

  it('unknown loan type falls back to conventional', () => {
    expect(parseMortgageOptions(new URLSearchParams('lty=usda')).loanType).toBe('conventional');
  });

  it('summary names the loan type and hides PMI for FHA', () => {
    expect(mortgageOptionsSummary({ ...DEFAULT_MORTGAGE_OPTIONS, loanType: 'fha', pmiRate: 0.5, hoa: 250 })).toBe('FHA · HOA $250');
    expect(mortgageOptionsSummary({ ...DEFAULT_MORTGAGE_OPTIONS, grossMonthlyIncome: 8000 })).toBe('Income');
  });
});

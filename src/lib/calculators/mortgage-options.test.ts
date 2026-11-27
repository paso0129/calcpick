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

import { describe, it, expect } from 'vitest';
import {
  DEFAULT_PERSONAL_LOAN_OPTIONS,
  parsePersonalLoanOptions,
  personalLoanOptionsParams,
  personalLoanOptionsSummary,
  hasCustomPersonalLoanOptions,
  feeMax,
} from './personal-loan-options';

const toParams = (r: Record<string, string | number>) =>
  new URLSearchParams(Object.entries(r).map(([k, v]) => [k, String(v)]));

describe('personal loan options', () => {
  it('old share URLs parse to defaults', () => {
    const o = parsePersonalLoanOptions(new URLSearchParams('la=15000&lt=36&ir=8.5'));
    expect(o).toEqual(DEFAULT_PERSONAL_LOAN_OPTIONS);
    expect(hasCustomPersonalLoanOptions(o)).toBe(false);
  });

  it('round-trips non-default options', () => {
    const o = { feeValue: 300, feeUnit: 'dollar' as const, feeMode: 'added' as const, method: 'fixedPrincipal' as const, extraMonthly: 100 };
    const params = personalLoanOptionsParams(o);
    expect(params).toEqual({ of: 300, ofu: 'dollar', ofm: 'added', rm: 'fixedPrincipal', xp: 100 });
    expect(parsePersonalLoanOptions(toParams(params))).toEqual(o);
  });

  it('percent fee above 15 falls back to 0', () => {
    expect(parsePersonalLoanOptions(new URLSearchParams('of=20&ofu=percent')).feeValue).toBe(0);
    expect(parsePersonalLoanOptions(new URLSearchParams('rm=xyz')).method).toBe('levelPayment');
  });

  it('feeMax is 15% or 15% of the loan amount', () => {
    expect(feeMax('percent', 15000)).toBe(15);
    expect(feeMax('dollar', 15000)).toBe(2250);
  });

  it('summarizes chosen options', () => {
    expect(personalLoanOptionsSummary(DEFAULT_PERSONAL_LOAN_OPTIONS)).toBe('');
    expect(personalLoanOptionsSummary({ feeValue: 5, feeUnit: 'percent', feeMode: 'added', method: 'fixedPrincipal', extraMonthly: 200 }))
      .toBe('Fee 5% added · Fixed principal · Extra $200/mo');
    expect(personalLoanOptionsSummary({ ...DEFAULT_PERSONAL_LOAN_OPTIONS, feeValue: 300, feeUnit: 'dollar' }))
      .toBe('Fee $300');
  });
});

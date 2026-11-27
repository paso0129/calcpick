import { describe, it, expect } from 'vitest';
import { DEFAULT_MORTGAGE_OPTIONS } from '@/lib/calculators/mortgage-options';
import { resolveMortgageRuleInputs } from './mortgage-rule-inputs';

const loan = { homePrice: 350000, downPayment: 0, loanTerm: 30 };
const today = '2026-11-27';

describe('resolveMortgageRuleInputs', () => {
  it('VA: fills the fee from the verified VA.gov table, with a source line', () => {
    const r = resolveMortgageRuleInputs({ ...DEFAULT_MORTGAGE_OPTIONS, loanType: 'va' }, loan, today);
    expect(r.vaFundingFeeRate).toBe(2.15);
    expect(r.vaTableUsable).toBe(true);
    expect(r.vaSourceLine).toBe('Source: VA.gov, rates effective April 7, 2023. Checked Nov 2026.');
  });

  it('VA: after first use, 5% and 10% bands, exempt', () => {
    const va = { ...DEFAULT_MORTGAGE_OPTIONS, loanType: 'va' as const };
    expect(resolveMortgageRuleInputs({ ...va, vaFirstUse: false }, loan, today).vaFundingFeeRate).toBe(3.3);
    expect(resolveMortgageRuleInputs(va, { ...loan, downPayment: 17500 }, today).vaFundingFeeRate).toBe(1.5);
    expect(resolveMortgageRuleInputs(va, { ...loan, downPayment: 35000 }, today).vaFundingFeeRate).toBe(1.25);
    expect(resolveMortgageRuleInputs({ ...va, vaExempt: true }, loan, today).vaFundingFeeRate).toBe(0);
  });

  it('VA: when the table is past review, uses the user rate or null', () => {
    const va = { ...DEFAULT_MORTGAGE_OPTIONS, loanType: 'va' as const };
    const stale = resolveMortgageRuleInputs(va, loan, '2027-07-01');
    expect(stale.vaTableUsable).toBe(false);
    expect(stale.vaFundingFeeRate).toBeNull();
    expect(stale.vaSourceLine).toBeNull();
    expect(resolveMortgageRuleInputs({ ...va, vaFeeRate: 2 }, loan, '2027-07-01').vaFundingFeeRate).toBe(2);
  });

  it('VA before mount (no date yet) prefills nothing', () => {
    expect(resolveMortgageRuleInputs({ ...DEFAULT_MORTGAGE_OPTIONS, loanType: 'va' }, loan, null).vaFundingFeeRate).toBeNull();
  });

  it('FHA: unverified rules leave the rates to the user and charge MIP for the full term', () => {
    const r = resolveMortgageRuleInputs({ ...DEFAULT_MORTGAGE_OPTIONS, loanType: 'fha' }, loan, today);
    expect(r.fhaUpfrontRate).toBeNull();
    expect(r.fhaAnnualRate).toBeNull();
    expect(r.fhaMipMonths).toBeNull();
    expect(r.fhaTableUsable).toBe(false);
    const entered = resolveMortgageRuleInputs({ ...DEFAULT_MORTGAGE_OPTIONS, loanType: 'fha', fhaUpfrontRate: 1.75, fhaAnnualRate: 0.55 }, loan, today);
    expect(entered.fhaUpfrontRate).toBe(1.75);
    expect(entered.fhaAnnualRate).toBe(0.55);
  });
});

import { describe, it, expect } from 'vitest';
import { calculateMortgage } from '@/lib/calculators/mortgage';
import { infoMessages, missingCostMessages } from './notice-messages';

const base = { homePrice: 350000, downPayment: 35000, loanTerm: 30, interestRate: 6.5, propertyTax: 3600, homeInsurance: 1200 };

describe('mortgage notice messages', () => {
  it('lists missing costs', () => {
    expect(missingCostMessages({ pmi: true, fhaMip: false, vaFee: true })).toEqual([
      { id: 'pmi-missing', text: 'PMI not included — enter your rate under More options.' },
      { id: 'va-missing', text: 'VA funding fee not included — enter the rate from your Loan Estimate.' },
    ]);
    expect(missingCostMessages({ pmi: false, fhaMip: false, vaFee: false })).toEqual([]);
  });

  it('PMI end, conforming limit and ratios', () => {
    const result = calculateMortgage({ ...base, pmiRate: 0.5 });
    const messages = infoMessages({
      result, loanType: 'conventional', conforming: { year: 2026, limit: 832750 },
      ratios: { housingPercent: 27.44, totalPercent: 34.1 }, fhaTableUsable: false,
    });
    expect(messages.map((m) => m.id)).toEqual(['pmi-end', 'conforming-limit', 'debt-ratios']);
    expect(messages[0].text).toMatch(/^PMI ends automatically after month 109 \(year 10\)\. You can ask to cancel from month 95\./);
    expect(messages[1].text).toBe('Above the 2026 baseline conforming limit ($832,750). Limits are higher in some counties.');
    expect(messages[2].text).toMatch(/^Housing ratio 27\.4% · Total debt ratio 34\.1%\./);
  });

  it('FHA estimate note only when MIP is included', () => {
    const fha = calculateMortgage({ ...base, downPayment: 12250, loanType: 'fha', fhaUpfrontRate: 1.75, fhaAnnualRate: 0.55 });
    const ctx = { result: fha, loanType: 'fha' as const, conforming: null, ratios: null, fhaTableUsable: false };
    expect(infoMessages(ctx)[0].text).toMatch(/^FHA annual MIP is an estimate.*full term/);
    const blank = calculateMortgage({ ...base, loanType: 'fha', fhaAnnualRate: null });
    expect(infoMessages({ ...ctx, result: blank })).toEqual([]);
  });
});

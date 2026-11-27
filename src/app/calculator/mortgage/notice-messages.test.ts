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
      ratios: { housingPercent: 27.44, totalPercent: 34.1 }, fhaTableUsable: false, today: '2026-11-27',
    });
    expect(messages.map((m) => m.id)).toEqual(['pmi-end', 'conforming-limit', 'debt-ratios']);
    expect(messages[0].text).toBe('PMI ends after month 109 (year 10). You can ask to cancel from month 95.');
    expect(messages[1].text).toBe('Above the 2026 baseline conforming limit ($832,750). Limits are higher in some counties.');
    expect(messages[2].text).toMatch(/^Housing ratio 27\.4% · Total debt ratio 34\.1%\./);
  });

  it('FHA estimate note only when MIP is included', () => {
    const fha = calculateMortgage({ ...base, downPayment: 12250, loanType: 'fha', fhaUpfrontRate: 1.75, fhaAnnualRate: 0.55 });
    const ctx = { result: fha, loanType: 'fha' as const, conforming: null, ratios: null, fhaTableUsable: false, today: '2026-11-27' };
    expect(infoMessages(ctx)[0].text).toMatch(/^FHA annual MIP is an estimate.*full term/);
    const blank = calculateMortgage({ ...base, loanType: 'fha', fhaAnnualRate: null });
    expect(infoMessages({ ...ctx, result: blank })).toEqual([]);
  });

  it('PMI end and conforming notices carry a short official source link while the rule is usable', () => {
    const result = calculateMortgage({ ...base, pmiRate: 0.5 });
    const ctx = { result, loanType: 'conventional' as const, conforming: { year: 2026, limit: 832750 }, ratios: null, fhaTableUsable: false };
    const [pmi, limit] = infoMessages({ ...ctx, today: '2026-11-27' });
    expect(pmi.source).toEqual({ label: 'Source: CFPB', url: expect.stringContaining('consumerfinance.gov') });
    expect(limit.source).toEqual({ label: 'Source: FHFA', url: expect.stringContaining('fhfa.gov') });
    expect(infoMessages({ ...ctx, today: null })[0].source).toBeUndefined();
  });

  it('PMI end without a request month is one sentence', async () => {
    const { calculateMortgage: calc } = await import('@/lib/calculators/mortgage');
    const result = { ...calc({ ...base, pmiRate: 0.5 }), pmiRequestMonth: null };
    const [pmi] = infoMessages({ result, loanType: 'conventional', conforming: null, ratios: null, fhaTableUsable: false, today: null });
    expect(pmi.text).toBe('PMI ends after month 109 (year 10).');
  });
});

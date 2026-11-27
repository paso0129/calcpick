import { describe, it, expect } from 'vitest';
import { amortize, AmortizationInput } from './amortization';

const base = (over: Partial<AmortizationInput> = {}): AmortizationInput => ({
  principalCents: 28_000_000,
  annualRatePercent: 6.5,
  termMonths: 360,
  method: 'levelPayment',
  extraMonthlyCents: 0,
  ...over,
});

describe('amortize', () => {
  it('computes the default $280,000 / 6.5% / 30yr example', () => {
    const out = amortize(base());
    expect(out.scheduledPaymentCents).toBe(176979);
    expect(out.totalInterestCents).toBe(35712512);
    expect(out.payoffMonths).toBe(360);
    expect(out.schedule[359].balance).toBe(0);
  });

  it('computes $315,000 / 6.5% / 30yr', () => {
    const out = amortize(base({ principalCents: 31_500_000 }));
    expect(out.scheduledPaymentCents).toBe(199101);
    expect(out.totalInterestCents).toBe(40176834);
  });

  it('an extra $200 a month ends in 273 months', () => {
    const out = amortize(base({ extraMonthlyCents: 20000 }));
    expect(out.payoffMonths).toBe(273);
    expect(out.totalInterestCents).toBe(25584158);
  });

  it('biweekly-equivalent extra ($147.48) ends in 290 months', () => {
    const out = amortize(base({ extraMonthlyCents: 14748 }));
    expect(out.payoffMonths).toBe(290);
  });

  it('0% rate pays P / n with no interest', () => {
    const out = amortize(base({ principalCents: 24_000_000, annualRatePercent: 0, termMonths: 240 }));
    expect(out.scheduledPaymentCents).toBe(100000);
    expect(out.totalInterestCents).toBe(0);
    expect(out.schedule[239].balance).toBe(0);
  });

  it('fixed principal: $15,000 / 8.5% / 36 months', () => {
    const out = amortize(base({
      principalCents: 1_500_000, annualRatePercent: 8.5, termMonths: 36, method: 'fixedPrincipal',
    }));
    expect(out.schedule[0].principal).toBe(416.67);
    expect(out.scheduledPaymentCents).toBe(52292);
    expect(out.schedule[35].payment).toBe(419.5);
    expect(out.totalInterestCents).toBe(196560);
    expect(out.schedule[35].balance).toBe(0);
  });

  it('schedule principal sums to the original principal to the cent', () => {
    for (const method of ['levelPayment', 'fixedPrincipal'] as const) {
      const out = amortize(base({ principalCents: 1_234_567, termMonths: 37, method, annualRatePercent: 7.3 }));
      const sumCents = out.schedule.reduce((s, r) => s + Math.round(r.principal * 100), 0);
      expect(sumCents).toBe(1_234_567);
    }
  });

  it('totalPaidCents equals principal plus interest', () => {
    const out = amortize(base({ extraMonthlyCents: 5000 }));
    expect(out.totalPaidCents).toBe(28_000_000 + out.totalInterestCents);
  });

  it('extra payment larger than balance ends in one month', () => {
    const out = amortize(base({ extraMonthlyCents: 1e12 }));
    expect(out.payoffMonths).toBe(1);
    expect(out.schedule).toHaveLength(1);
    expect(out.schedule[0].balance).toBe(0);
    expect(out.totalPaidCents).toBe(28_000_000 + out.totalInterestCents);
  });

  it('zero principal returns an empty schedule', () => {
    const out = amortize(base({ principalCents: 0 }));
    expect(out.scheduledPaymentCents).toBe(0);
    expect(out.schedule).toHaveLength(0);
    expect(out.payoffMonths).toBe(0);
  });

  it('does not mutate the input object', () => {
    const input = Object.freeze(base({ extraMonthlyCents: 100 }));
    expect(() => amortize(input)).not.toThrow();
    expect(input.extraMonthlyCents).toBe(100);
  });
});

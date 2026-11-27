import { describe, it, expect } from 'vitest';
import { calculateCompoundInterest } from './compound-interest';

describe('calculateCompoundInterest', () => {
  it('with no contributions and no interest, balance equals initial investment', () => {
    // Arrange
    const input = {
      initialInvestment: 10000,
      monthlyContribution: 0,
      annualRate: 0,
      years: 5,
      compoundFrequency: 12,
    };

    // Act
    const result = calculateCompoundInterest(input);

    // Assert
    expect(result.finalBalance).toBeCloseTo(10000, 2);
    expect(result.totalContributions).toBeCloseTo(10000, 2);
    expect(result.totalInterest).toBeCloseTo(0, 2);
    expect(result.yearlyBreakdown).toHaveLength(5);
  });

  it('grows initial investment with monthly compounding over 10 years', () => {
    // Arrange
    const input = {
      initialInvestment: 1000,
      monthlyContribution: 0,
      annualRate: 6,
      years: 10,
      compoundFrequency: 12,
    };

    // Act
    const result = calculateCompoundInterest(input);

    // Assert
    // FV = 1000 * (1 + 0.06/12)^120 ≈ 1819.40
    expect(result.finalBalance).toBeCloseTo(1819.4, 0);
    expect(result.totalContributions).toBeCloseTo(1000, 2);
  });

  it('includes monthly contributions in totalContributions', () => {
    // Arrange
    const input = {
      initialInvestment: 5000,
      monthlyContribution: 200,
      annualRate: 5,
      years: 3,
      compoundFrequency: 12,
    };

    // Act
    const result = calculateCompoundInterest(input);

    // Assert
    // Initial 5000 + 200 * 36 = 12200
    expect(result.totalContributions).toBeCloseTo(12200, 2);
    expect(result.finalBalance).toBeGreaterThan(result.totalContributions);
  });

  it('yearlyBreakdown balance grows monotonically with positive rate and contributions', () => {
    // Arrange
    const input = {
      initialInvestment: 2000,
      monthlyContribution: 100,
      annualRate: 5,
      years: 5,
      compoundFrequency: 12,
    };

    // Act
    const result = calculateCompoundInterest(input);

    // Assert
    for (let i = 1; i < result.yearlyBreakdown.length; i++) {
      expect(result.yearlyBreakdown[i].balance).toBeGreaterThan(
        result.yearlyBreakdown[i - 1].balance,
      );
    }
  });

  it('annual vs monthly compounding produce close but distinct balances', () => {
    // Arrange
    const base = {
      initialInvestment: 10000,
      monthlyContribution: 0,
      annualRate: 8,
      years: 10,
    };

    // Act
    const annually = calculateCompoundInterest({
      ...base,
      compoundFrequency: 1,
    });
    const monthly = calculateCompoundInterest({
      ...base,
      compoundFrequency: 12,
    });

    // Assert
    expect(monthly.finalBalance).toBeGreaterThan(annually.finalBalance);
    expect(monthly.finalBalance - annually.finalBalance).toBeLessThan(
      annually.finalBalance,
    );
  });

  it('totalInterest = finalBalance - totalContributions', () => {
    // Arrange
    const input = {
      initialInvestment: 1500,
      monthlyContribution: 50,
      annualRate: 7,
      years: 4,
      compoundFrequency: 12,
    };

    // Act
    const result = calculateCompoundInterest(input);

    // Assert
    expect(result.totalInterest).toBeCloseTo(
      result.finalBalance - result.totalContributions,
      4,
    );
  });

  it('handles 0 years (returns empty breakdown)', () => {
    // Arrange
    const input = {
      initialInvestment: 5000,
      monthlyContribution: 100,
      annualRate: 5,
      years: 0,
      compoundFrequency: 12,
    };

    // Act
    const result = calculateCompoundInterest(input);

    // Assert
    expect(result.yearlyBreakdown).toHaveLength(0);
    expect(result.finalBalance).toBeCloseTo(5000, 2);
    expect(result.totalContributions).toBeCloseTo(5000, 2);
  });
});

describe('compound interest: APY, timing, semiannual, inflation', () => {
  const base = { initialInvestment: 10000, monthlyContribution: 500, annualRate: 7, years: 20, compoundFrequency: 12 };
  const round2 = (n: number) => Math.round(n * 100) / 100;

  it('start-of-month contributions (current behavior): $302,370.09', () => {
    expect(round2(calculateCompoundInterest(base).finalBalance)).toBe(302370.09);
  });

  it('end-of-month contributions: $300,850.72', () => {
    expect(round2(calculateCompoundInterest({ ...base, contributionTiming: 'end' }).finalBalance)).toBe(300850.72);
  });

  it('semiannual compounding earns interest: $302,121.21', () => {
    const r = calculateCompoundInterest({ ...base, compoundFrequency: 2 });
    expect(round2(r.finalBalance)).toBe(302121.21);
    expect(r.totalInterest).toBeGreaterThan(0);
  });

  it('reports APY: 5% monthly 5.1162%, daily 5.1267%', () => {
    const monthly = calculateCompoundInterest({ ...base, annualRate: 5, compoundFrequency: 12 });
    const daily = calculateCompoundInterest({ ...base, annualRate: 5, compoundFrequency: 365 });
    expect(monthly.apy).toBeCloseTo(5.1162, 4);
    expect(daily.apy).toBeCloseTo(5.1267, 4);
    expect(monthly.nominalRate).toBe(5);
  });

  it('APY input: 4.5% APY daily is 4.4020% nominal and grows exactly to P(1+apy) in a year', () => {
    const r = calculateCompoundInterest({
      initialInvestment: 10000, monthlyContribution: 0, annualRate: 4.5, years: 1, compoundFrequency: 365, rateType: 'apy',
    });
    expect(r.nominalRate).toBeCloseTo(4.402, 3);
    expect(r.apy).toBeCloseTo(4.5, 10);
    expect(r.finalBalance).toBeCloseTo(10450, 6);
  });

  it('APY → nominal → APY round-trips for every frequency', () => {
    [1, 2, 4, 12, 365].forEach((n) => {
      const r = calculateCompoundInterest({ ...base, annualRate: 6, compoundFrequency: n, rateType: 'apy' });
      expect(r.apy).toBeCloseTo(6, 10);
    });
  });

  it('annual compounding: APY equals nominal', () => {
    expect(calculateCompoundInterest({ ...base, compoundFrequency: 1 }).apy).toBeCloseTo(7, 10);
  });

  it('APY 0% gives nominal 0%', () => {
    expect(calculateCompoundInterest({ ...base, annualRate: 0, rateType: 'apy' }).nominalRate).toBe(0);
  });

  it('inflation-adjusted balance only when a rate is entered', () => {
    const r = calculateCompoundInterest({ ...base, inflationRate: 3 });
    expect(r.realBalance).toBeCloseTo(r.finalBalance / Math.pow(1.03, 20), 6);
    expect(calculateCompoundInterest(base).realBalance).toBeNull();
    expect(calculateCompoundInterest({ ...base, inflationRate: null }).realBalance).toBeNull();
  });

  it('with no monthly contribution, timing does not matter', () => {
    const a = calculateCompoundInterest({ ...base, monthlyContribution: 0 });
    const b = calculateCompoundInterest({ ...base, monthlyContribution: 0, contributionTiming: 'end' });
    expect(a.finalBalance).toBeCloseTo(b.finalBalance, 8);
  });
});

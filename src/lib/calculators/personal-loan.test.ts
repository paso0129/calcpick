import { describe, it, expect } from 'vitest';
import { calculatePersonalLoan } from './personal-loan';

describe('calculatePersonalLoan', () => {
  it('computes monthly payment for a standard 36-month personal loan', () => {
    // Arrange
    const input = {
      loanAmount: 10000,
      loanTerm: 36,
      interestRate: 8,
    };

    // Act
    const result = calculatePersonalLoan(input);

    // Assert
    // P=10000, r=0.00667, n=36 → ~313.36
    expect(result.monthlyPayment).toBeCloseTo(313.36, 0);
    expect(result.schedule).toHaveLength(36);
  });

  it('schedule payment equals monthlyPayment on every row except the last', () => {
    // Arrange
    const result = calculatePersonalLoan({
      loanAmount: 5000,
      loanTerm: 24,
      interestRate: 7.5,
    });

    // Act / Assert
    result.schedule.slice(0, -1).forEach((row) => {
      expect(row.payment).toBe(result.monthlyPayment);
    });
  });

  it('totalInterest equals totalPayment - loanAmount', () => {
    // Arrange
    const input = { loanAmount: 15000, loanTerm: 60, interestRate: 9 };

    // Act
    const result = calculatePersonalLoan(input);

    // Assert
    expect(result.totalInterest).toBeCloseTo(
      result.totalPayment - input.loanAmount,
      2,
    );
    expect(result.totalInterest).toBeGreaterThan(0);
  });

  it('handles 0% APR loans (e.g. promotional)', () => {
    // Arrange
    const input = { loanAmount: 6000, loanTerm: 24, interestRate: 0 };

    // Act
    const result = calculatePersonalLoan(input);

    // Assert
    expect(result.monthlyPayment).toBeCloseTo(250, 2);
    expect(result.totalInterest).toBeCloseTo(0, 2);
  });

  it('higher interest rate yields higher total interest', () => {
    // Arrange
    const low = calculatePersonalLoan({
      loanAmount: 10000,
      loanTerm: 36,
      interestRate: 5,
    });
    const high = calculatePersonalLoan({
      loanAmount: 10000,
      loanTerm: 36,
      interestRate: 15,
    });

    // Act / Assert
    expect(high.totalInterest).toBeGreaterThan(low.totalInterest);
    expect(high.monthlyPayment).toBeGreaterThan(low.monthlyPayment);
  });

  it('handles very large loan amounts without precision blow-up', () => {
    // Arrange
    const input = {
      loanAmount: 1_000_000,
      loanTerm: 120,
      interestRate: 10,
    };

    // Act
    const result = calculatePersonalLoan(input);

    // Assert
    expect(Number.isFinite(result.monthlyPayment)).toBe(true);
    expect(result.monthlyPayment).toBeGreaterThan(0);
    const last = result.schedule[result.schedule.length - 1];
    expect(last.balance).toBe(0);
  });
});

describe('calculatePersonalLoan origination fee, APR, method, extra', () => {
  const base = { loanAmount: 15000, loanTerm: 36, interestRate: 8.5 };
  const apr2 = (n: number) => Number(n.toFixed(2));

  it('no fee: APR equals the interest rate', () => {
    const r = calculatePersonalLoan(base);
    expect(r.monthlyPayment).toBe(473.51);
    expect(r.totalInterest).toBe(2046.5);
    expect(r.cashReceived).toBe(15000);
    expect(apr2(r.apr)).toBe(8.5);
    expect(r.fee).toBe(0);
  });

  it('5% fee deducted: receive $14,250, APR 12.03%', () => {
    const r = calculatePersonalLoan({ ...base, feeValue: 5, feeUnit: 'percent', feeMode: 'deducted' });
    expect(r.fee).toBe(750);
    expect(r.monthlyPayment).toBe(473.51);
    expect(r.cashReceived).toBe(14250);
    expect(apr2(r.apr)).toBe(12.03);
    expect(r.totalPayment).toBe(17046.5);
    expect(r.costOfBorrowing).toBe(2796.5);
  });

  it('5% fee added: payment $497.19, APR 11.86%', () => {
    const r = calculatePersonalLoan({ ...base, feeValue: 5, feeUnit: 'percent', feeMode: 'added' });
    expect(r.principal).toBe(15750);
    expect(r.monthlyPayment).toBe(497.19);
    expect(r.totalInterest).toBe(2148.79);
    expect(r.cashReceived).toBe(15000);
    expect(apr2(r.apr)).toBe(11.86);
  });

  it('fixed principal: first $522.92, last $419.50, interest $1,965.60', () => {
    const r = calculatePersonalLoan({ ...base, method: 'fixedPrincipal' });
    expect(r.firstPayment).toBe(522.92);
    expect(r.lastPayment).toBe(419.5);
    expect(r.totalInterest).toBe(1965.6);
    expect(apr2(r.apr)).toBe(8.5);
  });

  it('12 months, 15% fee: APR 40.28% deducted, 35.68% added', () => {
    const deducted = calculatePersonalLoan({ ...base, loanTerm: 12, feeValue: 15, feeUnit: 'percent', feeMode: 'deducted' });
    const added = calculatePersonalLoan({ ...base, loanTerm: 12, feeValue: 15, feeUnit: 'percent', feeMode: 'added' });
    expect(deducted.monthlyPayment).toBe(1308.3);
    expect(deducted.cashReceived).toBe(12750);
    expect(apr2(deducted.apr)).toBe(40.28);
    expect(added.monthlyPayment).toBe(1504.54);
    expect(apr2(added.apr)).toBe(35.68);
  });

  it('dollar fee is used as-is', () => {
    const r = calculatePersonalLoan({ ...base, feeValue: 300, feeUnit: 'dollar', feeMode: 'deducted' });
    expect(r.fee).toBe(300);
    expect(r.cashReceived).toBe(14700);
  });

  it('0% rate with a fee still gives APR > 0', () => {
    const r = calculatePersonalLoan({ ...base, interestRate: 0, feeValue: 3, feeUnit: 'percent' });
    expect(r.apr).toBeGreaterThan(0);
  });

  it('0% rate, no fee: APR 0', () => {
    expect(calculatePersonalLoan({ ...base, interestRate: 0 }).apr).toBe(0);
  });

  it('Total repaid − cash received = cost of borrowing in both fee modes', () => {
    (['deducted', 'added'] as const).forEach((feeMode) => {
      const r = calculatePersonalLoan({ ...base, feeValue: 4, feeUnit: 'percent', feeMode });
      expect(Math.round((r.totalPayment - r.cashReceived) * 100)).toBe(Math.round(r.costOfBorrowing * 100));
    });
  });

  it('extra payments shorten the loan but do not change APR', () => {
    const plain = calculatePersonalLoan({ ...base, feeValue: 5, feeUnit: 'percent' });
    const extra = calculatePersonalLoan({ ...base, feeValue: 5, feeUnit: 'percent', extraMonthly: 200 });
    expect(extra.payoffMonths).toBeLessThan(36);
    expect(extra.totalInterest).toBeLessThan(plain.totalInterest);
    expect(apr2(extra.apr)).toBe(apr2(plain.apr));
  });

  it('84-month term gives 84 schedule rows', () => {
    expect(calculatePersonalLoan({ ...base, loanTerm: 84 }).schedule).toHaveLength(84);
  });
});

describe('personal loan first/last payment basis', () => {
  it('first and last payments come from the scheduled plan, even with extra payments', () => {
    const base = { loanAmount: 15000, loanTerm: 36, interestRate: 8.5, method: 'fixedPrincipal' as const };
    const withExtra = calculatePersonalLoan({ ...base, extraMonthly: 300 });
    expect(withExtra.firstPayment).toBe(522.92);
    expect(withExtra.lastPayment).toBe(419.5);
    expect(withExtra.payoffMonths).toBeLessThan(36);
  });
});

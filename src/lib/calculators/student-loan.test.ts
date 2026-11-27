import { describe, it, expect } from 'vitest';
import {
  calculateStudentLoan,
  compareStudentLoanPlans,
} from './student-loan';

describe('calculateStudentLoan', () => {
  it('standard plan produces 120-month schedule and labels correctly', () => {
    // Arrange
    const input = {
      loanAmount: 30000,
      interestRate: 6,
      plan: 'standard' as const,
    };

    // Act
    const result = calculateStudentLoan(input);

    // Assert
    expect(result.plan).toBe('Standard (10 years)');
    expect(result.schedule).toHaveLength(120);
    // Standard P=30000, r=0.005, n=120 → ~333.06
    expect(result.monthlyPayment).toBeCloseTo(333.06, 0);
  });

  it('extended plan produces 300-month schedule with lower monthly payment than standard', () => {
    // Arrange
    const standard = calculateStudentLoan({
      loanAmount: 50000,
      interestRate: 5,
      plan: 'standard',
    });
    const extended = calculateStudentLoan({
      loanAmount: 50000,
      interestRate: 5,
      plan: 'extended',
    });

    // Act / Assert
    expect(extended.plan).toBe('Extended (25 years)');
    expect(extended.schedule).toHaveLength(300);
    expect(extended.monthlyPayment).toBeLessThan(standard.monthlyPayment);
    expect(extended.totalInterest).toBeGreaterThan(standard.totalInterest);
  });

  it('graduated plan starts low and ramps up', () => {
    // Arrange
    const input = {
      loanAmount: 40000,
      interestRate: 6,
      plan: 'graduated' as const,
    };

    // Act
    const result = calculateStudentLoan(input);

    // Assert
    expect(result.plan).toBe('Graduated (10 years)');
    expect(result.schedule).toHaveLength(120);
    // Payment at month 1 should be less than payment at month 60 (period grows)
    expect(result.schedule[0].payment).toBeLessThan(result.schedule[60].payment);
  });

  it('totalInterest equals totalPayment - principal', () => {
    // Arrange
    const input = {
      loanAmount: 20000,
      interestRate: 5,
      plan: 'standard' as const,
    };

    // Act
    const result = calculateStudentLoan(input);

    // Assert
    expect(result.totalInterest).toBeCloseTo(
      result.totalPayment - input.loanAmount,
      0,
    );
  });

  it('handles 0% interest rate on standard plan', () => {
    // Arrange
    const input = {
      loanAmount: 12000,
      interestRate: 0,
      plan: 'standard' as const,
    };

    // Act
    const result = calculateStudentLoan(input);

    // Assert
    expect(result.monthlyPayment).toBeCloseTo(100, 2);
    expect(result.totalInterest).toBeCloseTo(0, 2);
  });
});

describe('compareStudentLoanPlans', () => {
  it('returns 3 plan results in standard / extended / graduated order', () => {
    // Arrange / Act
    const plans = compareStudentLoanPlans(25000, 6);

    // Assert
    expect(plans).toHaveLength(3);
    expect(plans[0].plan).toBe('Standard (10 years)');
    expect(plans[1].plan).toBe('Extended (25 years)');
    expect(plans[2].plan).toBe('Graduated (10 years)');
  });

  it('all plan results have positive monthly payments and schedules', () => {
    // Arrange / Act
    const plans = compareStudentLoanPlans(35000, 4.5);

    // Assert
    plans.forEach((p) => {
      expect(p.monthlyPayment).toBeGreaterThan(0);
      expect(p.schedule.length).toBeGreaterThan(0);
    });
  });
});

describe('student loan cent rules', () => {
  it('standard and graduated schedules end at exactly zero', () => {
    (['standard', 'extended', 'graduated'] as const).forEach((plan) => {
      const result = calculateStudentLoan({ loanAmount: 37_500, interestRate: 6.53, plan });
      expect(result.schedule[result.schedule.length - 1].balance).toBe(0);
    });
  });
});

describe('student loan extra payments', () => {
  it('standard plan: extra payment shortens payoff and saves interest', () => {
    const plain = calculateStudentLoan({ loanAmount: 30000, interestRate: 6, plan: 'standard' });
    const extra = calculateStudentLoan({ loanAmount: 30000, interestRate: 6, plan: 'standard', extraMonthly: 100 });
    expect(plain.payoffMonths).toBe(120);
    expect(plain.interestSaved).toBe(0);
    expect(extra.payoffMonths).toBeLessThan(120);
    expect(extra.interestSaved).toBeGreaterThan(0);
    expect(extra.interestSaved).toBeCloseTo(plain.totalInterest - extra.totalInterest, 2);
    expect(extra.schedule[extra.schedule.length - 1].balance).toBe(0);
  });

  it('graduated plan: extra goes to principal each month', () => {
    const plain = calculateStudentLoan({ loanAmount: 40000, interestRate: 6, plan: 'graduated' });
    const extra = calculateStudentLoan({ loanAmount: 40000, interestRate: 6, plan: 'graduated', extraMonthly: 150 });
    expect(extra.payoffMonths).toBeLessThan(plain.payoffMonths);
    expect(extra.totalInterest).toBeLessThan(plain.totalInterest);
    expect(extra.schedule[extra.schedule.length - 1].balance).toBe(0);
  });

  it('extra larger than the balance ends in one month', () => {
    const r = calculateStudentLoan({ loanAmount: 1000, interestRate: 5, plan: 'graduated', extraMonthly: 5000 });
    expect(r.payoffMonths).toBe(1);
  });

  it('compareStudentLoanPlans passes extra to every plan', () => {
    compareStudentLoanPlans(25000, 6, 100).forEach((p) => expect(p.interestSaved).toBeGreaterThan(0));
  });
});

describe('student loan monthly payment with extra', () => {
  it('monthlyPayment stays the scheduled payment', () => {
    const plain = calculateStudentLoan({ loanAmount: 30000, interestRate: 6, plan: 'standard' });
    const extra = calculateStudentLoan({ loanAmount: 30000, interestRate: 6, plan: 'standard', extraMonthly: 100 });
    expect(extra.monthlyPayment).toBe(plain.monthlyPayment);
  });
});

describe('student loan against the standard payment formula', () => {
  // M = P·r / (1 − (1 + r)^−n), computed independently:
  // $30,000, 6%, 120 months: 150 / (1 − 1.005^−120) = 333.0615 → $333.06
  // $10,000, 5%, 120 months: 41.6667 / (1 − 1.0041667^−120) = 106.0655 → $106.07
  it('$30,000 at 6% for 10 years is $333.06 a month', () => {
    expect(calculateStudentLoan({ loanAmount: 30000, interestRate: 6, plan: 'standard' }).monthlyPayment).toBe(333.06);
  });
  it('$10,000 at 5% for 10 years is $106.07 a month', () => {
    expect(calculateStudentLoan({ loanAmount: 10000, interestRate: 5, plan: 'standard' }).monthlyPayment).toBe(106.07);
  });
});

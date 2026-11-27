import { describe, it, expect } from 'vitest';
import { calculateAutoLoan } from './auto-loan';

describe('calculateAutoLoan', () => {
  it('computes monthly payment for a typical 60-month auto loan', () => {
    // Arrange
    const input = {
      vehiclePrice: 30000,
      downPayment: 3000,
      tradeInValue: 2000,
      loanTerm: 60,
      interestRate: 6,
    };

    // Act
    const result = calculateAutoLoan(input);

    // Assert
    // principal=25000, r=0.005, n=60 → ~483.32
    expect(result.monthlyPayment).toBeCloseTo(483.32, 0);
    expect(result.schedule).toHaveLength(60);
  });

  it('subtracts both down payment and trade-in from principal', () => {
    // Arrange
    const noDown = calculateAutoLoan({
      vehiclePrice: 20000,
      downPayment: 0,
      tradeInValue: 0,
      loanTerm: 36,
      interestRate: 0,
    });
    const withDown = calculateAutoLoan({
      vehiclePrice: 20000,
      downPayment: 2000,
      tradeInValue: 3000,
      loanTerm: 36,
      interestRate: 0,
    });

    // Act / Assert
    expect(noDown.monthlyPayment).toBeCloseTo(20000 / 36, 2);
    expect(withDown.monthlyPayment).toBeCloseTo(15000 / 36, 2);
  });

  it('totalPayment equals the sum of schedule payments', () => {
    // Arrange
    const input = {
      vehiclePrice: 28000,
      downPayment: 4000,
      tradeInValue: 0,
      loanTerm: 48,
      interestRate: 5.5,
    };

    // Act
    const result = calculateAutoLoan(input);

    // Assert
    const scheduleCents = result.schedule.reduce((s, r) => s + Math.round(r.payment * 100), 0);
    expect(Math.round(result.totalPayment * 100)).toBe(scheduleCents);
    expect(result.totalInterest).toBeCloseTo(
      result.totalPayment - (28000 - 4000),
      2,
    );
  });

  it('handles 0% APR (manufacturer promo) without NaN', () => {
    // Arrange
    const input = {
      vehiclePrice: 24000,
      downPayment: 0,
      tradeInValue: 0,
      loanTerm: 60,
      interestRate: 0,
    };

    // Act
    const result = calculateAutoLoan(input);

    // Assert
    expect(result.monthlyPayment).toBeCloseTo(400, 2);
    expect(result.totalInterest).toBeCloseTo(0, 2);
  });

  it('shorter term means higher monthly payment but lower total interest', () => {
    // Arrange
    const base = {
      vehiclePrice: 25000,
      downPayment: 5000,
      tradeInValue: 0,
      interestRate: 6,
    };

    // Act
    const short = calculateAutoLoan({ ...base, loanTerm: 36 });
    const long = calculateAutoLoan({ ...base, loanTerm: 72 });

    // Assert
    expect(short.monthlyPayment).toBeGreaterThan(long.monthlyPayment);
    expect(short.totalInterest).toBeLessThan(long.totalInterest);
  });

  it('ends with near-zero balance', () => {
    // Arrange
    const input = {
      vehiclePrice: 22000,
      downPayment: 2000,
      tradeInValue: 0,
      loanTerm: 48,
      interestRate: 4.9,
    };

    // Act
    const result = calculateAutoLoan(input);
    const last = result.schedule[result.schedule.length - 1];

    // Assert
    expect(last.balance).toBe(0);
  });
});

describe('calculateAutoLoan taxes, fees, rebate, trade-in payoff', () => {
  const example = {
    vehiclePrice: 35000,
    downPayment: 3000,
    tradeInValue: 8000,
    loanTerm: 60,
    interestRate: 6.5,
    salesTaxRate: 7,
    amountOwed: 10000,
    rebate: 1000,
    taxBeforeRebate: true,
    taxableFees: 200,
    nonTaxableFees: 400,
  };

  it('trade-in lowers the taxable price (design 6.2 row 1)', () => {
    const r = calculateAutoLoan({ ...example, tradeInReducesTax: true });
    expect(r.taxableAmount).toBe(27200);
    expect(r.salesTax).toBe(1904);
    expect(r.outTheDoor).toBe(36504);
    expect(r.amountFinanced).toBe(35504);
    expect(r.monthlyPayment).toBe(694.68);
    expect(r.totalInterest).toBe(6176.57);
  });

  it('trade-in does not lower the taxable price (design 6.2 row 2)', () => {
    const r = calculateAutoLoan({ ...example, tradeInReducesTax: false });
    expect(r.taxableAmount).toBe(35200);
    expect(r.salesTax).toBe(2464);
    expect(r.outTheDoor).toBe(37064);
    expect(r.amountFinanced).toBe(36064);
    expect(r.monthlyPayment).toBe(705.63);
    expect(r.totalInterest).toBe(6274.07);
  });

  it('reports negative equity when more is owed than the trade-in is worth', () => {
    const r = calculateAutoLoan({ ...example, tradeInReducesTax: true });
    expect(r.netTradeIn).toBe(-2000);
    expect(r.negativeEquity).toBe(2000);
  });

  it('rebate taken before tax lowers the taxable amount', () => {
    const r = calculateAutoLoan({ ...example, tradeInReducesTax: true, taxBeforeRebate: false });
    expect(r.taxableAmount).toBe(26200);
    expect(r.salesTax).toBe(1834);
  });

  it('only taxable fees are taxed', () => {
    const base = { vehiclePrice: 20000, downPayment: 0, tradeInValue: 0, loanTerm: 36, interestRate: 0, salesTaxRate: 10 };
    const taxable = calculateAutoLoan({ ...base, taxableFees: 500 });
    const nonTaxable = calculateAutoLoan({ ...base, nonTaxableFees: 500 });
    expect(taxable.salesTax).toBe(2050);
    expect(nonTaxable.salesTax).toBe(2000);
    expect(taxable.fees).toBe(500);
    expect(nonTaxable.outTheDoor).toBe(22500);
  });

  it('blank tax rate means no tax, but fees still count', () => {
    const r = calculateAutoLoan({
      vehiclePrice: 20000, downPayment: 0, tradeInValue: 0, loanTerm: 36, interestRate: 0,
      salesTaxRate: null, taxableFees: 300,
    });
    expect(r.salesTax).toBe(0);
    expect(r.outTheDoor).toBe(20300);
  });

  it('trade-in bigger than price + taxable fees gives zero taxable amount, never negative tax', () => {
    const r = calculateAutoLoan({
      vehiclePrice: 10000, downPayment: 0, tradeInValue: 12000, loanTerm: 36, interestRate: 5,
      salesTaxRate: 7, taxableFees: 100,
    });
    expect(r.taxableAmount).toBe(0);
    expect(r.salesTax).toBe(0);
  });

  it('no loan needed when the amount financed is zero or less', () => {
    const r = calculateAutoLoan({ vehiclePrice: 10000, downPayment: 6000, tradeInValue: 6000, loanTerm: 60, interestRate: 5 });
    expect(r.noLoanNeeded).toBe(true);
    expect(r.amountFinanced).toBe(-2000);
    expect(r.monthlyPayment).toBe(0);
    expect(r.schedule).toHaveLength(0);
    expect(r.totalInterest).toBe(0);
  });

  it('all options at default keep the current result ($30,000, 5.5%, 60 months)', () => {
    const r = calculateAutoLoan({ vehiclePrice: 35000, downPayment: 5000, tradeInValue: 0, loanTerm: 60, interestRate: 5.5 });
    expect(r.amountFinanced).toBe(30000);
    expect(r.monthlyPayment).toBe(573.03);
    expect(r.outTheDoor).toBe(35000);
    expect(r.costOfBorrowing).toBe(r.totalInterest);
  });
});

describe('calculateAutoLoan total cost', () => {
  it('total cost = out-the-door price + interest = down + net trade-in + total repaid', () => {
    const r = calculateAutoLoan({
      vehiclePrice: 35000, downPayment: 3000, tradeInValue: 8000, loanTerm: 60, interestRate: 6.5,
      salesTaxRate: 7, amountOwed: 10000, rebate: 1000, taxableFees: 200, nonTaxableFees: 400,
    });
    expect(r.totalCost).toBe(42680.57);
    expect(Math.round(r.totalCost * 100)).toBe(Math.round((3000 + r.netTradeIn + r.totalPayment) * 100));
  });

  it('default inputs: vehicle price + interest ($39,382.13)', () => {
    const r = calculateAutoLoan({ vehiclePrice: 35000, downPayment: 5000, tradeInValue: 0, loanTerm: 60, interestRate: 5.5 });
    expect(r.totalCost).toBe(39382.13);
  });
});

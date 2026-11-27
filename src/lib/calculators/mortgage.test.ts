import { describe, it, expect } from 'vitest';
import { calculateMortgage } from './mortgage';

describe('calculateMortgage', () => {
  it('computes standard 30-year fixed mortgage monthly P&I correctly', () => {
    // Arrange
    const input = {
      homePrice: 400000,
      downPayment: 80000,
      loanTerm: 30,
      interestRate: 6,
      propertyTax: 0,
      homeInsurance: 0,
    };

    // Act
    const result = calculateMortgage(input);

    // Assert
    // P=320000, r=0.005, n=360 → ~1918.56
    expect(result.monthlyPrincipalInterest).toBeCloseTo(1918.56, 0);
    expect(result.monthlyPayment).toBeCloseTo(1918.56, 0);
    expect(result.schedule).toHaveLength(360);
  });

  it('includes property tax and insurance in monthly payment', () => {
    // Arrange
    const input = {
      homePrice: 300000,
      downPayment: 60000,
      loanTerm: 30,
      interestRate: 5,
      propertyTax: 3600,
      homeInsurance: 1200,
    };

    // Act
    const result = calculateMortgage(input);

    // Assert
    expect(result.monthlyTax).toBe(300);
    expect(result.monthlyInsurance).toBe(100);
    expect(result.monthlyPayment).toBeCloseTo(
      result.monthlyPrincipalInterest + 300 + 100,
      2,
    );
  });

  it('produces a 15-year schedule with shorter length and lower total interest than 30-year', () => {
    // Arrange
    const base = {
      homePrice: 350000,
      downPayment: 50000,
      interestRate: 4.5,
      propertyTax: 0,
      homeInsurance: 0,
    };

    // Act
    const fifteen = calculateMortgage({ ...base, loanTerm: 15 });
    const thirty = calculateMortgage({ ...base, loanTerm: 30 });

    // Assert
    expect(fifteen.schedule).toHaveLength(180);
    expect(thirty.schedule).toHaveLength(360);
    expect(fifteen.totalInterest).toBeLessThan(thirty.totalInterest);
  });

  it('totalInterest equals the sum of schedule interest', () => {
    // Arrange
    const input = {
      homePrice: 250000,
      downPayment: 50000,
      loanTerm: 15,
      interestRate: 4,
      propertyTax: 0,
      homeInsurance: 0,
    };

    // Act
    const result = calculateMortgage(input);
    const scheduleInterestCents = result.schedule.reduce((s, r) => s + Math.round(r.interest * 100), 0);

    // Assert
    expect(Math.round(result.totalInterest * 100)).toBe(scheduleInterestCents);
  });

  it('handles 0% interest rate without producing NaN', () => {
    // Arrange
    const input = {
      homePrice: 240000,
      downPayment: 0,
      loanTerm: 20,
      interestRate: 0,
      propertyTax: 0,
      homeInsurance: 0,
    };

    // Act
    const result = calculateMortgage(input);

    // Assert
    // principal/n = 240000 / 240 = 1000
    expect(result.monthlyPrincipalInterest).toBeCloseTo(1000, 2);
    expect(result.totalInterest).toBeCloseTo(0, 2);
  });

  it('ends with a near-zero balance after the final payment', () => {
    // Arrange
    const input = {
      homePrice: 200000,
      downPayment: 40000,
      loanTerm: 30,
      interestRate: 6,
      propertyTax: 0,
      homeInsurance: 0,
    };

    // Act
    const result = calculateMortgage(input);
    const lastRow = result.schedule[result.schedule.length - 1];

    // Assert
    expect(lastRow.balance).toBe(0);
  });

  it('handles large principal without overflow', () => {
    // Arrange
    const input = {
      homePrice: 5_000_000,
      downPayment: 1_000_000,
      loanTerm: 30,
      interestRate: 7,
      propertyTax: 0,
      homeInsurance: 0,
    };

    // Act
    const result = calculateMortgage(input);

    // Assert
    expect(Number.isFinite(result.monthlyPrincipalInterest)).toBe(true);
    expect(result.monthlyPrincipalInterest).toBeGreaterThan(0);
  });
});

describe('calculateMortgage cent rules', () => {
  it('default example: $280,000 at 6.5% for 30 years', () => {
    const result = calculateMortgage({
      homePrice: 350000, downPayment: 70000, loanTerm: 30, interestRate: 6.5, propertyTax: 3600, homeInsurance: 1200,
    });
    expect(result.monthlyPrincipalInterest).toBe(1769.79);
    expect(result.totalInterest).toBe(357125.12);
    expect(result.monthlyPayment).toBe(2169.79);
    expect(result.payoffMonths).toBe(360);
  });
});

describe('calculateMortgage PITI, PMI, HOA, extra payments', () => {
  const base = {
    homePrice: 350000,
    downPayment: 35000,
    loanTerm: 30,
    interestRate: 6.5,
    propertyTax: 3600,
    homeInsurance: 1200,
  };

  it('LTV exactly 80% has no PMI', () => {
    const result = calculateMortgage({ ...base, downPayment: 70000, pmiRate: 0.5 });
    expect(result.ltvOver80).toBe(false);
    expect(result.monthlyMortgageInsurance).toBe(0);
    expect(result.pmiAutoEndMonth).toBeNull();
  });

  it('LTV 80.01% adds PMI', () => {
    const result = calculateMortgage({ ...base, homePrice: 100000, downPayment: 19990, pmiRate: 0.5 });
    expect(result.ltvOver80).toBe(true);
    expect(result.monthlyMortgageInsurance).toBeGreaterThan(0);
  });

  it('10% down, PMI 0.5%: $131.25/mo, ends at month 109, cancel request from month 95', () => {
    const result = calculateMortgage({ ...base, pmiRate: 0.5 });
    expect(result.baseLoan).toBe(315000);
    expect(result.monthlyMortgageInsurance).toBe(131.25);
    expect(result.pmiAutoEndMonth).toBe(109);
    expect(result.pmiRequestMonth).toBe(95);
    expect(result.mortgageInsuranceTotal).toBe(131.25 * 109);
    expect(result.pmiNotIncluded).toBe(false);
  });

  it('blank PMI rate computes PMI as 0 and flags it', () => {
    const result = calculateMortgage({ ...base, pmiRate: null });
    expect(result.monthlyMortgageInsurance).toBe(0);
    expect(result.pmiNotIncluded).toBe(true);
    expect(result.pmiAutoEndMonth).toBe(109);
  });

  it('a 0% PMI rate is a real value, not a blank', () => {
    const result = calculateMortgage({ ...base, pmiRate: 0 });
    expect(result.pmiNotIncluded).toBe(false);
  });

  it('PMI and escrow totals stop at payoff when extra payments end the loan early', () => {
    const result = calculateMortgage({ ...base, pmiRate: 0.5, hoa: 100, extraMonthly: 100000 });
    expect(result.payoffMonths).toBeLessThan(109);
    expect(result.mortgageInsuranceTotal).toBeCloseTo(131.25 * result.payoffMonths, 2);
    const escrowCents = (30000 + 10000 + 10000) * result.payoffMonths;
    const expectedCents = Math.round(result.totalInterest * 100) + 31_500_000 + escrowCents
      + 13125 * result.payoffMonths;
    expect(Math.round(result.totalPayment * 100)).toBe(expectedCents);
  });

  it('15-year loan uses the earlier of 78% and the midpoint (78% first)', () => {
    const result = calculateMortgage({ ...base, loanTerm: 15, pmiRate: 0.5 });
    expect(result.pmiAutoEndMonth).toBe(37);
  });

  it('midpoint (month 181) ends PMI when 78% comes later', () => {
    const result = calculateMortgage({ ...base, downPayment: 0, interestRate: 10, pmiRate: 0.5 });
    expect(result.pmiAutoEndMonth).toBe(181);
  });

  it('HOA is outside PITI but inside the monthly total', () => {
    const result = calculateMortgage({ ...base, downPayment: 70000, hoa: 250 });
    expect(result.pitiPayment).toBe(2169.79);
    expect(result.monthlyHoa).toBe(250);
    expect(result.monthlyPayment).toBe(2419.79);
  });

  it('extra $200/mo saves interest and 87 months on the default loan', () => {
    const result = calculateMortgage({ ...base, downPayment: 70000, extraMonthly: 200 });
    expect(result.payoffMonths).toBe(273);
    expect(result.monthsSavedByExtra).toBe(87);
    expect(result.interestSavedByExtra).toBe(101283.54);
  });

  it('biweekly adds 1/12 of the payment each month (290 months)', () => {
    const result = calculateMortgage({ ...base, downPayment: 70000, biweekly: true });
    expect(result.payoffMonths).toBe(290);
  });

  it('cost of borrowing is interest plus mortgage insurance', () => {
    const result = calculateMortgage({ ...base, pmiRate: 0.5 });
    expect(result.costOfBorrowing).toBeCloseTo(result.totalInterest + result.mortgageInsuranceTotal, 2);
  });

  it('no loan needed when the down payment equals the price', () => {
    const result = calculateMortgage({ ...base, downPayment: 350000 });
    expect(result.monthlyPrincipalInterest).toBe(0);
    expect(result.schedule).toHaveLength(0);
    expect(result.monthlyPayment).toBe(400);
    expect(Number.isNaN(result.totalPayment)).toBe(false);
  });
});

describe('calculateMortgage FHA and VA', () => {
  const base = { homePrice: 350000, loanTerm: 30, interestRate: 6.5, propertyTax: 0, homeInsurance: 0 };

  it('FHA 3.5% down, upfront 1.75%: fee financed into the loan', () => {
    const r = calculateMortgage({ ...base, downPayment: 12250, loanType: 'fha', fhaUpfrontRate: 1.75, fhaAnnualRate: null });
    expect(r.baseLoan).toBe(337750);
    expect(r.financedFee).toBe(5910.63);
    expect(r.loanAmount).toBe(343660.63);
    expect(r.monthlyPrincipalInterest).toBe(2172.17);
    expect(r.fhaMipNotIncluded).toBe(true);
  });

  it('FHA annual MIP 0.55%: first-year monthly $153.87 from average base-loan balance', () => {
    const r = calculateMortgage({ ...base, downPayment: 12250, loanType: 'fha', fhaUpfrontRate: 1.75, fhaAnnualRate: 0.55 });
    expect(r.monthlyMortgageInsurance).toBe(153.87);
    expect(r.fhaMipNotIncluded).toBe(false);
    expect(r.pmiAutoEndMonth).toBeNull();
    expect(r.mortgageInsuranceTotal).toBeGreaterThan(153.87 * 12);
    expect(r.costOfBorrowing).toBeCloseTo(r.totalInterest + 5910.63 + r.mortgageInsuranceTotal, 2);
  });

  it('FHA MIP stops after its duration', () => {
    const full = calculateMortgage({ ...base, downPayment: 12250, loanType: 'fha', fhaUpfrontRate: 0, fhaAnnualRate: 0.5 });
    const short = calculateMortgage({ ...base, downPayment: 12250, loanType: 'fha', fhaUpfrontRate: 0, fhaAnnualRate: 0.5, fhaMipMonths: 132 });
    expect(short.mortgageInsuranceTotal).toBeLessThan(full.mortgageInsuranceTotal);
  });

  it('VA 0% down first use: 2.15% fee, P&I $2,259.80, no monthly MI', () => {
    const r = calculateMortgage({ ...base, downPayment: 0, loanType: 'va', vaFundingFeeRate: 2.15 });
    expect(r.financedFee).toBe(7525);
    expect(r.monthlyPrincipalInterest).toBe(2259.8);
    expect(r.monthlyMortgageInsurance).toBe(0);
    expect(r.pmiAutoEndMonth).toBeNull();
  });

  it('VA fee by band: after first use $11,550, 5% down $4,987.50, 10% down $3,937.50, exempt 0', () => {
    expect(calculateMortgage({ ...base, downPayment: 0, loanType: 'va', vaFundingFeeRate: 3.3 }).financedFee).toBe(11550);
    expect(calculateMortgage({ ...base, downPayment: 17500, loanType: 'va', vaFundingFeeRate: 1.5 }).financedFee).toBe(4987.5);
    expect(calculateMortgage({ ...base, downPayment: 35000, loanType: 'va', vaFundingFeeRate: 1.25 }).financedFee).toBe(3937.5);
    const exempt = calculateMortgage({ ...base, downPayment: 0, loanType: 'va', vaFundingFeeRate: 0 });
    expect(exempt.financedFee).toBe(0);
    expect(exempt.loanAmount).toBe(350000);
  });

  it('PMI fields are ignored for FHA and VA', () => {
    const r = calculateMortgage({ ...base, downPayment: 0, loanType: 'va', vaFundingFeeRate: 0, pmiRate: 1 });
    expect(r.monthlyMortgageInsurance).toBe(0);
    expect(r.pmiNotIncluded).toBe(false);
  });
});

describe('debtRatios', () => {
  it('housing and total debt ratios as percent of gross income', async () => {
    const { debtRatios } = await import('./mortgage');
    expect(debtRatios(2000, 500, 8000)).toEqual({ housingPercent: 25, totalPercent: 31.25 });
    expect(debtRatios(2000, 500, null)).toBeNull();
    expect(debtRatios(2000, 500, 0)).toBeNull();
  });
});

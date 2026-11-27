import { LoanResult } from '@/types/calculator';
import { roundCents, toCents, toDollars } from '@/lib/money';
import { amortize, levelPaymentCents } from './amortization';
import { isLtvOver80, pmiTiming } from './mortgage-pmi';
import { fhaAnnualMip } from './mortgage-fha';

const MONTHS_PER_YEAR = 12;

export type LoanType = 'conventional' | 'fha' | 'va';

export interface MortgageInput {
  homePrice: number;
  downPayment: number;
  loanTerm: number; // years
  interestRate: number; // annual %
  propertyTax: number; // annual
  homeInsurance: number; // annual
  /** Annual PMI rate in %. null = not entered (blank). */
  pmiRate?: number | null;
  hoa?: number; // monthly
  extraMonthly?: number;
  biweekly?: boolean;
  loanType?: LoanType;
  /** FHA upfront MIP %, financed into the loan. null = not entered. */
  fhaUpfrontRate?: number | null;
  /** FHA annual MIP %/yr. null = not entered. */
  fhaAnnualRate?: number | null;
  /** Months FHA annual MIP is charged. null/undefined = whole term. */
  fhaMipMonths?: number | null;
  /** VA funding fee %, financed into the loan (0 when exempt). */
  vaFundingFeeRate?: number;
}

export interface MortgageResult extends LoanResult {
  /** PITI + HOA */
  monthlyPayment: number;
  pitiPayment: number;
  monthlyPrincipalInterest: number;
  monthlyTax: number;
  monthlyInsurance: number;
  monthlyMortgageInsurance: number;
  monthlyHoa: number;
  baseLoan: number;
  financedFee: number;
  loanAmount: number;
  ltvOver80: boolean;
  pmiAutoEndMonth: number | null;
  pmiRequestMonth: number | null;
  pmiNotIncluded: boolean;
  fhaMipNotIncluded: boolean;
  mortgageInsuranceTotal: number;
  interestSavedByExtra: number;
  monthsSavedByExtra: number;
}

interface InsurancePart {
  monthlyCents: number;
  totalCents: number;
  autoEndMonth: number | null;
  requestMonth: number | null;
  pmiNotIncluded: boolean;
  fhaNotIncluded: boolean;
}

const NO_INSURANCE: InsurancePart = {
  monthlyCents: 0, totalCents: 0, autoEndMonth: null, requestMonth: null, pmiNotIncluded: false, fhaNotIncluded: false,
};

type Schedules = { scheduled: ReturnType<typeof amortizeLoan>; actual: ReturnType<typeof amortizeLoan> };

function financedFeeCents(input: MortgageInput, baseLoanCents: number): number {
  const rate = input.loanType === 'fha' ? input.fhaUpfrontRate ?? 0
    : input.loanType === 'va' ? input.vaFundingFeeRate ?? 0
      : 0;
  return roundCents((baseLoanCents * rate) / 100);
}

function amortizeLoan(loanCents: number, input: MortgageInput, extraCents: number) {
  return amortize({
    principalCents: loanCents,
    annualRatePercent: input.interestRate,
    termMonths: input.loanTerm * MONTHS_PER_YEAR,
    method: 'levelPayment',
    extraMonthlyCents: extraCents,
  });
}

function extraMonthlyCents(input: MortgageInput, loanCents: number): number {
  const termMonths = input.loanTerm * MONTHS_PER_YEAR;
  // Biweekly = 13 monthly payments a year: add 1/12 of the payment every month.
  const biweeklyCents = input.biweekly
    ? roundCents(levelPaymentCents(loanCents, input.interestRate, termMonths) / MONTHS_PER_YEAR)
    : 0;
  return toCents(input.extraMonthly ?? 0) + biweeklyCents;
}

function conventionalPmi(
  input: MortgageInput,
  baseLoanCents: number,
  priceCents: number,
  schedules: Schedules,
): InsurancePart {
  if (!isLtvOver80(baseLoanCents, priceCents)) return NO_INSURANCE;
  const timing = pmiTiming(
    schedules.scheduled.schedule, schedules.actual.schedule, priceCents, input.loanTerm * MONTHS_PER_YEAR,
  );
  const rate = input.pmiRate ?? null;
  const monthlyCents = rate === null ? 0 : roundCents((baseLoanCents * rate) / 100 / MONTHS_PER_YEAR);
  const months = Math.min(timing.autoEndMonth, schedules.actual.payoffMonths);
  return {
    ...NO_INSURANCE,
    monthlyCents,
    totalCents: monthlyCents * months,
    autoEndMonth: timing.autoEndMonth,
    requestMonth: timing.requestMonth,
    pmiNotIncluded: rate === null,
  };
}

function fhaInsurance(input: MortgageInput, baseLoanCents: number, payoffMonths: number): InsurancePart {
  const rate = input.fhaAnnualRate ?? null;
  if (rate === null) return { ...NO_INSURANCE, fhaNotIncluded: true };
  const termMonths = input.loanTerm * MONTHS_PER_YEAR;
  const baseSchedule = amortizeLoan(baseLoanCents, input, 0).schedule;
  const chargeMonths = Math.min(input.fhaMipMonths ?? termMonths, payoffMonths);
  const mip = fhaAnnualMip(baseSchedule, rate, chargeMonths);
  return { ...NO_INSURANCE, monthlyCents: mip.firstMonthlyCents, totalCents: mip.totalCents };
}

function mortgageInsurance(input: MortgageInput, baseLoanCents: number, priceCents: number, schedules: Schedules): InsurancePart {
  switch (input.loanType ?? 'conventional') {
    case 'fha':
      return fhaInsurance(input, baseLoanCents, schedules.actual.payoffMonths);
    case 'va':
      return NO_INSURANCE;
    default:
      return conventionalPmi(input, baseLoanCents, priceCents, schedules);
  }
}

export function calculateMortgage(input: MortgageInput): MortgageResult {
  const priceCents = toCents(input.homePrice);
  const baseLoanCents = Math.max(0, priceCents - toCents(input.downPayment));
  const feeCents = financedFeeCents(input, baseLoanCents);
  const loanCents = baseLoanCents + feeCents;
  const scheduled = amortizeLoan(loanCents, input, 0);
  const extraCents = extraMonthlyCents(input, loanCents);
  const actual = extraCents > 0 ? amortizeLoan(loanCents, input, extraCents) : scheduled;
  const mi = mortgageInsurance(input, baseLoanCents, priceCents, { scheduled, actual });

  const taxCents = roundCents(toCents(input.propertyTax) / MONTHS_PER_YEAR);
  const insuranceCents = roundCents(toCents(input.homeInsurance) / MONTHS_PER_YEAR);
  const hoaCents = toCents(input.hoa ?? 0);
  const pitiCents = scheduled.scheduledPaymentCents + taxCents + insuranceCents + mi.monthlyCents;
  const periodicCents = (taxCents + insuranceCents + hoaCents) * actual.payoffMonths;

  return {
    monthlyPayment: toDollars(pitiCents + hoaCents),
    pitiPayment: toDollars(pitiCents),
    monthlyPrincipalInterest: toDollars(scheduled.scheduledPaymentCents),
    monthlyTax: toDollars(taxCents),
    monthlyInsurance: toDollars(insuranceCents),
    monthlyMortgageInsurance: toDollars(mi.monthlyCents),
    monthlyHoa: toDollars(hoaCents),
    baseLoan: toDollars(baseLoanCents),
    financedFee: toDollars(feeCents),
    loanAmount: toDollars(loanCents),
    ltvOver80: isLtvOver80(baseLoanCents, priceCents),
    pmiAutoEndMonth: mi.autoEndMonth,
    pmiRequestMonth: mi.requestMonth,
    pmiNotIncluded: mi.pmiNotIncluded,
    fhaMipNotIncluded: mi.fhaNotIncluded,
    mortgageInsuranceTotal: toDollars(mi.totalCents),
    totalInterest: toDollars(actual.totalInterestCents),
    totalPayment: toDollars(actual.totalPaidCents + periodicCents + mi.totalCents),
    costOfBorrowing: toDollars(actual.totalInterestCents + feeCents + mi.totalCents),
    payoffMonths: actual.payoffMonths,
    interestSavedByExtra: toDollars(scheduled.totalInterestCents - actual.totalInterestCents),
    monthsSavedByExtra: scheduled.payoffMonths - actual.payoffMonths,
    schedule: actual.schedule,
  };
}

export interface DebtRatios {
  housingPercent: number;
  totalPercent: number;
}

/** Housing ratio = monthly housing cost / gross income; total adds other monthly debts. */
export function debtRatios(monthlyHousing: number, otherDebts: number, grossMonthlyIncome: number | null): DebtRatios | null {
  if (grossMonthlyIncome === null || grossMonthlyIncome <= 0) return null;
  return {
    housingPercent: (monthlyHousing / grossMonthlyIncome) * 100,
    totalPercent: ((monthlyHousing + otherDebts) / grossMonthlyIncome) * 100,
  };
}

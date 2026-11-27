import { LoanResult } from '@/types/calculator';
import { roundCents, toCents, toDollars } from '@/lib/money';
import { amortize, levelPaymentCents } from './amortization';
import { isLtvOver80, pmiTiming } from './mortgage-pmi';

const MONTHS_PER_YEAR = 12;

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
  mortgageInsuranceTotal: number;
  interestSavedByExtra: number;
  monthsSavedByExtra: number;
}

interface PmiPart {
  monthlyCents: number;
  months: number;
  autoEndMonth: number | null;
  requestMonth: number | null;
  notIncluded: boolean;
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
  schedules: { scheduled: ReturnType<typeof amortizeLoan>; actual: ReturnType<typeof amortizeLoan> },
): PmiPart {
  if (!isLtvOver80(baseLoanCents, priceCents)) {
    return { monthlyCents: 0, months: 0, autoEndMonth: null, requestMonth: null, notIncluded: false };
  }
  const timing = pmiTiming(
    schedules.scheduled.schedule, schedules.actual.schedule, priceCents, input.loanTerm * MONTHS_PER_YEAR,
  );
  const rate = input.pmiRate ?? null;
  const monthlyCents = rate === null ? 0 : roundCents((baseLoanCents * rate) / 100 / MONTHS_PER_YEAR);
  return {
    monthlyCents,
    months: Math.min(timing.autoEndMonth, schedules.actual.payoffMonths),
    autoEndMonth: timing.autoEndMonth,
    requestMonth: timing.requestMonth,
    notIncluded: rate === null,
  };
}

export function calculateMortgage(input: MortgageInput): MortgageResult {
  const priceCents = toCents(input.homePrice);
  const baseLoanCents = Math.max(0, priceCents - toCents(input.downPayment));
  const loanCents = baseLoanCents;
  const scheduled = amortizeLoan(loanCents, input, 0);
  const extraCents = extraMonthlyCents(input, loanCents);
  const actual = extraCents > 0 ? amortizeLoan(loanCents, input, extraCents) : scheduled;
  const pmi = conventionalPmi(input, baseLoanCents, priceCents, { scheduled, actual });

  const taxCents = roundCents(toCents(input.propertyTax) / MONTHS_PER_YEAR);
  const insuranceCents = roundCents(toCents(input.homeInsurance) / MONTHS_PER_YEAR);
  const hoaCents = toCents(input.hoa ?? 0);
  const pitiCents = scheduled.scheduledPaymentCents + taxCents + insuranceCents + pmi.monthlyCents;
  const miTotalCents = pmi.monthlyCents * pmi.months;
  const periodicCents = (taxCents + insuranceCents + hoaCents) * actual.payoffMonths;

  return {
    monthlyPayment: toDollars(pitiCents + hoaCents),
    pitiPayment: toDollars(pitiCents),
    monthlyPrincipalInterest: toDollars(scheduled.scheduledPaymentCents),
    monthlyTax: toDollars(taxCents),
    monthlyInsurance: toDollars(insuranceCents),
    monthlyMortgageInsurance: toDollars(pmi.monthlyCents),
    monthlyHoa: toDollars(hoaCents),
    baseLoan: toDollars(baseLoanCents),
    financedFee: 0,
    loanAmount: toDollars(loanCents),
    ltvOver80: isLtvOver80(baseLoanCents, priceCents),
    pmiAutoEndMonth: pmi.autoEndMonth,
    pmiRequestMonth: pmi.requestMonth,
    pmiNotIncluded: pmi.notIncluded,
    mortgageInsuranceTotal: toDollars(miTotalCents),
    totalInterest: toDollars(actual.totalInterestCents),
    totalPayment: toDollars(actual.totalPaidCents + periodicCents + miTotalCents),
    costOfBorrowing: toDollars(actual.totalInterestCents + miTotalCents),
    payoffMonths: actual.payoffMonths,
    interestSavedByExtra: toDollars(scheduled.totalInterestCents - actual.totalInterestCents),
    monthsSavedByExtra: scheduled.payoffMonths - actual.payoffMonths,
    schedule: actual.schedule,
  };
}

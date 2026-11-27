import { StudentLoanResult, AmortizationRow } from '@/types/calculator';
import { roundCents, toCents, toDollars } from '@/lib/money';
import { amortize, levelPaymentCents, monthlyRateOf } from './amortization';

type StudentLoanPlan = 'standard' | 'extended' | 'graduated';

interface StudentLoanInput {
  loanAmount: number;
  interestRate: number; // annual %
  plan: StudentLoanPlan;
  extraMonthly?: number;
}

const PLAN_MONTHS: Record<StudentLoanPlan, number> = {
  standard: 120,
  extended: 300,
  graduated: 120,
};

const PLAN_NAMES: Record<StudentLoanPlan, string> = {
  standard: 'Standard (10 years)',
  extended: 'Extended (25 years)',
  graduated: 'Graduated (10 years)',
};

// Graduated approximation: start at 60% of the level payment, +20% every 2 years.
const GRADUATED_START_FACTOR = 0.6;
const GRADUATED_STEP_FACTOR = 0.2;
const GRADUATED_STEP_MONTHS = 24;

/** Graduated plan stays outside the shared core: its payment changes every 2 years. */
function graduatedSchedule(principalCents: number, annualRatePercent: number, extraCents: number): AmortizationRow[] {
  const numPayments = PLAN_MONTHS.graduated;
  const r = monthlyRateOf(annualRatePercent);
  const basePayment = levelPaymentCents(principalCents, annualRatePercent, numPayments) * GRADUATED_START_FACTOR;
  const schedule: AmortizationRow[] = [];
  let balance = principalCents;

  for (let month = 1; month <= numPayments && balance > 0; month++) {
    const period = Math.floor((month - 1) / GRADUATED_STEP_MONTHS);
    const interest = roundCents(balance * r);
    const planned = roundCents(basePayment * (1 + period * GRADUATED_STEP_FACTOR));
    const scheduled = month === numPayments
      ? balance
      : Math.min(Math.max(0, planned - interest), balance);
    const principalPaid = scheduled + Math.min(extraCents, balance - scheduled);
    balance -= principalPaid;
    schedule.push({
      month,
      payment: toDollars(principalPaid + interest),
      principal: toDollars(principalPaid),
      interest: toDollars(interest),
      balance: toDollars(balance),
    });
  }
  return schedule;
}

function planSchedule(input: StudentLoanInput, principalCents: number, extraCents: number): AmortizationRow[] {
  if (input.plan === 'graduated') return graduatedSchedule(principalCents, input.interestRate, extraCents);
  return amortize({
    principalCents,
    annualRatePercent: input.interestRate,
    termMonths: PLAN_MONTHS[input.plan],
    method: 'levelPayment',
    extraMonthlyCents: extraCents,
  }).schedule;
}

function sumPaidCents(schedule: readonly AmortizationRow[]): number {
  return schedule.reduce((sum, row) => sum + toCents(row.payment), 0);
}

export function calculateStudentLoan(input: StudentLoanInput): StudentLoanResult {
  const principalCents = toCents(input.loanAmount);
  const extraCents = Math.max(0, toCents(input.extraMonthly ?? 0));
  const baseSchedule = planSchedule(input, principalCents, 0);
  const schedule = extraCents > 0 ? planSchedule(input, principalCents, extraCents) : baseSchedule;
  const totalPaidCents = sumPaidCents(schedule);

  return {
    plan: PLAN_NAMES[input.plan],
    /** Scheduled payment, without extra. */
    monthlyPayment: baseSchedule[0]?.payment ?? 0,
    totalPayment: toDollars(totalPaidCents),
    totalInterest: toDollars(totalPaidCents - principalCents),
    payoffMonths: schedule.length,
    interestSaved: toDollars(sumPaidCents(baseSchedule) - totalPaidCents),
    schedule,
  };
}

export function compareStudentLoanPlans(loanAmount: number, interestRate: number, extraMonthly = 0): StudentLoanResult[] {
  return (['standard', 'extended', 'graduated'] as const).map(plan =>
    calculateStudentLoan({ loanAmount, interestRate, plan, extraMonthly })
  );
}

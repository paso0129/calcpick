import { StudentLoanResult, AmortizationRow } from '@/types/calculator';
import { roundCents, toCents, toDollars } from '@/lib/money';
import { amortize, levelPaymentCents, monthlyRateOf } from './amortization';

type StudentLoanPlan = 'standard' | 'extended' | 'graduated';

interface StudentLoanInput {
  loanAmount: number;
  interestRate: number; // annual %
  plan: StudentLoanPlan;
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
function graduatedSchedule(principalCents: number, annualRatePercent: number): AmortizationRow[] {
  const numPayments = PLAN_MONTHS.graduated;
  const r = monthlyRateOf(annualRatePercent);
  const basePayment = levelPaymentCents(principalCents, annualRatePercent, numPayments) * GRADUATED_START_FACTOR;
  const schedule: AmortizationRow[] = [];
  let balance = principalCents;

  for (let month = 1; month <= numPayments && balance > 0; month++) {
    const period = Math.floor((month - 1) / GRADUATED_STEP_MONTHS);
    const interest = roundCents(balance * r);
    const planned = roundCents(basePayment * (1 + period * GRADUATED_STEP_FACTOR));
    const principalPaid = month === numPayments
      ? balance
      : Math.min(Math.max(0, planned - interest), balance);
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

function planSchedule(input: StudentLoanInput, principalCents: number): AmortizationRow[] {
  if (input.plan === 'graduated') return graduatedSchedule(principalCents, input.interestRate);
  return amortize({
    principalCents,
    annualRatePercent: input.interestRate,
    termMonths: PLAN_MONTHS[input.plan],
    method: 'levelPayment',
    extraMonthlyCents: 0,
  }).schedule;
}

export function calculateStudentLoan(input: StudentLoanInput): StudentLoanResult {
  const principalCents = toCents(input.loanAmount);
  const schedule = planSchedule(input, principalCents);
  const totalPaidCents = schedule.reduce((sum, row) => sum + toCents(row.payment), 0);

  return {
    plan: PLAN_NAMES[input.plan],
    monthlyPayment: schedule[0]?.payment ?? 0,
    totalPayment: toDollars(totalPaidCents),
    totalInterest: toDollars(totalPaidCents - principalCents),
    schedule,
  };
}

export function compareStudentLoanPlans(loanAmount: number, interestRate: number): StudentLoanResult[] {
  return (['standard', 'extended', 'graduated'] as const).map(plan =>
    calculateStudentLoan({ loanAmount, interestRate, plan })
  );
}

import { LoanResult } from '@/types/calculator';
import { roundCents, toCents, toDollars } from '@/lib/money';
import { amortize, AmortizationOutput, RepaymentMethod } from './amortization';
import { solveAprPercent } from './apr';
import { toLoanResult } from './loan-summary';

export type FeeUnit = 'percent' | 'dollar';
export type FeeMode = 'deducted' | 'added';

export interface PersonalLoanInput {
  loanAmount: number;
  loanTerm: number; // months
  interestRate: number; // annual %
  /** Origination fee: percent of loan amount or dollars, per feeUnit. */
  feeValue?: number;
  feeUnit?: FeeUnit;
  feeMode?: FeeMode;
  method?: RepaymentMethod;
  extraMonthly?: number;
}

export interface PersonalLoanResult extends LoanResult {
  fee: number;
  /** Amount the schedule repays (loan amount, plus the fee when added). */
  principal: number;
  cashReceived: number;
  /** Estimated APR in %, from scheduled payments (extra payments excluded). */
  apr: number;
  /** Scheduled first and last payments (extra payments excluded). */
  firstPayment: number;
  lastPayment: number;
}

function feeCents(input: PersonalLoanInput, loanCents: number): number {
  const value = input.feeValue ?? 0;
  return (input.feeUnit ?? 'percent') === 'percent' ? roundCents((loanCents * value) / 100) : toCents(value);
}

function schedulePaymentsCents(out: AmortizationOutput): number[] {
  return out.schedule.map((row) => toCents(row.payment));
}

export function calculatePersonalLoan(input: PersonalLoanInput): PersonalLoanResult {
  const loanCents = toCents(input.loanAmount);
  const fee = feeCents(input, loanCents);
  const isAdded = (input.feeMode ?? 'deducted') === 'added';
  const principalCents = isAdded ? loanCents + fee : loanCents;
  const cashCents = isAdded ? loanCents : loanCents - fee;
  const base = {
    principalCents,
    annualRatePercent: input.interestRate,
    termMonths: input.loanTerm,
    method: input.method ?? 'levelPayment',
  };
  const scheduled = amortize({ ...base, extraMonthlyCents: 0 });
  const extraCents = toCents(input.extraMonthly ?? 0);
  const actual = extraCents > 0 ? amortize({ ...base, extraMonthlyCents: extraCents }) : scheduled;
  const scheduledPayments = schedulePaymentsCents(scheduled);

  return {
    ...toLoanResult(actual),
    // Deducted fee is already inside the principal repaid, so cost = repaid − cash received.
    costOfBorrowing: toDollars(actual.totalPaidCents - cashCents),
    fee: toDollars(fee),
    principal: toDollars(principalCents),
    cashReceived: toDollars(cashCents),
    apr: solveAprPercent(cashCents, scheduledPayments),
    firstPayment: toDollars(scheduledPayments[0] ?? 0),
    lastPayment: toDollars(scheduledPayments[scheduledPayments.length - 1] ?? 0),
  };
}

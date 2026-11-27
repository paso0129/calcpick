import { AmortizationRow } from '@/types/calculator';
import { roundCents, toDollars } from '@/lib/money';

export type RepaymentMethod = 'levelPayment' | 'fixedPrincipal';

export interface AmortizationInput {
  principalCents: number;
  annualRatePercent: number;
  termMonths: number;
  method: RepaymentMethod;
  extraMonthlyCents: number;
}

export interface AmortizationOutput {
  /** levelPayment: fixed payment. fixedPrincipal: first month's payment. */
  scheduledPaymentCents: number;
  schedule: AmortizationRow[];
  totalInterestCents: number;
  /** Sum of the actual payments in the schedule (Total repaid). */
  totalPaidCents: number;
  payoffMonths: number;
}

export function monthlyRateOf(annualRatePercent: number): number {
  return annualRatePercent / 100 / 12;
}

/** M = P * r(1+r)^n / ((1+r)^n - 1), or P / n at 0%. Rounded to the cent. */
export function levelPaymentCents(principalCents: number, annualRatePercent: number, termMonths: number): number {
  if (principalCents <= 0 || termMonths <= 0) return 0;
  const r = monthlyRateOf(annualRatePercent);
  if (r === 0) return roundCents(principalCents / termMonths);
  const growth = Math.pow(1 + r, termMonths);
  return roundCents((principalCents * r * growth) / (growth - 1));
}

interface ScheduledPrincipalArgs {
  method: RepaymentMethod;
  levelPayment: number;
  fixedPrincipal: number;
  interest: number;
  balance: number;
  isLastMonth: boolean;
}

function scheduledPrincipalCents(args: ScheduledPrincipalArgs): number {
  const regular = args.method === 'levelPayment' ? args.levelPayment - args.interest : args.fixedPrincipal;
  if (args.isLastMonth || regular > args.balance) return args.balance;
  return Math.max(0, regular);
}

export function amortize(input: AmortizationInput): AmortizationOutput {
  const { principalCents, termMonths, method } = input;
  const r = monthlyRateOf(input.annualRatePercent);
  const levelPayment = levelPaymentCents(principalCents, input.annualRatePercent, termMonths);
  const fixedPrincipal = termMonths > 0 ? roundCents(principalCents / termMonths) : 0;
  const extra = Math.max(0, input.extraMonthlyCents);

  const schedule: AmortizationRow[] = [];
  let balance = Math.max(0, principalCents);
  let totalInterestCents = 0;
  let totalPaidCents = 0;

  for (let month = 1; month <= termMonths && balance > 0; month++) {
    const interest = roundCents(balance * r);
    const scheduled = scheduledPrincipalCents({
      method, levelPayment, fixedPrincipal, interest, balance, isLastMonth: month === termMonths,
    });
    const principalPaid = scheduled + Math.min(extra, balance - scheduled);
    balance -= principalPaid;
    totalInterestCents += interest;
    totalPaidCents += principalPaid + interest;
    schedule.push({
      month,
      payment: toDollars(principalPaid + interest),
      principal: toDollars(principalPaid),
      interest: toDollars(interest),
      balance: toDollars(balance),
    });
  }

  const firstScheduled = method === 'levelPayment'
    ? levelPayment
    : (principalCents > 0 ? Math.min(fixedPrincipal, principalCents) + roundCents(principalCents * r) : 0);

  return {
    scheduledPaymentCents: firstScheduled,
    schedule,
    totalInterestCents,
    totalPaidCents,
    payoffMonths: schedule.length,
  };
}

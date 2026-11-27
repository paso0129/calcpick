import { LoanResult } from '@/types/calculator';
import { toDollars } from '@/lib/money';
import { AmortizationOutput } from './amortization';

/** Shapes an amortization output into the shared LoanResult (dollars). */
export function toLoanResult(out: AmortizationOutput, feeCents = 0): LoanResult {
  return {
    monthlyPayment: toDollars(out.scheduledPaymentCents),
    totalPayment: toDollars(out.totalPaidCents),
    totalInterest: toDollars(out.totalInterestCents),
    costOfBorrowing: toDollars(out.totalInterestCents + feeCents),
    payoffMonths: out.payoffMonths,
    schedule: out.schedule,
  };
}

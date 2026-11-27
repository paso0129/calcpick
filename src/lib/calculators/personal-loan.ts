import { LoanResult } from '@/types/calculator';
import { toCents } from '@/lib/money';
import { amortize } from './amortization';
import { toLoanResult } from './loan-summary';

interface PersonalLoanInput {
  loanAmount: number;
  loanTerm: number; // months
  interestRate: number; // annual %
}

export function calculatePersonalLoan(input: PersonalLoanInput): LoanResult {
  const out = amortize({
    principalCents: toCents(input.loanAmount),
    annualRatePercent: input.interestRate,
    termMonths: input.loanTerm,
    method: 'levelPayment',
    extraMonthlyCents: 0,
  });
  return toLoanResult(out);
}

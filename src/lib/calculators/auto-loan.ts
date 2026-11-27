import { LoanResult } from '@/types/calculator';
import { toCents } from '@/lib/money';
import { amortize } from './amortization';
import { toLoanResult } from './loan-summary';

interface AutoLoanInput {
  vehiclePrice: number;
  downPayment: number;
  tradeInValue: number;
  loanTerm: number; // months
  interestRate: number; // annual %
}

export function calculateAutoLoan(input: AutoLoanInput): LoanResult {
  const principalCents = toCents(input.vehiclePrice - input.downPayment - input.tradeInValue);
  const out = amortize({
    principalCents,
    annualRatePercent: input.interestRate,
    termMonths: input.loanTerm,
    method: 'levelPayment',
    extraMonthlyCents: 0,
  });
  return toLoanResult(out);
}

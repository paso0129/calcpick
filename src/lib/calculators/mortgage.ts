import { LoanResult } from '@/types/calculator';
import { roundCents, toCents, toDollars } from '@/lib/money';
import { amortize } from './amortization';
import { toLoanResult } from './loan-summary';

interface MortgageInput {
  homePrice: number;
  downPayment: number;
  loanTerm: number; // years
  interestRate: number; // annual %
  propertyTax: number; // annual
  homeInsurance: number; // annual
}

export function calculateMortgage(input: MortgageInput): LoanResult & {
  monthlyPrincipalInterest: number;
  monthlyTax: number;
  monthlyInsurance: number;
} {
  const out = amortize({
    principalCents: toCents(input.homePrice - input.downPayment),
    annualRatePercent: input.interestRate,
    termMonths: input.loanTerm * 12,
    method: 'levelPayment',
    extraMonthlyCents: 0,
  });
  const loan = toLoanResult(out);
  const monthlyTaxCents = roundCents(toCents(input.propertyTax) / 12);
  const monthlyInsuranceCents = roundCents(toCents(input.homeInsurance) / 12);
  const escrowTotalCents = (monthlyTaxCents + monthlyInsuranceCents) * out.payoffMonths;

  return {
    ...loan,
    monthlyPayment: toDollars(out.scheduledPaymentCents + monthlyTaxCents + monthlyInsuranceCents),
    monthlyPrincipalInterest: toDollars(out.scheduledPaymentCents),
    monthlyTax: toDollars(monthlyTaxCents),
    monthlyInsurance: toDollars(monthlyInsuranceCents),
    totalPayment: toDollars(out.totalPaidCents + escrowTotalCents),
  };
}

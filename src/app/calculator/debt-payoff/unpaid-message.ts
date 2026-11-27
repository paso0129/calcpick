import { UnpaidDebt } from '@/types/calculator';

export function unpaidDebtMessage(debt: UnpaidDebt): string {
  return debt.reason === 'minimumBelowInterest'
    ? `Your minimum payment on ${debt.name} doesn't cover the monthly interest, so the balance won't go down. Raise the payment or add an extra payment.`
    : `${debt.name} isn't paid off within 30 years at this payment. Raise the payment to see a payoff date.`;
}

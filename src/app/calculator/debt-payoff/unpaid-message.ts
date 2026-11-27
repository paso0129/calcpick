import { UnpaidDebt } from '@/types/calculator';

export function unpaidDebtMessage(debt: UnpaidDebt, hasExtraPayment: boolean): string {
  if (debt.reason === 'minimumBelowInterest') {
    return hasExtraPayment
      ? `Your minimum payment on ${debt.name} doesn't cover the monthly interest, and your extra payment doesn't reach it soon enough to pay it off within 30 years. Raise its minimum payment or your extra payment.`
      : `Your minimum payment on ${debt.name} doesn't cover the monthly interest, so the balance won't go down. Raise the payment or add an extra payment.`;
  }
  return hasExtraPayment
    ? `${debt.name} isn't paid off within 30 years, even with your extra payment. Raise its minimum payment or your extra payment.`
    : `${debt.name} isn't paid off within 30 years at this payment. Raise the payment or add an extra payment to see a payoff date.`;
}

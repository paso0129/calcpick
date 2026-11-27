import { describe, it, expect } from 'vitest';
import { unpaidDebtMessage } from './unpaid-message';

describe('unpaidDebtMessage', () => {
  it('explains why the balance does not fall', () => {
    expect(unpaidDebtMessage({ name: 'Visa', reason: 'minimumBelowInterest' }))
      .toBe("Your minimum payment on Visa doesn't cover the monthly interest, so the balance won't go down. Raise the payment or add an extra payment.");
  });
  it('says it takes longer than 30 years', () => {
    expect(unpaidDebtMessage({ name: 'Visa', reason: 'notWithin30Years' }))
      .toBe("Visa isn't paid off within 30 years at this payment. Raise the payment to see a payoff date.");
  });
});

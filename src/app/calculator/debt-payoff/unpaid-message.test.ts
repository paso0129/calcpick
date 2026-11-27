import { describe, it, expect } from 'vitest';
import { unpaidDebtMessage } from './unpaid-message';

describe('unpaidDebtMessage', () => {
  it('no extra: minimum below interest', () => {
    expect(unpaidDebtMessage({ id: '1', name: 'Visa', reason: 'minimumBelowInterest' }, false))
      .toBe("Your minimum payment on Visa doesn't cover the monthly interest, so the balance won't go down. Raise the payment or add an extra payment.");
  });
  it('no extra: too slow', () => {
    expect(unpaidDebtMessage({ id: '1', name: 'Visa', reason: 'notWithin30Years' }, false))
      .toBe("Visa isn't paid off within 30 years at this payment. Raise the payment or add an extra payment to see a payoff date.");
  });
  it('with extra: minimum below interest', () => {
    expect(unpaidDebtMessage({ id: '1', name: 'Visa', reason: 'minimumBelowInterest' }, true))
      .toBe("Your minimum payment on Visa doesn't cover the monthly interest, and your extra payment doesn't reach it soon enough to pay it off within 30 years. Raise its minimum payment or your extra payment.");
  });
  it('with extra: too slow', () => {
    expect(unpaidDebtMessage({ id: '1', name: 'Visa', reason: 'notWithin30Years' }, true))
      .toBe("Visa isn't paid off within 30 years, even with your extra payment. Raise its minimum payment or your extra payment.");
  });
});

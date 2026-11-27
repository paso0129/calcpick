import { describe, it, expect } from 'vitest';
import { debtsFromShare } from './share-debts';

describe('debtsFromShare', () => {
  it('clamps negatives to 0 and caps the rate at 100%', () => {
    expect(debtsFromShare([{ n: 'Card', b: -5000, r: 250, m: -50 }])).toEqual([
      { id: '1', name: 'Card', balance: 0, rate: 100, minPayment: 0 },
    ]);
  });
  it('turns Infinity, strings and junk into safe numbers', () => {
    expect(debtsFromShare([{ n: 42, b: 'Infinity', r: '18.5', m: 'abc' }])).toEqual([
      { id: '1', name: '', balance: 0, rate: 18.5, minPayment: 0 },
    ]);
  });
  it('keeps normal values', () => {
    expect(debtsFromShare([{ n: 'Loan', b: 10000, r: 8.5, m: 250 }])[0]).toMatchObject({ balance: 10000, rate: 8.5, minPayment: 250 });
  });

  it('ignores entries that are not objects', () => {
    expect(debtsFromShare([null, 5])).toEqual([
      { id: '1', name: '', balance: 0, rate: 0, minPayment: 0 },
      { id: '2', name: '', balance: 0, rate: 0, minPayment: 0 },
    ]);
  });
});

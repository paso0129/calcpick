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

describe('debt limits shared by the inputs and share URLs', () => {
  it('clampDebtField uses the same limits as share URLs', async () => {
    const { clampDebtField, DEBT_RANGES } = await import('./share-debts');
    expect(clampDebtField('balance', 20_000_000)).toBe(DEBT_RANGES.balance.max);
    expect(clampDebtField('minPayment', 2_000_000)).toBe(DEBT_RANGES.minPayment.max);
    expect(clampDebtField('rate', 150)).toBe(100);
    expect(clampDebtField('balance', -1)).toBe(0);
    expect(clampDebtField('balance', 12_345)).toBe(12_345);
  });

  it('a value typed into the input survives a share round trip unchanged', async () => {
    const { clampDebtField } = await import('./share-debts');
    const typed = clampDebtField('balance', 20_000_000);
    expect(debtsFromShare([{ n: 'Big', b: typed, r: 5, m: 100 }])[0].balance).toBe(typed);
  });

  it('share URLs keep at most MAX_DEBTS debts', async () => {
    const { MAX_DEBTS } = await import('./share-debts');
    const many = Array.from({ length: MAX_DEBTS + 5 }, (_, i) => ({ n: `D${i}`, b: 100, r: 5, m: 10 }));
    const loaded = debtsFromShare(many);
    expect(loaded).toHaveLength(MAX_DEBTS);
    expect(loaded[MAX_DEBTS - 1].name).toBe(`D${MAX_DEBTS - 1}`);
  });

  it('canAddDebt stops at MAX_DEBTS', async () => {
    const { canAddDebt, MAX_DEBTS } = await import('./share-debts');
    expect(canAddDebt(MAX_DEBTS - 1)).toBe(true);
    expect(canAddDebt(MAX_DEBTS)).toBe(false);
  });
});

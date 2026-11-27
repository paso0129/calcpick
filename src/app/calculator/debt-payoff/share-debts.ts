import { DebtItem } from '@/types/calculator';
import { finiteOrZero } from '@/lib/money';
import { clampToRange } from '@/lib/calculators/option-params';

/**
 * One set of limits for the debt input fields and for share URLs, so a typed value always
 * survives a share link: never negative, rate at most 100%.
 */
export const DEBT_RANGES = {
  balance: { min: 0, max: 10_000_000 },
  rate: { min: 0, max: 100 },
  minPayment: { min: 0, max: 1_000_000 },
  extraPayment: { min: 0, max: 2_000 },
} as const;

/**
 * Most debts one list can hold (Add Debt and share URLs). Covers a household's cards and loans
 * while keeping the comparison, chart and share link (about 60 characters per debt) readable.
 */
export const MAX_DEBTS = 20;

type DebtField = 'balance' | 'rate' | 'minPayment';

export function clampDebtField(field: DebtField, value: number): number {
  return clampToRange(value, DEBT_RANGES[field]);
}

export function canAddDebt(currentCount: number): boolean {
  return currentCount < MAX_DEBTS;
}

interface SharedDebt {
  n?: unknown;
  b?: unknown;
  r?: unknown;
  m?: unknown;
}

/** Debts from a share URL. Untrusted: at most MAX_DEBTS, numbers made finite and clamped to the field limits. */
export function debtsFromShare(items: readonly unknown[]): DebtItem[] {
  return items.slice(0, MAX_DEBTS).map((raw, i) => {
    const item: SharedDebt = typeof raw === 'object' && raw !== null ? raw : {};
    return {
      id: String(i + 1),
      name: typeof item.n === 'string' ? item.n : '',
      balance: clampDebtField('balance', finiteOrZero(item.b)),
      rate: clampDebtField('rate', finiteOrZero(item.r)),
      minPayment: clampDebtField('minPayment', finiteOrZero(item.m)),
    };
  });
}

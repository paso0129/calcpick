import { DebtItem } from '@/types/calculator';
import { finiteOrZero } from '@/lib/money';
import { clampToRange } from '@/lib/calculators/option-params';

/** Same limits as the input fields: never negative, rate at most 100%. */
export const DEBT_RANGES = {
  balance: { min: 0, max: 10_000_000 },
  rate: { min: 0, max: 100 },
  minPayment: { min: 0, max: 1_000_000 },
  extraPayment: { min: 0, max: 2_000 },
} as const;

interface SharedDebt {
  n?: unknown;
  b?: unknown;
  r?: unknown;
  m?: unknown;
}

/** Debts from a share URL. Untrusted: numbers are made finite and clamped to the field limits. */
export function debtsFromShare(items: readonly unknown[]): DebtItem[] {
  return items.map((raw, i) => {
    const item: SharedDebt = typeof raw === 'object' && raw !== null ? raw : {};
    return {
      id: String(i + 1),
      name: typeof item.n === 'string' ? item.n : '',
      balance: clampToRange(finiteOrZero(item.b), DEBT_RANGES.balance),
      rate: clampToRange(finiteOrZero(item.r), DEBT_RANGES.rate),
      minPayment: clampToRange(finiteOrZero(item.m), DEBT_RANGES.minPayment),
    };
  });
}

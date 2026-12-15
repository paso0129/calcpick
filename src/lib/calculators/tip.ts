/**
 * Tip math in integer cents.
 * - Tip = tipPercent of (bill − tax), rounded half-up to the cent. Tax ≥ bill → tip base is 0.
 * - Total = bill + tip (tax is already inside the bill).
 * - Round up (2+ people): each share goes up to the next whole dollar; the extra becomes tip.
 *   isRoundedUp is true only when that actually raised the shares (an even-dollar split stays as is).
 * - Without round up, per-person amounts are rounded half-up to the cent.
 */
import { finiteOrZero, roundCents, toCents, toDollars } from '@/lib/money';
import { compactParams, readFlag, readNumber } from './option-params';

export interface TipInput {
  bill: number;
  tipPercent: number;
  split: number;
  tax: number;
  roundUp: boolean;
}

export interface TipResult {
  /** Amount the tip is calculated on (bill − tax), dollars. */
  tipBase: number;
  tip: number;
  /** Tip as a percent of the tip base; null when the base is 0. */
  effectivePercent: number | null;
  total: number;
  perPerson: number;
  tipPerPerson: number;
  isRoundedUp: boolean;
}

const CENTS_PER_DOLLAR = 100;

export function calculateTip(input: TipInput): TipResult {
  const billCents = Math.max(0, toCents(finiteOrZero(input.bill)));
  const taxCents = Math.max(0, toCents(finiteOrZero(input.tax)));
  const percent = Math.max(0, finiteOrZero(input.tipPercent));
  const split = Math.max(1, Math.floor(finiteOrZero(input.split)));
  const baseCents = Math.max(0, billCents - taxCents);

  let tipCents = roundCents((baseCents * percent) / 100);
  let totalCents = billCents + tipCents;
  let perPersonCents = roundCents(totalCents / split);

  const roundedShareCents = Math.ceil(totalCents / (split * CENTS_PER_DOLLAR)) * CENTS_PER_DOLLAR;
  const isRoundedUp = input.roundUp && split > 1 && roundedShareCents * split > totalCents;
  if (isRoundedUp) {
    perPersonCents = roundedShareCents;
    totalCents = perPersonCents * split;
    tipCents = totalCents - billCents;
  }

  return {
    tipBase: toDollars(baseCents),
    tip: toDollars(tipCents),
    effectivePercent: baseCents > 0 ? (tipCents / baseCents) * 100 : null,
    total: toDollars(totalCents),
    perPerson: toDollars(perPersonCents),
    tipPerPerson: toDollars(roundCents(tipCents / split)),
    isRoundedUp,
  };
}

// ---- share URL values ----

export const MAX_SPLIT = 20;

/** Split count from the share URL: a whole number 1–20, otherwise null (use the default). */
export function parseSplitCount(params: URLSearchParams): number | null {
  const raw = params.get('s');
  if (raw === null || raw.trim() === '') return null;
  const n = Number(raw);
  return Number.isInteger(n) && n >= 1 && n <= MAX_SPLIT ? n : null;
}

export interface TipOptions {
  tax: number;
  roundUp: boolean;
}

export const DEFAULT_TIP_OPTIONS: TipOptions = { tax: 0, roundUp: false };

export const MAX_TAX = 1_000_000;

export function parseTipOptions(params: URLSearchParams): TipOptions {
  const d = DEFAULT_TIP_OPTIONS;
  return {
    tax: readNumber(params, 'tx', d.tax, { min: 0, max: MAX_TAX }),
    roundUp: readFlag(params, 'r', d.roundUp),
  };
}

export function tipOptionsParams(o: TipOptions): Record<string, string | number> {
  const d = DEFAULT_TIP_OPTIONS;
  return compactParams([
    ['tx', o.tax, d.tax],
    ['r', o.roundUp, d.roundUp],
  ]);
}

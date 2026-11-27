import { formatWholeDollars } from '@/lib/format';
import { compactParams, readFlag, readNullableNumber, readNumber } from './option-params';

export interface AutoLoanOptions {
  salesTaxRate: number | null;
  tradeInReducesTax: boolean;
  amountOwed: number;
  rebate: number;
  taxBeforeRebate: boolean;
  taxableFees: number;
  nonTaxableFees: number;
}

export const DEFAULT_AUTO_LOAN_OPTIONS: AutoLoanOptions = {
  salesTaxRate: null,
  tradeInReducesTax: true,
  amountOwed: 0,
  rebate: 0,
  taxBeforeRebate: true,
  taxableFees: 0,
  nonTaxableFees: 0,
};

export const AUTO_LOAN_OPTION_RANGES = {
  salesTaxRate: { min: 0, max: 15 },
  amountOwed: { min: 0, max: 500_000 },
  rebate: { min: 0, max: 500_000 },
  fees: { min: 0, max: 10_000 },
} as const;

export function parseAutoLoanOptions(params: URLSearchParams): AutoLoanOptions {
  const d = DEFAULT_AUTO_LOAN_OPTIONS;
  const r = AUTO_LOAN_OPTION_RANGES;
  return {
    salesTaxRate: readNullableNumber(params, 'tx', r.salesTaxRate),
    tradeInReducesTax: readFlag(params, 'tic', d.tradeInReducesTax),
    amountOwed: readNumber(params, 'ow', d.amountOwed, r.amountOwed),
    rebate: readNumber(params, 'rb', d.rebate, r.rebate),
    taxBeforeRebate: readFlag(params, 'trb', d.taxBeforeRebate),
    taxableFees: readNumber(params, 'tf', d.taxableFees, r.fees),
    nonTaxableFees: readNumber(params, 'ntf', d.nonTaxableFees, r.fees),
  };
}

export function autoLoanOptionsParams(o: AutoLoanOptions): Record<string, string | number> {
  const d = DEFAULT_AUTO_LOAN_OPTIONS;
  return compactParams([
    ['tx', o.salesTaxRate, d.salesTaxRate],
    ['tic', o.tradeInReducesTax, d.tradeInReducesTax],
    ['ow', o.amountOwed, d.amountOwed],
    ['rb', o.rebate, d.rebate],
    ['trb', o.taxBeforeRebate, d.taxBeforeRebate],
    ['tf', o.taxableFees, d.taxableFees],
    ['ntf', o.nonTaxableFees, d.nonTaxableFees],
  ]);
}

export function hasCustomAutoLoanOptions(o: AutoLoanOptions): boolean {
  return Object.keys(autoLoanOptionsParams(o)).length > 0;
}

export function autoLoanOptionsSummary(o: AutoLoanOptions): string {
  const fees = o.taxableFees + o.nonTaxableFees;
  return [
    o.salesTaxRate !== null ? `Tax ${o.salesTaxRate}%` : null,
    o.amountOwed > 0 ? `Owed ${formatWholeDollars(o.amountOwed)}` : null,
    o.rebate > 0 ? `Rebate ${formatWholeDollars(o.rebate)}` : null,
    fees > 0 ? `Fees ${formatWholeDollars(fees)}` : null,
  ].filter(Boolean).join(' · ');
}

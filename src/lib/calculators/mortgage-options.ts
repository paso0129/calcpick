import { formatWholeDollars } from '@/lib/format';
import { LoanType } from './mortgage';
import { compactParams, readEnum, readFlag, readNullableNumber, readNumber } from './option-params';

export interface MortgageOptions {
  loanType: LoanType;
  pmiRate: number | null;
  fhaUpfrontRate: number | null;
  fhaAnnualRate: number | null;
  vaFirstUse: boolean;
  vaExempt: boolean;
  /** Only used when the VA rate table cannot be shown. */
  vaFeeRate: number | null;
  hoa: number;
  extraMonthly: number;
  biweekly: boolean;
  grossMonthlyIncome: number | null;
  otherMonthlyDebts: number;
}

export const DEFAULT_MORTGAGE_OPTIONS: MortgageOptions = {
  loanType: 'conventional',
  pmiRate: null,
  fhaUpfrontRate: null,
  fhaAnnualRate: null,
  vaFirstUse: true,
  vaExempt: false,
  vaFeeRate: null,
  hoa: 0,
  extraMonthly: 0,
  biweekly: false,
  grossMonthlyIncome: null,
  otherMonthlyDebts: 0,
};

export const MORTGAGE_OPTION_RANGES = {
  pmiRate: { min: 0, max: 3 },
  fhaUpfrontRate: { min: 0, max: 5 },
  fhaAnnualRate: { min: 0, max: 2 },
  vaFeeRate: { min: 0, max: 5 },
  grossMonthlyIncome: { min: 0, max: 1_000_000 },
  otherMonthlyDebts: { min: 0, max: 100_000 },
  hoa: { min: 0, max: 5000 },
  extraMonthly: { min: 0, max: 1_000_000 },
} as const;

export function parseMortgageOptions(params: URLSearchParams): MortgageOptions {
  const d = DEFAULT_MORTGAGE_OPTIONS;
  const r = MORTGAGE_OPTION_RANGES;
  return {
    loanType: readEnum(params, 'lty', ['conventional', 'fha', 'va'] as const, d.loanType),
    pmiRate: readNullableNumber(params, 'pmi', r.pmiRate),
    fhaUpfrontRate: readNullableNumber(params, 'fup', r.fhaUpfrontRate),
    fhaAnnualRate: readNullableNumber(params, 'fam', r.fhaAnnualRate),
    vaFirstUse: readFlag(params, 'vfu', d.vaFirstUse),
    vaExempt: readFlag(params, 'vx', d.vaExempt),
    vaFeeRate: readNullableNumber(params, 'vfr', r.vaFeeRate),
    hoa: readNumber(params, 'hoa', d.hoa, MORTGAGE_OPTION_RANGES.hoa),
    extraMonthly: readNumber(params, 'xp', d.extraMonthly, MORTGAGE_OPTION_RANGES.extraMonthly),
    biweekly: readFlag(params, 'bw', d.biweekly),
    grossMonthlyIncome: readNullableNumber(params, 'inc', r.grossMonthlyIncome),
    otherMonthlyDebts: readNumber(params, 'od', d.otherMonthlyDebts, r.otherMonthlyDebts),
  };
}

export function mortgageOptionsParams(o: MortgageOptions): Record<string, string | number> {
  const d = DEFAULT_MORTGAGE_OPTIONS;
  return compactParams([
    ['lty', o.loanType, d.loanType],
    ['pmi', o.pmiRate, d.pmiRate],
    ['fup', o.fhaUpfrontRate, d.fhaUpfrontRate],
    ['fam', o.fhaAnnualRate, d.fhaAnnualRate],
    ['vfu', o.vaFirstUse, d.vaFirstUse],
    ['vx', o.vaExempt, d.vaExempt],
    ['vfr', o.vaFeeRate, d.vaFeeRate],
    ['hoa', o.hoa, d.hoa],
    ['xp', o.extraMonthly, d.extraMonthly],
    ['bw', o.biweekly, d.biweekly],
    ['inc', o.grossMonthlyIncome, d.grossMonthlyIncome],
    ['od', o.otherMonthlyDebts, d.otherMonthlyDebts],
  ]);
}

export function hasCustomMortgageOptions(o: MortgageOptions): boolean {
  return Object.keys(mortgageOptionsParams(o)).length > 0;
}

export function mortgageOptionsSummary(o: MortgageOptions): string {
  return [
    o.loanType === 'fha' ? 'FHA' : o.loanType === 'va' ? 'VA' : null,
    o.loanType === 'conventional' && o.pmiRate !== null ? `PMI ${o.pmiRate}%` : null,
    o.hoa > 0 ? `HOA ${formatWholeDollars(o.hoa)}` : null,
    o.extraMonthly > 0 ? `Extra ${formatWholeDollars(o.extraMonthly)}/mo` : null,
    o.biweekly ? 'Biweekly' : null,
    o.grossMonthlyIncome !== null ? 'Income' : null,
  ].filter(Boolean).join(' · ');
}

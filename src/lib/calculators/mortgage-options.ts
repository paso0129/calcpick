import { formatWholeDollars } from '@/lib/format';
import { compactParams, readFlag, readNullableNumber, readNumber } from './option-params';

export interface MortgageOptions {
  pmiRate: number | null;
  hoa: number;
  extraMonthly: number;
  biweekly: boolean;
}

export const DEFAULT_MORTGAGE_OPTIONS: MortgageOptions = {
  pmiRate: null,
  hoa: 0,
  extraMonthly: 0,
  biweekly: false,
};

export const MORTGAGE_OPTION_RANGES = {
  pmiRate: { min: 0, max: 3 },
  hoa: { min: 0, max: 5000 },
  extraMonthly: { min: 0, max: 1_000_000 },
} as const;

export function parseMortgageOptions(params: URLSearchParams): MortgageOptions {
  const d = DEFAULT_MORTGAGE_OPTIONS;
  return {
    pmiRate: readNullableNumber(params, 'pmi', MORTGAGE_OPTION_RANGES.pmiRate),
    hoa: readNumber(params, 'hoa', d.hoa, MORTGAGE_OPTION_RANGES.hoa),
    extraMonthly: readNumber(params, 'xp', d.extraMonthly, MORTGAGE_OPTION_RANGES.extraMonthly),
    biweekly: readFlag(params, 'bw', d.biweekly),
  };
}

export function mortgageOptionsParams(o: MortgageOptions): Record<string, string | number> {
  const d = DEFAULT_MORTGAGE_OPTIONS;
  return compactParams([
    ['pmi', o.pmiRate, d.pmiRate],
    ['hoa', o.hoa, d.hoa],
    ['xp', o.extraMonthly, d.extraMonthly],
    ['bw', o.biweekly, d.biweekly],
  ]);
}

export function hasCustomMortgageOptions(o: MortgageOptions): boolean {
  return Object.keys(mortgageOptionsParams(o)).length > 0;
}

export function mortgageOptionsSummary(o: MortgageOptions): string {
  return [
    o.pmiRate !== null ? `PMI ${o.pmiRate}%` : null,
    o.hoa > 0 ? `HOA ${formatWholeDollars(o.hoa)}` : null,
    o.extraMonthly > 0 ? `Extra ${formatWholeDollars(o.extraMonthly)}/mo` : null,
    o.biweekly ? 'Biweekly' : null,
  ].filter(Boolean).join(' · ');
}

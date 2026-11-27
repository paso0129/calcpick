import { ContributionTiming, RateType } from './compound-interest';
import { compactParams, readEnum, readNullableNumber } from './option-params';

export interface CompoundOptions {
  rateType: RateType;
  contributionTiming: ContributionTiming;
  inflationRate: number | null;
}

export const DEFAULT_COMPOUND_OPTIONS: CompoundOptions = {
  rateType: 'nominal',
  contributionTiming: 'start',
  inflationRate: null,
};

export const INFLATION_RANGE = { min: 0, max: 15 } as const;

export function parseCompoundOptions(params: URLSearchParams): CompoundOptions {
  const d = DEFAULT_COMPOUND_OPTIONS;
  return {
    rateType: readEnum(params, 'rt', ['nominal', 'apy'] as const, d.rateType),
    contributionTiming: readEnum(params, 'ct', ['start', 'end'] as const, d.contributionTiming),
    inflationRate: readNullableNumber(params, 'inf', INFLATION_RANGE),
  };
}

export function compoundOptionsParams(o: CompoundOptions): Record<string, string | number> {
  const d = DEFAULT_COMPOUND_OPTIONS;
  return compactParams([
    ['rt', o.rateType, d.rateType],
    ['ct', o.contributionTiming, d.contributionTiming],
    ['inf', o.inflationRate, d.inflationRate],
  ]);
}

export function hasCustomCompoundOptions(o: CompoundOptions): boolean {
  return Object.keys(compoundOptionsParams(o)).length > 0;
}

export function compoundOptionsSummary(o: CompoundOptions): string {
  return [
    o.rateType === 'apy' ? 'APY' : null,
    o.contributionTiming === 'end' ? 'End of month' : null,
    o.inflationRate !== null ? `Inflation ${o.inflationRate}%` : null,
  ].filter(Boolean).join(' · ');
}

import { describe, it, expect } from 'vitest';
import {
  DEFAULT_COMPOUND_OPTIONS,
  parseCompoundOptions,
  compoundOptionsParams,
  compoundOptionsSummary,
  hasCustomCompoundOptions,
} from './compound-options';

describe('compound interest options', () => {
  it('old URLs parse to defaults', () => {
    const o = parseCompoundOptions(new URLSearchParams('ii=1000&cf=12'));
    expect(o).toEqual(DEFAULT_COMPOUND_OPTIONS);
    expect(hasCustomCompoundOptions(o)).toBe(false);
  });

  it('round-trips options', () => {
    const o = { rateType: 'apy' as const, contributionTiming: 'end' as const, inflationRate: 3 };
    const params = compoundOptionsParams(o);
    expect(params).toEqual({ rt: 'apy', ct: 'end', inf: 3 });
    expect(parseCompoundOptions(new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)])))).toEqual(o);
  });

  it('broken values fall back', () => {
    expect(parseCompoundOptions(new URLSearchParams('rt=x&ct=y&inf=99'))).toEqual(DEFAULT_COMPOUND_OPTIONS);
  });

  it('summary', () => {
    expect(compoundOptionsSummary(DEFAULT_COMPOUND_OPTIONS)).toBe('');
    expect(compoundOptionsSummary({ rateType: 'apy', contributionTiming: 'end', inflationRate: 3 }))
      .toBe('APY · End of month · Inflation 3%');
  });
});

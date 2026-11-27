import { describe, it, expect } from 'vitest';
import { toCents, toDollars, roundCents } from './money';

describe('money', () => {
  it('converts dollars to integer cents with half-up rounding', () => {
    expect(toCents(1769.79)).toBe(176979);
    expect(toCents(0.125)).toBe(13);
    expect(toCents(0)).toBe(0);
  });

  it('converts cents back to dollars', () => {
    expect(toDollars(176979)).toBe(1769.79);
  });

  it('rounds a fractional cent value half-up', () => {
    expect(roundCents(13124.5)).toBe(13125);
    expect(roundCents(13124.49)).toBe(13124);
  });
});

describe('toCents floating-point safety', () => {
  it('rounds values that are just under .5 in binary half-up', () => {
    expect(toCents(1.005)).toBe(101);
    expect(toCents(8.675)).toBe(868);
    expect(toCents(1.255)).toBe(126);
  });
  it('rounds negatives symmetrically (half away from zero)', () => {
    expect(toCents(-1.005)).toBe(-101);
    expect(toCents(-0.125)).toBe(-13);
  });
  it('keeps large dollar amounts exact', () => {
    expect(toCents(1_234_567.89)).toBe(123_456_789);
  });
});

describe('toCents NaN and finiteOrZero', () => {
  it('NaN stays NaN instead of becoming 0 cents', () => {
    expect(toCents(Number.NaN)).toBeNaN();
  });
  it('-0 becomes 0', () => {
    expect(Object.is(toCents(-0), 0)).toBe(true);
    expect(Object.is(toCents(-0.001), 0)).toBe(true);
  });
  it('finiteOrZero accepts numeric strings and rejects junk', async () => {
    const { finiteOrZero } = await import('./money');
    expect(finiteOrZero(12.5)).toBe(12.5);
    expect(finiteOrZero('300')).toBe(300);
    expect(finiteOrZero('abc')).toBe(0);
    expect(finiteOrZero(Number.POSITIVE_INFINITY)).toBe(0);
    expect(finiteOrZero(undefined)).toBe(0);
  });
});

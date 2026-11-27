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

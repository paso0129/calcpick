import { describe, it, expect } from 'vitest';
import { calculateTip, parseSplitCount, parseTipOptions, tipOptionsParams, DEFAULT_TIP_OPTIONS } from './tip';

const base = { bill: 85, tipPercent: 18, split: 1, tax: 0, roundUp: false };

describe('calculateTip', () => {
  it('matches the old math with no tax and no round up', () => {
    const r = calculateTip(base);
    expect(r.tip).toBe(15.3);
    expect(r.total).toBe(100.3);
    expect(r.perPerson).toBe(100.3);
    expect(r.tipPerPerson).toBe(15.3);
    expect(r.effectivePercent).toBeCloseTo(18);
    expect(r.isRoundedUp).toBe(false);
  });

  it('rounds the tip half-up to the cent', () => {
    // 10.05 * 15% = 1.5075 → 1.51
    expect(calculateTip({ ...base, bill: 10.05, tipPercent: 15 }).tip).toBe(1.51);
    // 10.03 * 15% = 1.5045 → 1.50
    expect(calculateTip({ ...base, bill: 10.03, tipPercent: 15 }).tip).toBe(1.5);
  });

  it('bill 0 gives all zeros', () => {
    const r = calculateTip({ ...base, bill: 0, split: 3, roundUp: true });
    expect(r).toMatchObject({ tip: 0, total: 0, perPerson: 0, tipPerPerson: 0, effectivePercent: null });
  });

  it('tip 0% keeps total = bill', () => {
    expect(calculateTip({ ...base, tipPercent: 0 }).total).toBe(85);
  });

  it('split without round up rounds per person half-up to the cent', () => {
    // total 100.30 / 3 = 33.4333 → 33.43
    const r = calculateTip({ ...base, split: 3 });
    expect(r.perPerson).toBe(33.43);
    expect(r.tipPerPerson).toBe(5.1);
  });

  it('round up raises each share to the next dollar and shows the real tip', () => {
    // 100.30 / 3 = 33.43 → 34 each → total 102, tip 17
    const r = calculateTip({ ...base, split: 3, roundUp: true });
    expect(r.perPerson).toBe(34);
    expect(r.total).toBe(102);
    expect(r.tip).toBe(17);
    expect(r.effectivePercent).toBeCloseTo(20);
    expect(r.isRoundedUp).toBe(true);
  });

  it('round up leaves an evenly divisible total alone', () => {
    // 100 * 20% = 20 → 120 / 3 = 40 exactly
    const r = calculateTip({ ...base, bill: 100, tipPercent: 20, split: 3, roundUp: true });
    expect(r.perPerson).toBe(40);
    expect(r.tip).toBe(20);
  });

  it('round up is ignored for 1 person', () => {
    const r = calculateTip({ ...base, roundUp: true });
    expect(r.total).toBe(100.3);
    expect(r.isRoundedUp).toBe(false);
  });

  it('tax: tip on bill − tax, total = bill + tip', () => {
    // (85 − 7) * 18% = 14.04
    const r = calculateTip({ ...base, tax: 7 });
    expect(r.tipBase).toBe(78);
    expect(r.tip).toBe(14.04);
    expect(r.total).toBe(99.04);
  });

  it('tax ≥ bill gives zero tip base and no tip', () => {
    for (const tax of [85, 100]) {
      const r = calculateTip({ ...base, tax });
      expect(r.tipBase).toBe(0);
      expect(r.tip).toBe(0);
      expect(r.total).toBe(85);
      expect(r.effectivePercent).toBeNull();
    }
  });

  it('tax and round up together', () => {
    // base 78, tip 14.04, total 99.04 / 2 = 49.52 → 50 each, total 100, tip 15
    const r = calculateTip({ ...base, tax: 7, split: 2, roundUp: true });
    expect(r.perPerson).toBe(50);
    expect(r.tip).toBe(15);
    expect(r.effectivePercent).toBeCloseTo((15 / 78) * 100);
  });

  it('guards bad numbers', () => {
    const r = calculateTip({ bill: NaN, tipPercent: -5, split: 0, tax: -3, roundUp: false });
    expect(r).toMatchObject({ tip: 0, total: 0, perPerson: 0 });
  });
});

describe('tip share options', () => {
  it('old URLs parse to defaults and defaults are left out', () => {
    expect(parseTipOptions(new URLSearchParams('b=85&t=18&s=1'))).toEqual(DEFAULT_TIP_OPTIONS);
    expect(tipOptionsParams(DEFAULT_TIP_OPTIONS)).toEqual({});
  });

  it('round-trips tax and round up', () => {
    const params = tipOptionsParams({ tax: 7.5, roundUp: true });
    expect(params).toEqual({ tx: 7.5, r: 1 });
    expect(parseTipOptions(new URLSearchParams('tx=7.5&r=1'))).toEqual({ tax: 7.5, roundUp: true });
  });

  it('rejects bad values', () => {
    expect(parseTipOptions(new URLSearchParams('tx=-1&r=yes'))).toEqual(DEFAULT_TIP_OPTIONS);
    expect(parseTipOptions(new URLSearchParams('tx=abc')).tax).toBe(0);
    expect(parseTipOptions(new URLSearchParams('tx=1e9')).tax).toBe(0);
  });
});

describe('round up flag', () => {
  it('is false when the shares are already whole dollars', () => {
    // $90, 0%, 3 people → $30 each, nothing to round
    const r = calculateTip({ bill: 90, tipPercent: 0, split: 3, tax: 0, roundUp: true });
    expect(r.isRoundedUp).toBe(false);
    expect(r).toMatchObject({ perPerson: 30, total: 90, tip: 0 });
  });

  it('is false for $100 at 20% split 3 ($40 each)', () => {
    expect(calculateTip({ bill: 100, tipPercent: 20, split: 3, tax: 0, roundUp: true }).isRoundedUp).toBe(false);
  });

  it('tax ≥ bill with round up: tip comes only from rounding and percent is null', () => {
    // bill 10.50, tax 10.50 → base 0; 10.50 / 2 = 5.25 → 6 each, tip 1.50
    const r = calculateTip({ bill: 10.5, tipPercent: 18, split: 2, tax: 10.5, roundUp: true });
    expect(r).toMatchObject({ isRoundedUp: true, perPerson: 6, tip: 1.5, effectivePercent: null });
  });
});

describe('parseSplitCount', () => {
  const parse = (q: string) => parseSplitCount(new URLSearchParams(q));
  it('accepts whole numbers 1–20', () => {
    expect(parse('s=1')).toBe(1);
    expect(parse('s=20')).toBe(20);
  });
  it('rejects missing, empty, fractional, out-of-range and non-numbers', () => {
    for (const q of ['', 's=', 's=0', 's=21', 's=2.5', 's=-3', 's=abc', 's=Infinity', 's=1e3']) {
      expect(parse(q)).toBeNull();
    }
  });
});

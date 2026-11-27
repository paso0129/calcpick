import { describe, it, expect } from 'vitest';
import { solveAprPercent } from './apr';

const level = (cents: number, n: number) => Array.from({ length: n }, () => cents);

describe('solveAprPercent', () => {
  it('equals the note rate when there is no fee', () => {
    // $15,000, 8.5%, 36 months; last payment differs by a few cents
    const payments = [...level(47351, 35), 47336];
    expect(solveAprPercent(1_500_000, payments)).toBeCloseTo(8.5, 2);
  });

  it('is 0 when payments sum to the cash received', () => {
    expect(solveAprPercent(120_000, level(10_000, 12))).toBe(0);
  });

  it('handles a 15% fee on a 12-month loan (40.28%)', () => {
    const payments = [...level(130830, 11), 130830];
    expect(Number(solveAprPercent(1_275_000, payments).toFixed(2))).toBeCloseTo(40.28, 1);
  });

  it('returns 0 for empty payments or no cash', () => {
    expect(solveAprPercent(0, [])).toBe(0);
    expect(solveAprPercent(100, [])).toBe(0);
  });
});

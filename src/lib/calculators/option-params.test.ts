import { describe, it, expect } from 'vitest';
import { readNumber, readNullableNumber, readEnum, readFlag, compactParams } from './option-params';

const p = (q: string) => new URLSearchParams(q);

describe('option params', () => {
  it('readNumber returns the fallback for missing, non-numeric or out-of-range values', () => {
    expect(readNumber(p('a=5'), 'a', 0, { min: 0, max: 10 })).toBe(5);
    expect(readNumber(p(''), 'a', 3, { min: 0, max: 10 })).toBe(3);
    expect(readNumber(p('a=xyz'), 'a', 3, { min: 0, max: 10 })).toBe(3);
    expect(readNumber(p('a=-1'), 'a', 3, { min: 0, max: 10 })).toBe(3);
    expect(readNumber(p('a=11'), 'a', 3, { min: 0, max: 10 })).toBe(3);
    expect(readNumber(p('a='), 'a', 3, { min: 0, max: 10 })).toBe(3);
  });

  it('readNullableNumber returns null when the key is missing or invalid', () => {
    expect(readNullableNumber(p('a=0.5'), 'a', { min: 0, max: 3 })).toBe(0.5);
    expect(readNullableNumber(p(''), 'a', { min: 0, max: 3 })).toBeNull();
    expect(readNullableNumber(p('a=9'), 'a', { min: 0, max: 3 })).toBeNull();
  });

  it('readEnum accepts only listed values', () => {
    expect(readEnum(p('t=fha'), 't', ['conventional', 'fha'] as const, 'conventional')).toBe('fha');
    expect(readEnum(p('t=xyz'), 't', ['conventional', 'fha'] as const, 'conventional')).toBe('conventional');
  });

  it('readFlag reads 1/0 and falls back otherwise', () => {
    expect(readFlag(p('f=1'), 'f', false)).toBe(true);
    expect(readFlag(p('f=0'), 'f', true)).toBe(false);
    expect(readFlag(p('f=yes'), 'f', true)).toBe(true);
  });

  it('compactParams drops entries equal to their default', () => {
    expect(compactParams([
      ['a', 0, 0], ['b', 5, 0], ['c', null, null], ['d', true, false], ['e', 'fha', 'conventional'],
    ])).toEqual({ b: 5, d: 1, e: 'fha' });
  });
});

describe('clampToRange', () => {
  it('clamps to the bounds', async () => {
    const { clampToRange } = await import('./option-params');
    expect(clampToRange(-1, { min: 0, max: 10 })).toBe(0);
    expect(clampToRange(11, { min: 0, max: 10 })).toBe(10);
    expect(clampToRange(5, { min: 0, max: 10 })).toBe(5);
  });
});

import { describe, it, expect } from 'vitest';
import { getParamNumber } from './share';

const p = (q: string) => new URLSearchParams(q);

describe('getParamNumber', () => {
  it('reads finite numbers', () => {
    expect(getParamNumber(p('hp=350000'), 'hp')).toBe(350000);
    expect(getParamNumber(p('ir=6.5'), 'ir')).toBe(6.5);
  });
  it('rejects Infinity, -Infinity, NaN and missing keys', () => {
    expect(getParamNumber(p('hp=Infinity'), 'hp')).toBeNull();
    expect(getParamNumber(p('hp=-Infinity'), 'hp')).toBeNull();
    expect(getParamNumber(p('hp=1e999'), 'hp')).toBeNull();
    expect(getParamNumber(p('hp=abc'), 'hp')).toBeNull();
    expect(getParamNumber(p(''), 'hp')).toBeNull();
  });
  it('treats an empty value as missing', () => {
    expect(getParamNumber(p('hp='), 'hp')).toBeNull();
  });
});

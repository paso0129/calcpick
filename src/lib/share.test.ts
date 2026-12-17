import { describe, it, expect } from 'vitest';
import { getParamInteger, getParamNumber, tryShareSheet } from './share';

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

describe('tryShareSheet', () => {
  const data = { title: 'Tip Calculator', url: 'https://www.calcpick.com/calculator/tip?b=85' };
  const rejectWith = (name: string) => async () => { throw new DOMException('x', name); };

  it('touch + Web Share: opens the sheet with title and url', async () => {
    const calls: ShareData[] = [];
    const result = await tryShareSheet(async (d) => { calls.push(d); }, true, data);
    expect(result).toBe('shared');
    expect(calls).toEqual([data]);
  });

  it('desktop (no coarse pointer): never calls share, caller copies', async () => {
    let called = false;
    expect(await tryShareSheet(async () => { called = true; }, false, data)).toBe('unavailable');
    expect(called).toBe(false);
  });

  it('no Web Share API: caller copies', async () => {
    expect(await tryShareSheet(undefined, true, data)).toBe('unavailable');
  });

  it('user cancels (AbortError): do nothing', async () => {
    expect(await tryShareSheet(rejectWith('AbortError'), true, data)).toBe('dismissed');
  });

  it('sheet already open (InvalidStateError): do nothing', async () => {
    expect(await tryShareSheet(rejectWith('InvalidStateError'), true, data)).toBe('dismissed');
  });

  it('other failures fall back to copying', async () => {
    expect(await tryShareSheet(rejectWith('NotAllowedError'), true, data)).toBe('unavailable');
    expect(await tryShareSheet(async () => { throw new Error('boom'); }, true, data)).toBe('unavailable');
  });
});

describe('getParamInteger', () => {
  const p = (q: string) => new URLSearchParams(q);

  it('rounds a shared fraction to a whole number', () => {
    expect(getParamInteger(p('lt=18.5'), 'lt')).toBe(19);
    expect(getParamInteger(p('y=4.4'), 'y')).toBe(4);
  });

  it('returns null for a missing or invalid param', () => {
    expect(getParamInteger(p(''), 'lt')).toBeNull();
    expect(getParamInteger(p('lt=abc'), 'lt')).toBeNull();
  });
});

import { describe, it, expect } from 'vitest';
import { Rule, ruleStatus, pickUsable, sourceLine } from './rule';

const rule = (over: Partial<Rule<number>> = {}): Rule<number> => ({
  value: 1,
  effectiveFrom: '2027-01-01',
  effectiveTo: '2027-12-31',
  reviewBy: '2027-11-20',
  verifiedOn: '2026-11-27',
  sources: [{ title: 'T', publisher: 'FHFA', url: 'https://www.fhfa.gov/x', quote: 'q' }],
  ...over,
});

describe('ruleStatus', () => {
  it('unverified when verifiedOn is null, before any date check', () => {
    expect(ruleStatus(rule({ verifiedOn: null }), '2027-06-01')).toBe('unverified');
  });

  it('notYetEffective the day before effectiveFrom, usable on the day', () => {
    expect(ruleStatus(rule(), '2026-12-31')).toBe('notYetEffective');
    expect(ruleStatus(rule(), '2027-01-01')).toBe('usable');
  });

  it('usable on effectiveTo, expired the next day', () => {
    const r = rule({ reviewBy: '2028-06-30' });
    expect(ruleStatus(r, '2027-12-31')).toBe('usable');
    expect(ruleStatus(r, '2028-01-01')).toBe('expired');
  });

  it('usable on reviewBy, stale the next day', () => {
    expect(ruleStatus(rule(), '2027-11-20')).toBe('usable');
    expect(ruleStatus(rule(), '2027-11-21')).toBe('stale');
  });

  it('no end date never expires, but goes stale after reviewBy', () => {
    const r = rule({ effectiveTo: null, effectiveFrom: '2023-04-07', reviewBy: '2027-06-30' });
    expect(ruleStatus(r, '2027-06-30')).toBe('usable');
    expect(ruleStatus(r, '2027-07-01')).toBe('stale');
  });
});

describe('pickUsable', () => {
  const y2026 = rule({ value: 2026, effectiveFrom: '2026-01-01', effectiveTo: '2026-12-31', reviewBy: '2026-12-31' });
  const y2027 = rule({ value: 2027 });

  it('picks the one usable rule of a yearly set', () => {
    expect(pickUsable([y2026, y2027], '2026-12-01')?.value).toBe(2026);
    expect(pickUsable([y2026, y2027], '2027-02-01')?.value).toBe(2027);
  });

  it('returns null when none is usable', () => {
    expect(pickUsable([y2026, y2027], '2028-02-01')).toBeNull();
    expect(pickUsable([rule({ verifiedOn: null })], '2027-02-01')).toBeNull();
  });
});

describe('sourceLine', () => {
  it('names the publisher, effective date and check month', () => {
    const r = rule({ effectiveFrom: '2023-04-07', sources: [{ title: 'T', publisher: 'VA.gov', url: 'https://www.va.gov/x', quote: 'q' }] });
    expect(sourceLine(r, 'rates')).toBe('Source: VA.gov, rates effective April 7, 2023. Checked Nov 2026.');
  });
});

describe('todayIso', () => {
  it('formats the local date', async () => {
    const { todayIso } = await import('./rule');
    expect(todayIso(new Date(2026, 10, 7))).toBe('2026-11-07');
  });
});

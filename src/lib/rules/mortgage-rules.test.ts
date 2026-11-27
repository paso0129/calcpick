import { describe, it, expect } from 'vitest';
import { ALL_MORTGAGE_RULES, CONFORMING_LIMITS, FHA_ANNUAL_MIP, FHA_UPFRONT_MIP, VA_FUNDING_FEE } from './mortgage-rules';
import { conformingLimitNotice, fhaAnnualMipRow, vaFundingFeePercent } from './mortgage-rule-lookups';
import { ruleStatus } from './rule';

describe('mortgage rule data', () => {
  it.each(ALL_MORTGAGE_RULES.map((r, i) => [i, r] as const))('rule %i has valid sources and dates', (_, rule) => {
    expect(rule.sources.length).toBeGreaterThan(0);
    rule.sources.forEach((s) => {
      expect(s.url.startsWith('https://')).toBe(true);
      expect(s.quote.trim()).not.toBe('');
    });
    if (rule.verifiedOn !== null) expect(rule.verifiedOn < rule.reviewBy).toBe(true);
    if (rule.effectiveTo !== null) expect(rule.effectiveTo > rule.effectiveFrom).toBe(true);
  });

  it('FHA values stay unverified until a person checks HUD', () => {
    expect(ruleStatus(FHA_UPFRONT_MIP, '2026-11-27')).toBe('unverified');
    expect(ruleStatus(FHA_ANNUAL_MIP, '2026-11-27')).toBe('unverified');
  });

  it('VA table is usable on 2026-11-27', () => {
    expect(ruleStatus(VA_FUNDING_FEE, '2026-11-27')).toBe('usable');
  });
});

describe('vaFundingFeePercent', () => {
  const bands = VA_FUNDING_FEE.value;
  const price = 35_000_000;
  it('picks the band by down payment percent (integer comparison)', () => {
    expect(vaFundingFeePercent(bands, 0, price, true)).toBe(2.15);
    expect(vaFundingFeePercent(bands, 1_746_500, price, true)).toBe(2.15); // 4.99%
    expect(vaFundingFeePercent(bands, 1_750_000, price, true)).toBe(1.5); // 5%
    expect(vaFundingFeePercent(bands, 3_500_000, price, true)).toBe(1.25); // 10%
    expect(vaFundingFeePercent(bands, 0, price, false)).toBe(3.3);
  });
});

describe('conformingLimitNotice', () => {
  it('only for conventional loans above the usable year limit, using the base loan', () => {
    expect(conformingLimitNotice(900_000, 'conventional', '2026-11-27', CONFORMING_LIMITS)).toEqual({ year: 2026, limit: 832_750 });
    expect(conformingLimitNotice(832_750, 'conventional', '2026-11-27', CONFORMING_LIMITS)).toBeNull();
    expect(conformingLimitNotice(900_000, 'fha', '2026-11-27', CONFORMING_LIMITS)).toBeNull();
    expect(conformingLimitNotice(850_000, 'conventional', '2027-03-01', CONFORMING_LIMITS)).toBeNull();
    expect(conformingLimitNotice(860_000, 'conventional', '2027-03-01', CONFORMING_LIMITS)).toEqual({ year: 2027, limit: 855_400 });
  });

  it('no notice without today or once every year is past review', () => {
    expect(conformingLimitNotice(900_000, 'conventional', null, CONFORMING_LIMITS)).toBeNull();
    expect(conformingLimitNotice(900_000, 'conventional', '2028-01-15', CONFORMING_LIMITS)).toBeNull();
  });
});

describe('fhaAnnualMipRow', () => {
  const rows = [
    { termOver15Years: true, maxBaseLoan: 726_200, maxLtvPercent: 90, bps: 50, durationMonths: 132 },
    { termOver15Years: true, maxBaseLoan: 726_200, maxLtvPercent: 95, bps: 50, durationMonths: null },
    { termOver15Years: true, maxBaseLoan: 726_200, maxLtvPercent: null, bps: 55, durationMonths: null },
    { termOver15Years: true, maxBaseLoan: null, maxLtvPercent: null, bps: 75, durationMonths: null },
    { termOver15Years: false, maxBaseLoan: null, maxLtvPercent: null, bps: null, durationMonths: null },
  ];
  const c = (dollars: number) => dollars * 100;
  it('matches term, base loan and LTV band', () => {
    expect(fhaAnnualMipRow(rows, 30, c(337_750), c(350_000))?.bps).toBe(55);
    expect(fhaAnnualMipRow(rows, 30, c(315_000), c(350_000))?.durationMonths).toBe(132); // exactly 90%
    expect(fhaAnnualMipRow(rows, 30, c(315_000) + 1, c(350_000))?.bps).toBe(50); // 90.00003%
    expect(fhaAnnualMipRow(rows, 30, c(800_000), c(830_000))?.bps).toBe(75);
  });
  it('a 15-year loan never gets a 30-year row', () => {
    expect(fhaAnnualMipRow(rows, 15, c(300_000), c(310_000))?.bps).toBeNull();
  });
  it('15-year rows use the 78 / 90 LTV bands', () => {
    const shortRows = FHA_ANNUAL_MIP.value.filter((r) => !r.termOver15Years);
    expect(shortRows.map((r) => r.maxLtvPercent)).toEqual([78, 90, null, 78, 90, null]);
  });
});

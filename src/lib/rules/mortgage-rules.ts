import { Rule } from './rule';

/**
 * Mortgage rule values. verifiedOn is set only when the official page was opened and the
 * value compared with the quoted sentence (design 4.3). HUD pages returned 403, so FHA is unverified.
 */

const VA_FEE_URL = 'https://www.va.gov/housing-assistance/home-loans/funding-fee-and-closing-costs/';
const CFPB_PMI_URL =
  'https://www.consumerfinance.gov/ask-cfpb/when-can-i-remove-private-mortgage-insurance-pmi-from-my-loan-en-202/';
const HUD_ML_2023_05_URL = 'https://www.hud.gov/sites/dfiles/OCHCO/documents/2023-05hsgml.pdf';

export interface VaFeeBand {
  /** Band applies when down payment % >= this value. */
  minDownPercent: number;
  firstUsePercent: number;
  afterFirstUsePercent: number;
}

export const VA_FUNDING_FEE: Rule<readonly VaFeeBand[]> = {
  value: [
    { minDownPercent: 0, firstUsePercent: 2.15, afterFirstUsePercent: 3.3 },
    { minDownPercent: 5, firstUsePercent: 1.5, afterFirstUsePercent: 1.5 },
    { minDownPercent: 10, firstUsePercent: 1.25, afterFirstUsePercent: 1.25 },
  ],
  effectiveFrom: '2023-04-07',
  effectiveTo: null,
  reviewBy: '2027-06-30',
  verifiedOn: '2026-11-27',
  sources: [
    {
      title: 'VA funding fee and closing costs — purchase and construction loans',
      publisher: 'VA.gov',
      url: VA_FEE_URL,
      quote: 'Effective April 7, 2023. First use: Less than 5% 2.15%, 5% or more 1.5%, 10% or more 1.25%. After first use: Less than 5% 3.3%',
    },
    {
      title: 'VA funding fee exemptions',
      publisher: 'VA.gov',
      url: VA_FEE_URL,
      quote: "You're receiving VA compensation for a service-connected disability",
    },
  ],
};

export const PMI_CANCELLATION: Rule<{ requestPercent: number; autoEndPercent: number }> = {
  value: { requestPercent: 80, autoEndPercent: 78 },
  effectiveFrom: '1999-07-29',
  effectiveTo: null,
  reviewBy: '2027-11-30',
  verifiedOn: '2026-11-27',
  sources: [
    {
      title: 'When can I remove private mortgage insurance (PMI) from my loan?',
      publisher: 'CFPB',
      url: CFPB_PMI_URL,
      quote: 'your servicer must automatically terminate PMI on the date when your principal balance is scheduled to reach 78 percent',
    },
    {
      title: 'When can I remove private mortgage insurance (PMI) from my loan?',
      publisher: 'CFPB',
      url: CFPB_PMI_URL,
      quote: "Your lender or servicer must end the PMI the month after you reach the midpoint of your loan's amortization schedule.",
    },
  ],
};

export const CONFORMING_LIMITS: readonly Rule<{ year: number; baselineOneUnit: number }>[] = [
  {
    value: { year: 2026, baselineOneUnit: 832_750 },
    effectiveFrom: '2026-01-01',
    effectiveTo: '2026-12-31',
    reviewBy: '2026-12-31',
    verifiedOn: '2026-11-27',
    sources: [{
      title: 'FHFA Announces Conforming Loan Limit Values for 2026',
      publisher: 'FHFA',
      url: 'https://www.fhfa.gov/news/news-release/fhfa-announces-conforming-loan-limit-values-for-2026',
      quote: 'In most of the United States, the 2026 CLL value for one-unit properties will be $832,750',
    }],
  },
  {
    value: { year: 2027, baselineOneUnit: 855_400 },
    effectiveFrom: '2027-01-01',
    effectiveTo: '2027-12-31',
    reviewBy: '2027-11-20',
    verifiedOn: '2026-11-27',
    sources: [{
      title: 'FHFA Announces Conforming Loan Limit for 2027',
      publisher: 'FHFA',
      url: 'https://www.fhfa.gov/news/news-release/fhfa-announces-conforming-loan-limit-for-2027',
      quote: 'In most of the United States, the 2027 CLL for one-unit properties will be $855,400',
    }],
  },
];

/** Not verified: HUD documents could not be opened (403). Needs a person to check Handbook 4000.1 Appendix 1.0. */
export const FHA_UPFRONT_MIP: Rule<number | null> = {
  value: null,
  effectiveFrom: '2023-03-20',
  effectiveTo: null,
  reviewBy: '2027-06-30',
  verifiedOn: null,
  sources: [{
    title: 'Mortgagee Letter 2023-05 (superseded by Handbook 4000.1)',
    publisher: 'HUD',
    url: HUD_ML_2023_05_URL,
    quote: 'Not checked: page returned 403 to automated access.',
  }],
};

export interface FhaAnnualMipRow {
  termOver15Years: boolean;
  /** Row applies when base loan <= this amount; null = above the split. */
  maxBaseLoan: number | null;
  /** Row applies when LTV % <= this value; null = any LTV above the previous row. */
  maxLtvPercent: number | null;
  /** Annual MIP in basis points. null = not checked; the field stays blank for the user. */
  bps: number | null;
  /** Months MIP is charged. null = for the whole mortgage term. */
  durationMonths: number | null;
}

/** Row structure per design 5.1. Values not verified, so every bps is left null. */
export const FHA_ANNUAL_MIP: Rule<readonly FhaAnnualMipRow[]> = {
  value: [true, false].flatMap((termOver15Years) =>
    [726_200, null].flatMap((maxBaseLoan) =>
      [90, 95, null].map((maxLtvPercent) => ({
        termOver15Years, maxBaseLoan, maxLtvPercent, bps: null, durationMonths: null,
      })))),
  effectiveFrom: '2023-03-20',
  effectiveTo: null,
  reviewBy: '2027-06-30',
  verifiedOn: null,
  sources: FHA_UPFRONT_MIP.sources,
};

/** Every rule, for data checks. */
export const ALL_MORTGAGE_RULES: readonly Rule<unknown>[] = [
  VA_FUNDING_FEE, PMI_CANCELLATION, ...CONFORMING_LIMITS, FHA_UPFRONT_MIP, FHA_ANNUAL_MIP,
];

import { CompoundInterestResult } from '@/types/calculator';

export type RateType = 'nominal' | 'apy';
export type ContributionTiming = 'start' | 'end';

interface CompoundInterestInput {
  initialInvestment: number;
  monthlyContribution: number;
  annualRate: number; // %, nominal or APY per rateType
  years: number;
  compoundFrequency: number; // times per year (1, 2, 4, 12, 365)
  rateType?: RateType;
  contributionTiming?: ContributionTiming;
  inflationRate?: number | null; // %/yr
}

const MONTHS_PER_YEAR = 12;
const DAILY = 365;
// Nominal daily compounding keeps its existing approximation of an average month.
const DAYS_PER_MONTH = 30.44;

/** Growth factor applied at the end of month `month` (1-12), or 1 when no interest is credited. */
type MonthFactor = (month: number) => number;

function monthFactor(rate: number, n: number, rateType: RateType): MonthFactor {
  if (n === DAILY) {
    const factor = rateType === 'apy'
      ? Math.pow(1 + rate, 1 / MONTHS_PER_YEAR)
      : Math.pow(1 + rate / DAILY, DAYS_PER_MONTH);
    return () => factor;
  }
  // n = 1, 2, 4, 12: credit interest every 12/n months.
  const periodFactor = rateType === 'apy' ? Math.pow(1 + rate, 1 / n) : 1 + rate / n;
  const monthsPerPeriod = MONTHS_PER_YEAR / n;
  return (month) => (month % monthsPerPeriod === 0 ? periodFactor : 1);
}

function nominalAndApy(rate: number, n: number, rateType: RateType): { nominal: number; apy: number } {
  if (rateType === 'apy') return { nominal: n * (Math.pow(1 + rate, 1 / n) - 1), apy: rate };
  return { nominal: rate, apy: Math.pow(1 + rate / n, n) - 1 };
}

export function calculateCompoundInterest(input: CompoundInterestInput): CompoundInterestResult {
  const { initialInvestment, monthlyContribution, years, compoundFrequency: n } = input;
  const rate = input.annualRate / 100;
  const rateType = input.rateType ?? 'nominal';
  const isStart = (input.contributionTiming ?? 'start') === 'start';
  const factorFor = monthFactor(rate, n, rateType);

  const yearlyBreakdown: CompoundInterestResult['yearlyBreakdown'] = [];
  let balance = initialInvestment;
  let totalContributions = initialInvestment;

  for (let year = 1; year <= years; year++) {
    for (let month = 1; month <= MONTHS_PER_YEAR; month++) {
      if (isStart) balance += monthlyContribution;
      balance *= factorFor(month);
      if (!isStart) balance += monthlyContribution;
      totalContributions += monthlyContribution;
    }
    yearlyBreakdown.push({ year, balance, contributions: totalContributions, interest: balance - totalContributions });
  }

  const rates = nominalAndApy(rate, n, rateType);
  const inflation = input.inflationRate ?? null;
  return {
    finalBalance: balance,
    totalContributions,
    totalInterest: balance - totalContributions,
    apy: rates.apy * 100,
    nominalRate: rates.nominal * 100,
    realBalance: inflation === null ? null : balance / Math.pow(1 + inflation / 100, years),
    yearlyBreakdown,
  };
}

export interface AmortizationRow {
  month: number;
  payment: number;
  principal: number;
  interest: number;
  balance: number;
}

export interface LoanResult {
  monthlyPayment: number;
  /** Total repaid: sum of the actual payments in the schedule. */
  totalPayment: number;
  totalInterest: number;
  /** Interest plus loan fees. Never includes principal. */
  costOfBorrowing: number;
  payoffMonths: number;
  schedule: AmortizationRow[];
}

export interface CompoundInterestResult {
  finalBalance: number;
  totalContributions: number;
  totalInterest: number;
  /** Annual percentage yield, %. */
  apy: number;
  /** Nominal annual rate, %. */
  nominalRate: number;
  /** Final balance in today's dollars; null when no inflation rate is entered. */
  realBalance: number | null;
  yearlyBreakdown: {
    year: number;
    balance: number;
    contributions: number;
    interest: number;
  }[];
}

export interface DebtItem {
  id: string;
  name: string;
  balance: number;
  rate: number;
  minPayment: number;
}

export interface UnpaidDebt {
  id: string;
  name: string;
  /** minimumBelowInterest: minimum payment <= first month's interest. notWithin30Years: just too slow. */
  reason: 'minimumBelowInterest' | 'notWithin30Years';
}

export interface DebtPayoffResult {
  strategy: 'snowball' | 'avalanche';
  totalInterest: number;
  totalPayment: number;
  payoffMonths: number;
  payoffDate: string;
  /** Debts still unpaid at the 360-month cap, with the reason. */
  unpaidDebts: UnpaidDebt[];
  schedule: {
    month: number;
    debts: { name: string; payment: number; balance: number }[];
    totalPayment: number;
  }[];
}

export interface StudentLoanResult {
  plan: string;
  monthlyPayment: number;
  totalPayment: number;
  totalInterest: number;
  payoffMonths: number;
  /** Interest saved by extra payments versus the same plan without them. */
  interestSaved: number;
  schedule: AmortizationRow[];
}

export interface CalculatorMeta {
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  icon: string;
  category: string;
}

/** One cell in ResultCard. */
export interface ResultItem {
  label: string;
  value: string;
  highlight?: boolean;
  subtext?: string;
}

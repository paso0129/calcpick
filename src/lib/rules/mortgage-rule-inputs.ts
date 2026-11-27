import { MortgageOptions } from '@/lib/calculators/mortgage-options';
import { toCents } from '@/lib/money';
import { isUsable, sourceLine } from './rule';
import { FHA_ANNUAL_MIP, FHA_UPFRONT_MIP, VA_FUNDING_FEE } from './mortgage-rules';
import { fhaAnnualMipRow, vaFundingFeePercent } from './mortgage-rule-lookups';

interface LoanBasics {
  homePrice: number;
  downPayment: number;
  loanTerm: number; // years
}

export interface MortgageRuleInputs {
  fhaUpfrontRate: number | null;
  fhaAnnualRate: number | null;
  /** null = charge for the whole term. */
  fhaMipMonths: number | null;
  fhaTableUsable: boolean;
  vaFundingFeeRate: number | null;
  vaTableUsable: boolean;
  vaSourceLine: string | null;
}

const BPS_PER_PERCENT = 100;

function fhaRow(loan: LoanBasics, today: string | null) {
  if (!isUsable(FHA_ANNUAL_MIP, today)) return null;
  const baseLoan = Math.max(0, loan.homePrice - loan.downPayment);
  const ltv = loan.homePrice > 0 ? (baseLoan / loan.homePrice) * 100 : 0;
  return fhaAnnualMipRow(FHA_ANNUAL_MIP.value, loan.loanTerm, baseLoan, ltv);
}

/**
 * Rule values are used only when ruleStatus is 'usable' (design 4.3). Otherwise the user's entry
 * is used, and a blank stays null so the page can say the cost is not included.
 */
export function resolveMortgageRuleInputs(options: MortgageOptions, loan: LoanBasics, today: string | null): MortgageRuleInputs {
  const upfrontRule = isUsable(FHA_UPFRONT_MIP, today) ? FHA_UPFRONT_MIP.value : null;
  const row = fhaRow(loan, today);
  const vaUsable = isUsable(VA_FUNDING_FEE, today);
  const vaTableRate = vaUsable
    ? vaFundingFeePercent(VA_FUNDING_FEE.value, toCents(loan.downPayment), toCents(loan.homePrice), options.vaFirstUse)
    : null;

  return {
    fhaUpfrontRate: options.fhaUpfrontRate ?? upfrontRule,
    fhaAnnualRate: options.fhaAnnualRate ?? (row?.bps != null ? row.bps / BPS_PER_PERCENT : null),
    fhaMipMonths: row?.bps != null ? row.durationMonths : null,
    fhaTableUsable: row?.bps != null,
    vaFundingFeeRate: options.vaExempt ? 0 : vaTableRate ?? options.vaFeeRate,
    vaTableUsable: vaUsable,
    vaSourceLine: vaUsable ? sourceLine(VA_FUNDING_FEE, 'rates') : null,
  };
}

import Notice from '@/components/calculator/Notice';
import { DebtRatios, LoanType, MortgageResult } from '@/lib/calculators/mortgage';
import { formatCurrency, formatWholeDollars } from '@/lib/format';
import { monthWithYear } from '@/lib/loan-text';
import { ConformingNotice } from '@/lib/rules/mortgage-rule-lookups';

const PMI_ASSUMPTION =
  'Assumes you stay current on payments. "Original value" is the lower of the purchase price and the appraised value; this estimate uses the purchase price.';

interface NoticeProps {
  result: MortgageResult;
  loanType: LoanType;
}

export interface MissingCosts {
  pmi: boolean;
  fhaMip: boolean;
  vaFee: boolean;
}

/** Notices shown above the result card: costs left out of the total because a rate is blank. */
export function MortgageMissingNotices({ missing }: { missing: MissingCosts }) {
  return (
    <>
      {missing.pmi && <Notice kind="status">PMI not included — enter your rate under More options.</Notice>}
      {missing.fhaMip && <Notice kind="status">FHA MIP not included — enter your rates under More options.</Notice>}
      {missing.vaFee && (
        <Notice kind="status">VA funding fee not included — enter the rate from your Loan Estimate.</Notice>
      )}
    </>
  );
}

interface InfoNoticeProps extends NoticeProps {
  conforming: ConformingNotice | null;
  ratios: DebtRatios | null;
  fhaTableUsable: boolean;
}

/** Notices shown below the result card: extra-payment savings, PMI end, FHA, limits, ratios. */
export function MortgageInfoNotices({ result, loanType, conforming, ratios, fhaTableUsable }: InfoNoticeProps) {
  return (
    <>
      {result.monthsSavedByExtra > 0 && (
        <Notice kind="status">
          Extra payments save {formatCurrency(result.interestSavedByExtra)} in interest
          and {result.monthsSavedByExtra} months.
        </Notice>
      )}
      {loanType === 'conventional' && result.ltvOver80 && result.pmiAutoEndMonth !== null && (
        <Notice kind="status">
          PMI ends automatically after {monthWithYear(result.pmiAutoEndMonth)}.
          {result.pmiRequestMonth !== null && ` You can ask to cancel from month ${result.pmiRequestMonth}.`}{' '}
          <span className="text-text-tertiary">{PMI_ASSUMPTION}</span>
        </Notice>
      )}
      {loanType === 'fha' && !result.fhaMipNotIncluded && (
        <Notice kind="status">
          FHA annual MIP is an estimate based on the average balance each year.
          {!fhaTableUsable && ' It is charged for the full term here; MIP may end earlier for some loans.'}
        </Notice>
      )}
      {conforming && (
        <Notice kind="status">
          Above the {conforming.year} baseline conforming limit ({formatWholeDollars(conforming.limit)}). Limits are higher in some counties.
        </Notice>
      )}
      {ratios && (
        <Notice kind="status">
          <span title="Housing ratio: principal, interest, taxes, insurance, PMI/MIP and HOA ÷ gross monthly income. Total debt ratio adds other monthly debts.">
            Housing ratio {ratios.housingPercent.toFixed(1)}% · Total debt ratio {ratios.totalPercent.toFixed(1)}%
          </span>
          <span className="block text-text-tertiary mt-1">
            Housing costs (principal, interest, taxes, insurance, PMI/MIP, HOA) and all debts divided by
            gross monthly income. Many lenders look for about 28% / 36%. Limits vary by lender and loan type.
          </span>
        </Notice>
      )}
    </>
  );
}

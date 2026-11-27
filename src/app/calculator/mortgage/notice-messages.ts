import { DebtRatios, LoanType, MortgageResult } from '@/lib/calculators/mortgage';
import { formatCurrency, formatWholeDollars } from '@/lib/format';
import { monthWithYear } from '@/lib/loan-text';
import { ConformingNotice } from '@/lib/rules/mortgage-rule-lookups';
import { NoticeItem } from '@/components/calculator/NoticeRegion';
import { CONFORMING_LIMITS, PMI_CANCELLATION } from '@/lib/rules/mortgage-rules';
import { isUsable, Rule } from '@/lib/rules/rule';

const PMI_ASSUMPTION =
  'Assumes you stay current on payments. "Original value" is the lower of the purchase price and the appraised value; this estimate uses the purchase price.';
const RATIO_EXPLANATION =
  'Housing costs (principal, interest, taxes, insurance, PMI/MIP, HOA) and all debts divided by gross monthly income. Many lenders look for about 28% / 36%. Limits vary by lender and loan type.';

export interface MissingCosts {
  pmi: boolean;
  fhaMip: boolean;
  vaFee: boolean;
}

/** Shown above the result card: costs left out of the total because a rate is blank. */
export function missingCostMessages(missing: MissingCosts): NoticeItem[] {
  return [
    missing.pmi ? { id: 'pmi-missing', text: 'PMI not included — enter your rate under More options.' } : null,
    missing.fhaMip ? { id: 'fha-missing', text: 'FHA MIP not included — enter your rates under More options.' } : null,
    missing.vaFee ? { id: 'va-missing', text: 'VA funding fee not included — enter the rate from your Loan Estimate.' } : null,
  ].filter((m): m is NoticeItem => m !== null);
}

export interface InfoContext {
  result: MortgageResult;
  loanType: LoanType;
  conforming: ConformingNotice | null;
  ratios: DebtRatios | null;
  fhaTableUsable: boolean;
  /** For source links: shown only while the rule is usable. */
  today: string | null;
}

function pmiEndMessage({ result, loanType }: InfoContext): string | null {
  if (loanType !== 'conventional' || !result.ltvOver80 || result.pmiAutoEndMonth === null) return null;
  const request = result.pmiRequestMonth !== null ? ` You can ask to cancel from month ${result.pmiRequestMonth}.` : '';
  return `PMI ends automatically after ${monthWithYear(result.pmiAutoEndMonth)}.${request} ${PMI_ASSUMPTION}`;
}

function fhaMessage({ result, loanType, fhaTableUsable }: InfoContext): string | null {
  if (loanType !== 'fha' || result.fhaMipNotIncluded) return null;
  const term = fhaTableUsable ? '' : ' It is charged for the full term here; MIP may end earlier for some loans.';
  return `FHA annual MIP is an estimate based on the average balance each year.${term}`;
}

/** Shown below the result card: extra-payment savings, PMI end, FHA, limits, ratios. */
function sourceOf(rule: Rule<unknown> | undefined, today: string | null): NoticeItem['source'] {
  const source = rule && isUsable(rule, today) ? rule.sources[0] : undefined;
  return source ? { label: `Source: ${source.publisher}`, url: source.url } : undefined;
}

const SOURCES: Record<string, (ctx: InfoContext) => NoticeItem['source']> = {
  'pmi-end': (ctx) => sourceOf(PMI_CANCELLATION, ctx.today),
  'conforming-limit': (ctx) => sourceOf(CONFORMING_LIMITS.find((r) => r.value.year === ctx.conforming?.year), ctx.today),
};

export function infoMessages(ctx: InfoContext): NoticeItem[] {
  const { result, conforming, ratios } = ctx;
  const items: [string, string | null][] = [
    ['extra-savings', result.monthsSavedByExtra > 0
      ? `Extra payments save ${formatCurrency(result.interestSavedByExtra)} in interest and ${result.monthsSavedByExtra} months.`
      : null],
    ['pmi-end', pmiEndMessage(ctx)],
    ['fha-estimate', fhaMessage(ctx)],
    ['conforming-limit', conforming
      ? `Above the ${conforming.year} baseline conforming limit (${formatWholeDollars(conforming.limit)}). Limits are higher in some counties.`
      : null],
    ['debt-ratios', ratios
      ? `Housing ratio ${ratios.housingPercent.toFixed(1)}% · Total debt ratio ${ratios.totalPercent.toFixed(1)}%. ${RATIO_EXPLANATION}`
      : null],
  ];
  return items.flatMap(([id, text]) => {
    if (text === null) return [];
    const source = SOURCES[id]?.(ctx);
    return [source ? { id, text, source } : { id, text }];
  });
}

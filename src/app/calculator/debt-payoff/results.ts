import { DebtPayoffResult, ResultItem } from '@/types/calculator';
import { formatCurrency } from '@/lib/format';

const NOT_PAID_OFF = 'Not paid off';
const FIRST_30_YEARS = 'first 30 years';

export interface ComparisonRow {
  label: string;
  values: string[];
  /** 0 = snowball, 1 = avalanche. Undefined on a tie or when the comparison isn't meaningful. */
  highlight?: number;
}

function isUnpaid(result: DebtPayoffResult): boolean {
  return result.unpaidDebts.length > 0;
}

/** Index of the lower value, or undefined on a tie. Compared in cents to ignore float noise. */
function lowerIndex(a: number, b: number): number | undefined {
  const ac = Math.round(a * 100);
  const bc = Math.round(b * 100);
  if (ac === bc) return undefined;
  return ac < bc ? 0 : 1;
}

/** Below the table when a plan doesn't pay off: its totals only cover the 360-month cap. */
export function comparisonFootnote(snowball: DebtPayoffResult, avalanche: DebtPayoffResult): string | null {
  return isUnpaid(snowball) || isUnpaid(avalanche)
    ? `${NOT_PAID_OFF}: Total Interest and Total Payment cover the ${FIRST_30_YEARS} (360 months) only.`
    : null;
}

/** Snowball vs avalanche rows. When either plan doesn't pay off, nothing gets a check. */
export function buildComparisonItems(snowball: DebtPayoffResult, avalanche: DebtPayoffResult): ComparisonRow[] {
  const comparable = !isUnpaid(snowball) && !isUnpaid(avalanche);
  const pick = (a: number, b: number) => (comparable ? lowerIndex(a, b) : undefined);
  const months = (r: DebtPayoffResult) => (isUnpaid(r) ? NOT_PAID_OFF : `${r.payoffMonths} months`);
  const date = (r: DebtPayoffResult) => (isUnpaid(r) ? NOT_PAID_OFF : r.payoffDate);
  const monthsHighlight = pick(snowball.payoffMonths, avalanche.payoffMonths);

  return [
    {
      label: 'Total Interest',
      values: [formatCurrency(snowball.totalInterest), formatCurrency(avalanche.totalInterest)],
      highlight: pick(snowball.totalInterest, avalanche.totalInterest),
    },
    {
      label: 'Total Payment',
      values: [formatCurrency(snowball.totalPayment), formatCurrency(avalanche.totalPayment)],
      highlight: pick(snowball.totalPayment, avalanche.totalPayment),
    },
    { label: 'Months to Payoff', values: [months(snowball), months(avalanche)], highlight: monthsHighlight },
    { label: 'Payoff Date', values: [date(snowball), date(avalanche)], highlight: monthsHighlight },
  ];
}

interface ResultContext {
  totalMinPayments: number;
  extraPayment: number;
  otherLabel: string;
}

export function buildDebtResultItems(selected: DebtPayoffResult, other: DebtPayoffResult, ctx: ResultContext): ResultItem[] {
  const unpaid = isUnpaid(selected);
  const comparable = !unpaid && !isUnpaid(other);
  const savings = Math.abs(other.totalInterest - selected.totalInterest);
  const hasSavings = Math.round(savings * 100) > 0;

  return [
    {
      label: 'Monthly Payment',
      value: formatCurrency(ctx.totalMinPayments + ctx.extraPayment),
      highlight: true,
      subtext: `Min ${formatCurrency(ctx.totalMinPayments)} + ${formatCurrency(ctx.extraPayment)} extra`,
    },
    {
      label: 'Debt-Free Date',
      value: unpaid ? NOT_PAID_OFF : selected.payoffDate,
      subtext: unpaid ? 'within 30 years' : `${selected.payoffMonths} months`,
    },
    {
      label: 'Total Interest',
      value: formatCurrency(selected.totalInterest),
      subtext: unpaid ? FIRST_30_YEARS : undefined,
    },
    comparable
      ? { label: `vs ${ctx.otherLabel}`, value: hasSavings ? formatCurrency(savings) : '$0.00', subtext: hasSavings ? 'saved' : 'Same cost' }
      : { label: `vs ${ctx.otherLabel}`, value: '—', subtext: 'not comparable' },
  ];
}

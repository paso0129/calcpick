import { ResultItem } from '@/types/calculator';
import { PersonalLoanResult } from '@/lib/calculators/personal-loan';
import { RepaymentMethod } from '@/lib/calculators/amortization';
import { formatCurrency, formatPercent } from '@/lib/format';
import { termSubtext } from '@/lib/loan-text';

interface PersonalLoanResultContext {
  loanTerm: number;
  interestRate: number;
  method: RepaymentMethod;
  /** Fee cells are shown by option choice, not by a transient 0 while typing. */
  showFee: boolean;
  feeDeducted: boolean;
}

export function buildPersonalLoanResultItems(result: PersonalLoanResult, ctx: PersonalLoanResultContext): ResultItem[] {
  const isFixed = ctx.method === 'fixedPrincipal';
  const items: (ResultItem | null)[] = [
    {
      label: isFixed ? 'First Payment' : 'Monthly Payment',
      value: formatCurrency(isFixed ? result.firstPayment : result.monthlyPayment),
      highlight: true,
      subtext: isFixed ? `falls to ${formatCurrency(result.lastPayment)}` : `${ctx.loanTerm}mo at ${ctx.interestRate}%`,
    },
    ctx.showFee ? { label: 'APR', value: formatPercent(result.apr), subtext: 'estimated, includes fee' } : null,
    ctx.showFee && ctx.feeDeducted ? { label: 'Cash You Receive', value: formatCurrency(result.cashReceived) } : null,
    ctx.showFee ? { label: 'Origination Fee', value: formatCurrency(result.fee) } : null,
    {
      label: 'Total Interest',
      value: formatCurrency(result.totalInterest),
      subtext: termSubtext(ctx.loanTerm, result.payoffMonths, 'months'),
    },
    ctx.showFee ? { label: 'Cost of Borrowing', value: formatCurrency(result.costOfBorrowing), subtext: 'interest + fee' } : null,
    { label: 'Total Repaid', value: formatCurrency(result.totalPayment) },
  ];
  return items.filter((item): item is ResultItem => item !== null);
}

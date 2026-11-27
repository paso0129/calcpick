import { AutoLoanResult } from '@/lib/calculators/auto-loan';
import { formatCurrency } from '@/lib/format';
import { ResultItem } from '@/types/calculator';

export function buildAutoLoanResultItems(
  result: AutoLoanResult,
  loanTerm: number,
  interestRate: number,
  showSalesTax: boolean,
): ResultItem[] {
  const financed = Math.max(0, result.amountFinanced);
  const interestShare = financed > 0 ? `${((result.totalInterest / financed) * 100).toFixed(1)}% of loan` : undefined;
  const items: (ResultItem | null)[] = [
    {
      label: 'Monthly Payment',
      value: formatCurrency(result.monthlyPayment),
      highlight: true,
      subtext: `${loanTerm}mo / ${interestRate}% APR`,
    },
    { label: 'Out-the-Door Price', value: formatCurrency(result.outTheDoor) },
    { label: 'Amount Financed', value: formatCurrency(financed) },
    showSalesTax ? { label: 'Sales Tax', value: formatCurrency(result.salesTax) } : null,
    { label: 'Total Interest', value: formatCurrency(result.totalInterest), subtext: interestShare },
    { label: 'Total Repaid', value: formatCurrency(result.totalPayment), subtext: 'sum of loan payments' },
    { label: 'Total Cost', value: formatCurrency(result.totalCost), subtext: 'out-the-door price + interest' },
  ];
  return items.filter((item): item is ResultItem => item !== null);
}

import { MortgageResult } from '@/lib/calculators/mortgage';
import { formatCurrency } from '@/lib/format';
import { monthWithYear, termSubtext } from '@/lib/loan-text';

export interface ResultItem {
  label: string;
  value: string;
  highlight?: boolean;
  subtext?: string;
}

export interface MortgageResultVisibility {
  /** Show the PMI / MIP cell (decided by option choice, not by a transient 0). */
  mortgageInsurance: boolean;
  hoa: boolean;
}

export function buildMortgageResultItems(
  result: MortgageResult,
  termMonths: number,
  show: MortgageResultVisibility,
): ResultItem[] {
  const items: (ResultItem | null)[] = [
    {
      label: 'Monthly Payment',
      value: formatCurrency(result.monthlyPayment),
      highlight: true,
      subtext: show.hoa ? 'PITI + HOA' : 'PITI',
    },
    { label: 'Principal & Interest', value: formatCurrency(result.monthlyPrincipalInterest) },
    { label: 'Property Tax', value: formatCurrency(result.monthlyTax) },
    { label: 'Home Insurance', value: formatCurrency(result.monthlyInsurance) },
    show.mortgageInsurance
      ? {
        label: 'PMI',
        value: formatCurrency(result.monthlyMortgageInsurance),
        subtext: result.pmiAutoEndMonth ? `ends after ${monthWithYear(result.pmiAutoEndMonth)}` : undefined,
      }
      : null,
    show.hoa ? { label: 'HOA', value: formatCurrency(result.monthlyHoa) } : null,
    {
      label: 'Total Interest',
      value: formatCurrency(result.totalInterest),
      subtext: termSubtext(termMonths, result.payoffMonths),
    },
    show.mortgageInsurance
      ? { label: 'Cost of Borrowing', value: formatCurrency(result.costOfBorrowing), subtext: 'interest + mortgage insurance' }
      : null,
    { label: 'Total Paid', value: formatCurrency(result.totalPayment) },
  ];
  return items.filter((item): item is ResultItem => item !== null);
}

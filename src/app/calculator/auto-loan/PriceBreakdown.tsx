import { AutoLoanResult } from '@/lib/calculators/auto-loan';
import { formatCurrency } from '@/lib/format';

interface PriceBreakdownProps {
  vehiclePrice: number;
  downPayment: number;
  tradeInValue: number;
  amountOwed: number;
  rebate: number;
  taxableFees: number;
  nonTaxableFees: number;
  salesTaxRate: number | null;
  result: AutoLoanResult;
}

interface Row {
  label: string;
  value: string;
  total?: boolean;
}

function signed(sign: '+' | '−', value: number): string {
  return `${sign} ${formatCurrency(value)}`;
}

function breakdownRows(p: PriceBreakdownProps): Row[] {
  const rows: (Row | false)[] = [
    { label: 'Vehicle price', value: formatCurrency(p.vehiclePrice) },
    p.salesTaxRate !== null && { label: `Sales tax (${p.salesTaxRate}%)`, value: signed('+', p.result.salesTax) },
    p.taxableFees > 0 && { label: 'Taxable fees', value: signed('+', p.taxableFees) },
    p.nonTaxableFees > 0 && { label: 'Non-taxable fees', value: signed('+', p.nonTaxableFees) },
    p.rebate > 0 && { label: 'Manufacturer rebate', value: signed('−', p.rebate) },
    { label: 'Out-the-door price', value: formatCurrency(p.result.outTheDoor), total: true },
    { label: 'Down payment', value: signed('−', p.downPayment) },
    p.tradeInValue > 0 && { label: 'Trade-in value', value: signed('−', p.tradeInValue) },
    p.amountOwed > 0 && { label: 'Owed on trade-in', value: signed('+', p.amountOwed) },
    { label: 'Amount financed', value: formatCurrency(Math.max(0, p.result.amountFinanced)), total: true },
  ];
  return rows.filter((row): row is Row => row !== false);
}

export default function PriceBreakdown(props: PriceBreakdownProps) {
  const totalForCar = props.result.outTheDoor + props.result.totalInterest;
  return (
    <div className="bg-dark-surface border border-dark-border rounded-xl p-6">
      <h3 className="text-lg font-semibold text-text-primary mb-3">Price Breakdown</h3>
      <dl className="text-sm divide-y divide-dark-border/50">
        {breakdownRows(props).map((row) => (
          <div key={row.label} className="flex justify-between gap-4 py-1.5">
            <dt className={row.total ? 'text-text-primary font-medium' : 'text-text-tertiary'}>{row.label}</dt>
            <dd className={`tabular-nums ${row.total ? 'text-text-primary font-semibold' : 'text-text-secondary'}`}>{row.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-xs text-text-tertiary">
        Total you pay for the car (out-the-door price + interest): {formatCurrency(totalForCar)}
      </p>
    </div>
  );
}

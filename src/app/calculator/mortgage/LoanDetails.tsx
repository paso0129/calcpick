import ResponsiveDetails from '@/components/calculator/ResponsiveDetails';
import { MortgageResult } from '@/lib/calculators/mortgage';
import { formatCurrency, formatPercent } from '@/lib/format';

interface LoanDetailsProps {
  homePrice: number;
  downPayment: number;
  loanTerm: number;
  result: MortgageResult;
  feeLabel: string;
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-text-tertiary">{label}</p>
      <p className="text-text-primary font-medium">{value}</p>
    </div>
  );
}

export default function LoanDetails({ homePrice, downPayment, loanTerm, result, feeLabel }: LoanDetailsProps) {
  const downPercent = homePrice > 0 ? (downPayment / homePrice) * 100 : 0;
  const ltv = homePrice > 0 ? (result.baseLoan / homePrice) * 100 : 0;
  return (
    <ResponsiveDetails title="Loan Details">
      <div className="grid grid-cols-2 gap-4 text-sm">
        <Field label="Home Price" value={formatCurrency(homePrice)} />
        <Field label="Down Payment" value={`${formatCurrency(downPayment)} (${downPercent.toFixed(1)}%)`} />
        {result.financedFee > 0 && <Field label="Base Loan" value={formatCurrency(result.baseLoan)} />}
        {result.financedFee > 0 && <Field label={feeLabel} value={formatCurrency(result.financedFee)} />}
        <Field label="Loan Amount" value={formatCurrency(result.loanAmount)} />
        <Field label="Loan Term" value={`${loanTerm} years`} />
        <Field label="Loan-to-Value" value={formatPercent(ltv, 1)} />
      </div>
    </ResponsiveDetails>
  );
}

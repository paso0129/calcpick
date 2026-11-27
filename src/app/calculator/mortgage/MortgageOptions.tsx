'use client';

import NumberInput from '@/components/calculator/NumberInput';
import OptionalNumberInput from '@/components/calculator/OptionalNumberInput';
import SegmentedControl from '@/components/calculator/SegmentedControl';
import { MORTGAGE_OPTION_RANGES, MortgageOptions as Options } from '@/lib/calculators/mortgage-options';

const EXTRA_PAYMENT_MAX_MULTIPLE = 10;
const BIWEEKLY_HELP =
  'Estimate. Assumes 26 half-payments a year, and works this way only if your servicer applies each half-payment on receipt.';
const PMI_HELP = 'PMI depends on your credit score and down payment. Enter the rate from your Loan Estimate.';

interface MortgageOptionsProps {
  options: Options;
  onChange: (options: Options) => void;
  monthlyPrincipalInterest: number;
  showPmi: boolean;
}

export default function MortgageOptions({ options, onChange, monthlyPrincipalInterest, showPmi }: MortgageOptionsProps) {
  const update = <K extends keyof Options>(key: K, value: Options[K]) => onChange({ ...options, [key]: value });
  const extraMax = Math.max(1000, Math.round(monthlyPrincipalInterest * EXTRA_PAYMENT_MAX_MULTIPLE));

  return (
    <>
      {showPmi && (
        <OptionalNumberInput
          label="PMI Rate"
          value={options.pmiRate}
          onChange={(v) => update('pmiRate', v)}
          max={MORTGAGE_OPTION_RANGES.pmiRate.max}
          suffix="%/yr"
          placeholder="e.g. from your Loan Estimate"
          helpText={PMI_HELP}
        />
      )}
      <NumberInput
        label="HOA Fees"
        value={options.hoa}
        onChange={(v) => update('hoa', v)}
        min={MORTGAGE_OPTION_RANGES.hoa.min}
        max={MORTGAGE_OPTION_RANGES.hoa.max}
        step={10}
        prefix="$"
        suffix="/mo"
      />
      <NumberInput
        label="Extra Monthly Payment"
        value={options.extraMonthly}
        onChange={(v) => update('extraMonthly', v)}
        min={0}
        max={extraMax}
        step={50}
        prefix="$"
        helpText="Added to principal every month."
      />
      <SegmentedControl
        label="Payment Schedule"
        options={[
          { value: 'monthly', label: 'Monthly' },
          { value: 'biweekly', label: 'Biweekly' },
        ] as const}
        value={options.biweekly ? 'biweekly' : 'monthly'}
        onChange={(v) => update('biweekly', v === 'biweekly')}
        helpText={options.biweekly ? BIWEEKLY_HELP : undefined}
      />
    </>
  );
}

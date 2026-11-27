'use client';

import NumberInput from '@/components/calculator/NumberInput';
import SegmentedControl from '@/components/calculator/SegmentedControl';
import { feeMax, PersonalLoanOptions as Options } from '@/lib/calculators/personal-loan-options';

interface PersonalLoanOptionsProps {
  options: Options;
  onChange: (options: Options) => void;
  loanAmount: number;
}

const FEE_UNITS = [
  { value: 'percent', label: '%' },
  { value: 'dollar', label: '$' },
] as const;

const FEE_MODES = [
  { value: 'deducted', label: 'Deducted from loan' },
  { value: 'added', label: 'Added to loan' },
] as const;

const METHODS = [
  { value: 'levelPayment', label: 'Level payment' },
  { value: 'fixedPrincipal', label: 'Fixed principal' },
] as const;

export default function PersonalLoanOptions({ options, onChange, loanAmount }: PersonalLoanOptionsProps) {
  const update = <K extends keyof Options>(key: K, value: Options[K]) => onChange({ ...options, [key]: value });
  const isPercent = options.feeUnit === 'percent';
  const maxFee = feeMax(options.feeUnit, loanAmount);

  return (
    <>
      <NumberInput
        label="Origination Fee"
        value={Math.min(options.feeValue, maxFee)}
        onChange={(v) => update('feeValue', Math.min(v, maxFee))}
        min={0}
        max={maxFee}
        step={isPercent ? 0.25 : 50}
        prefix={isPercent ? undefined : '$'}
        suffix={isPercent ? '%' : undefined}
      />
      <SegmentedControl
        label="Fee unit"
        options={FEE_UNITS}
        value={options.feeUnit}
        // Switching units resets the fee so "5" is never read as $5.
        onChange={(v) => onChange({ ...options, feeUnit: v, feeValue: 0 })}
      />
      <SegmentedControl
        label="Fee is"
        options={FEE_MODES}
        value={options.feeMode}
        onChange={(v) => update('feeMode', v)}
      />
      <SegmentedControl
        label="Repayment Method"
        options={METHODS}
        value={options.method}
        onChange={(v) => update('method', v)}
        helpText={options.method === 'fixedPrincipal'
          ? 'Same principal every month plus interest on the balance, so payments start higher and fall.'
          : undefined}
      />
      <NumberInput
        label="Extra Monthly Payment"
        value={options.extraMonthly}
        onChange={(v) => update('extraMonthly', v)}
        min={0}
        max={loanAmount}
        step={25}
        prefix="$"
        helpText="Added to principal every month. Not included in APR."
      />
    </>
  );
}

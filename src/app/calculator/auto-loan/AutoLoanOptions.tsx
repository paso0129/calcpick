'use client';

import Checkbox from '@/components/calculator/Checkbox';
import NumberInput from '@/components/calculator/NumberInput';
import OptionalNumberInput from '@/components/calculator/OptionalNumberInput';
import { AUTO_LOAN_OPTION_RANGES, AutoLoanOptions as Options } from '@/lib/calculators/auto-loan-options';

const TAX_HELP =
  'Enter the vehicle tax rate for your state and county. Some states charge a separate vehicle tax instead of general sales tax. Check your dealer quote or state DMV.';
const FEE_HELP = 'Whether a fee is taxed depends on your state. If unsure, follow the tax line on your dealer quote.';

interface AutoLoanOptionsProps {
  options: Options;
  onChange: (options: Options) => void;
  vehiclePrice: number;
}

export default function AutoLoanOptions({ options, onChange, vehiclePrice }: AutoLoanOptionsProps) {
  const update = <K extends keyof Options>(key: K, value: Options[K]) => onChange({ ...options, [key]: value });
  const r = AUTO_LOAN_OPTION_RANGES;

  return (
    <>
      <OptionalNumberInput
        label="Sales Tax Rate"
        value={options.salesTaxRate}
        onChange={(v) => update('salesTaxRate', v)}
        max={r.salesTaxRate.max}
        suffix="%"
        placeholder="Your state and county rate"
        helpText={TAX_HELP}
      />
      <Checkbox
        label="Trade-in lowers taxable price"
        checked={options.tradeInReducesTax}
        onChange={(v) => update('tradeInReducesTax', v)}
      />
      <NumberInput
        label="Amount Owed on Trade-In"
        value={options.amountOwed}
        onChange={(v) => update('amountOwed', v)}
        min={0}
        max={r.amountOwed.max}
        step={500}
        prefix="$"
      />
      <NumberInput
        label="Manufacturer Rebate"
        value={Math.min(options.rebate, vehiclePrice)}
        onChange={(v) => update('rebate', Math.min(v, vehiclePrice))}
        min={0}
        max={vehiclePrice}
        step={250}
        prefix="$"
        helpText="For a dealer discount, lower the Vehicle Price instead."
      />
      <Checkbox
        label="Tax is charged before rebate"
        checked={options.taxBeforeRebate}
        onChange={(v) => update('taxBeforeRebate', v)}
      />
      <NumberInput
        label="Taxable Fees (doc fee, etc.)"
        value={options.taxableFees}
        onChange={(v) => update('taxableFees', v)}
        min={0}
        max={r.fees.max}
        step={50}
        prefix="$"
      />
      <NumberInput
        label="Non-Taxable Fees (title, registration, etc.)"
        value={options.nonTaxableFees}
        onChange={(v) => update('nonTaxableFees', v)}
        min={0}
        max={r.fees.max}
        step={50}
        prefix="$"
        helpText={FEE_HELP}
      />
    </>
  );
}

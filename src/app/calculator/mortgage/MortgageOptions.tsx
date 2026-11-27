'use client';

import Checkbox from '@/components/calculator/Checkbox';
import NumberInput from '@/components/calculator/NumberInput';
import OptionalNumberInput from '@/components/calculator/OptionalNumberInput';
import SegmentedControl from '@/components/calculator/SegmentedControl';
import { MORTGAGE_OPTION_RANGES, MortgageOptions as Options } from '@/lib/calculators/mortgage-options';
import { MortgageRuleInputs } from '@/lib/rules/mortgage-rule-inputs';
import { VA_FUNDING_FEE } from '@/lib/rules/mortgage-rules';

const EXTRA_PAYMENT_MAX_MULTIPLE = 10;
const BIWEEKLY_HELP =
  'Estimate. Assumes 26 half-payments a year, and works this way only if your servicer applies each half-payment on receipt.';
const PMI_HELP = 'PMI depends on your credit score and down payment. Enter the rate from your Loan Estimate.';
const LOAN_ESTIMATE_HELP = 'Enter the rate from your Loan Estimate.';

const LOAN_TYPES = [
  { value: 'conventional', label: 'Conventional' },
  { value: 'fha', label: 'FHA' },
  { value: 'va', label: 'VA' },
] as const;

interface MortgageOptionsProps {
  options: Options;
  onChange: (options: Options) => void;
  monthlyPrincipalInterest: number;
  /** Conventional loan with LTV over 80%. */
  showPmi: boolean;
  ruleInputs: MortgageRuleInputs;
}

function FhaFields({ update, ruleInputs }: Omit<FieldProps, 'options'>) {
  const r = MORTGAGE_OPTION_RANGES;
  return (
    <>
      <OptionalNumberInput
        label="FHA Upfront MIP"
        value={ruleInputs.fhaUpfrontRate}
        onChange={(v) => update('fhaUpfrontRate', v)}
        max={r.fhaUpfrontRate.max}
        suffix="%"
        helpText={`Added to the loan. ${LOAN_ESTIMATE_HELP}`}
      />
      <OptionalNumberInput
        label="FHA Annual MIP"
        value={ruleInputs.fhaAnnualRate}
        onChange={(v) => update('fhaAnnualRate', v)}
        max={r.fhaAnnualRate.max}
        suffix="%/yr"
        helpText={LOAN_ESTIMATE_HELP}
      />
    </>
  );
}

function VaFields({ options, update, ruleInputs }: FieldProps) {
  return (
    <>
      <Checkbox label="First-time use" checked={options.vaFirstUse} onChange={(v) => update('vaFirstUse', v)} />
      <Checkbox
        label="Exempt from funding fee (service-connected disability, etc.)"
        checked={options.vaExempt}
        onChange={(v) => update('vaExempt', v)}
      />
      {!ruleInputs.vaTableUsable && !options.vaExempt && (
        <OptionalNumberInput
          label="VA Funding Fee"
          value={options.vaFeeRate}
          onChange={(v) => update('vaFeeRate', v)}
          max={MORTGAGE_OPTION_RANGES.vaFeeRate.max}
          suffix="%"
          helpText={LOAN_ESTIMATE_HELP}
        />
      )}
      {ruleInputs.vaSourceLine && !options.vaExempt && (
        <p className="text-text-tertiary text-xs -mt-2 mb-4">
          Funding fee {ruleInputs.vaFundingFeeRate}% added to the loan.{' '}
          <a href={VA_FUNDING_FEE.sources[0].url} className="underline hover:text-accent-500" rel="noopener noreferrer" target="_blank">
            {ruleInputs.vaSourceLine}
          </a>
        </p>
      )}
    </>
  );
}

interface FieldProps {
  options: Options;
  update: <K extends keyof Options>(key: K, value: Options[K]) => void;
  ruleInputs: MortgageRuleInputs;
}

function IncomeFields({ options, update }: Omit<FieldProps, 'ruleInputs'>) {
  const r = MORTGAGE_OPTION_RANGES;
  return (
    <>
      <OptionalNumberInput
        label="Gross Monthly Income (optional)"
        value={options.grossMonthlyIncome}
        onChange={(v) => update('grossMonthlyIncome', v)}
        max={r.grossMonthlyIncome.max}
        prefix="$"
        helpText="Used only to show debt-to-income ratios."
      />
      {options.grossMonthlyIncome !== null && (
        <NumberInput
          label="Other Monthly Debts"
          value={options.otherMonthlyDebts}
          onChange={(v) => update('otherMonthlyDebts', v)}
          min={0}
          max={r.otherMonthlyDebts.max}
          step={50}
          prefix="$"
          helpText="Car, student loan, credit card minimums, etc."
        />
      )}
    </>
  );
}

export default function MortgageOptions({
  options, onChange, monthlyPrincipalInterest, showPmi, ruleInputs,
}: MortgageOptionsProps) {
  const update = <K extends keyof Options>(key: K, value: Options[K]) => onChange({ ...options, [key]: value });
  const extraMax = Math.max(1000, Math.round(monthlyPrincipalInterest * EXTRA_PAYMENT_MAX_MULTIPLE));

  return (
    <>
      <SegmentedControl label="Loan Type" options={LOAN_TYPES} value={options.loanType} onChange={(v) => update('loanType', v)} />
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
      {options.loanType === 'fha' && <FhaFields update={update} ruleInputs={ruleInputs} />}
      {options.loanType === 'va' && <VaFields options={options} update={update} ruleInputs={ruleInputs} />}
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
      <IncomeFields options={options} update={update} />
    </>
  );
}

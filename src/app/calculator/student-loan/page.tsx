'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import NumberInput from '@/components/calculator/NumberInput';
import ResultCard from '@/components/calculator/ResultCard';
import AdvancedOptions from '@/components/calculator/AdvancedOptions';
import NoticeRegion from '@/components/calculator/NoticeRegion';
import ComparisonPanel from '@/components/calculator/ComparisonPanel';
import AmortizationTable from '@/components/calculator/AmortizationTable';
import PaymentChart from '@/components/calculator/PaymentChart';
import CalculatorForm from '@/components/calculator/CalculatorForm';
import Breadcrumb from '@/components/ui/Breadcrumb';
import ShareButton from '@/components/ui/ShareButton';
import { WebApplicationJsonLd, BreadcrumbJsonLd } from '@/components/seo/JsonLd';
import AdSense from '@/components/ads/AdSense';
import RelatedCalculators from '@/components/RelatedCalculators';
import { calculateStudentLoan, compareStudentLoanPlans } from '@/lib/calculators/student-loan';
import { formatCurrency } from '@/lib/format';
import { SITE_URL } from '@/lib/constants';
import { buildShareUrl, getParamNumber, getParamString } from '@/lib/share';
import { formatWholeDollars } from '@/lib/format';
import { termSubtext } from '@/lib/loan-text';
import { compactParams, readNumber } from '@/lib/calculators/option-params';

const EXTRA_RANGE = { min: 0, max: 10_000 };
import { trackCalculatorUse } from '@/lib/analytics';

type RepaymentPlan = 'standard' | 'extended' | 'graduated';

const PLAN_MONTHS: Record<RepaymentPlan, number> = { standard: 120, extended: 300, graduated: 120 };

const PLAN_OPTIONS: { value: RepaymentPlan; label: string }[] = [
  { value: 'standard', label: 'Standard 10yr' },
  { value: 'extended', label: 'Extended 25yr' },
  { value: 'graduated', label: 'Graduated 10yr' },
];


const BREADCRUMB_ITEMS = [
  { label: 'Home', href: '/' },
  { label: 'Calculators', href: '/calculator' },
  { label: 'Student Loan Calculator' },
];

const BREADCRUMB_JSON_ITEMS = [
  { name: 'Home', url: SITE_URL },
  { name: 'Calculators', url: `${SITE_URL}/calculator` },
  { name: 'Student Loan Calculator', url: `${SITE_URL}/calculator/student-loan` },
];

export default function StudentLoanCalculatorPage() {
  const [loanAmount, setLoanAmount] = useState(35000);
  const [interestRate, setInterestRate] = useState(5.5);
  const [plan, setPlan] = useState<RepaymentPlan>('standard');
  const [extraMonthly, setExtraMonthly] = useState(0);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [tracked, setTracked] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const la = getParamNumber(params, 'la');
    const ir = getParamNumber(params, 'ir');
    const p = getParamString(params, 'plan');
    if (la !== null) setLoanAmount(la);
    if (ir !== null) setInterestRate(ir);
    if (p === 'standard' || p === 'extended' || p === 'graduated') setPlan(p);
    const xp = readNumber(params, 'xp', 0, EXTRA_RANGE);
    setExtraMonthly(xp);
    if (xp > 0) setOptionsOpen(true);
  }, []);

  const getShareUrl = useCallback(
    () => buildShareUrl('/calculator/student-loan', {
      la: loanAmount, ir: interestRate, plan, ...compactParams([['xp', extraMonthly, 0]]),
    }),
    [loanAmount, interestRate, plan, extraMonthly]
  );

  const result = useMemo(
    () => calculateStudentLoan({ loanAmount, interestRate, plan, extraMonthly }),
    [loanAmount, interestRate, plan, extraMonthly]
  );

  useEffect(() => {
    if (tracked) return;
    if (Number.isFinite(result.monthlyPayment) && result.monthlyPayment > 0) {
      trackCalculatorUse('student-loan');
      setTracked(true);
    }
  }, [result.monthlyPayment, tracked]);

  const allPlans = useMemo(
    () => compareStudentLoanPlans(loanAmount, interestRate, extraMonthly),
    [loanAmount, interestRate, extraMonthly]
  );

  const savingsMessage = result.interestSaved > 0
    ? `Extra payments save ${formatCurrency(result.interestSaved)} in interest. Paid off in ${Math.floor(result.payoffMonths / 12)}y ${result.payoffMonths % 12}m.`
    : null;
  const lowestMonthly = Math.min(...allPlans.map((p) => p.monthlyPayment));
  const lowestInterest = Math.min(...allPlans.map((p) => p.totalInterest));
  const lowestTotal = Math.min(...allPlans.map((p) => p.totalPayment));

  return (
    <>
      <WebApplicationJsonLd
        name="Student Loan Calculator"
        description="Compare student loan repayment plans and calculate your monthly payments, total interest, and overall cost."
        url={`${SITE_URL}/calculator/student-loan`}
        applicationCategory="FinanceApplication"
      />
      <BreadcrumbJsonLd items={BREADCRUMB_JSON_ITEMS} />

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <Breadcrumb items={BREADCRUMB_ITEMS} />

        {/* Page Header */}
        <div className="mt-6 mb-8">
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-3xl font-bold text-text-primary">Student Loan Calculator</h1>
            <ShareButton getShareUrl={getShareUrl} slug="student-loan" />
          </div>
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Left: Calculator Form */}
          <div className="lg:col-span-2">
            <CalculatorForm>
              <NumberInput
                label="Loan Amount"
                value={loanAmount}
                onChange={setLoanAmount}
                min={5000}
                max={200000}
                step={1000}
                prefix="$"
                showSlider
              />

              <NumberInput
                label="Interest Rate"
                value={interestRate}
                onChange={setInterestRate}
                min={1}
                max={12}
                step={0.125}
                suffix="%"
                showSlider
              />

              {/* Repayment Plan Selection */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-text-secondary mb-1.5">
                  Repayment Plan
                </label>
                {/* Folded Galaxy Fold cover screens: one column below 320px, smaller text up to 359px so "Graduated" fits. */}
                <div className="grid grid-cols-1 min-[320px]:grid-cols-3 gap-2">
                  {PLAN_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => setPlan(option.value)}
                      className={`px-3 py-2.5 text-sm min-[320px]:max-[359px]:text-xs font-medium rounded-lg border transition-colors ${
                        plan === option.value
                          ? 'bg-accent-500 text-white border-accent-500'
                          : 'bg-dark-elevated text-text-secondary border-dark-border hover:border-accent-500/50 hover:text-text-primary'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <AdvancedOptions
                open={optionsOpen}
                onToggle={setOptionsOpen}
                summary={extraMonthly > 0 ? `Extra ${formatWholeDollars(extraMonthly)}/mo` : ''}
              >
                <NumberInput
                  label="Extra Monthly Payment"
                  value={extraMonthly}
                  onChange={setExtraMonthly}
                  min={0}
                  max={EXTRA_RANGE.max}
                  step={25}
                  prefix="$"
                  helpText="Added to principal every month."
                />
              </AdvancedOptions>
            </CalculatorForm>
          </div>

          {/* Right: Result Card + AdSense */}
          <div className="lg:col-span-1 space-y-6">
            <div>
              <ResultCard
                title="Your Results"
                items={[
                  {
                    label: 'Monthly Payment',
                    value: formatCurrency(result.monthlyPayment),
                    highlight: true,
                    subtext: plan === 'graduated' ? 'Starting payment, estimate' : undefined,
                  },
                  {
                    label: 'Total Interest',
                    value: formatCurrency(result.totalInterest),
                    subtext: extraMonthly > 0 ? termSubtext(PLAN_MONTHS[plan], result.payoffMonths) : undefined,
                  },
                  {
                    label: 'Total Repaid',
                    value: formatCurrency(result.totalPayment),
                  },
                  {
                    label: 'Repayment Plan',
                    value: result.plan,
                  },
                ]}
              />

              <NoticeRegion
                kind="status"
                live={false}
                spacing="above"
                notices={savingsMessage ? [{ id: 'extra-savings', text: savingsMessage }] : []}
              />
            </div>

            <AdSense slot="sidebar" variant="sidebar" />
          </div>
        </div>

        {/* Comparison Panel */}
        <div className="mb-8">
          <ComparisonPanel
            title="Compare All Repayment Plans"
            headers={['Standard (10yr)', 'Extended (25yr)', 'Graduated (10yr)']}
            items={[
              {
                label: 'Monthly Payment',
                values: allPlans.map((p) => formatCurrency(p.monthlyPayment)),
                highlight: allPlans.findIndex((p) => p.monthlyPayment === lowestMonthly),
              },
              {
                label: 'Total Interest',
                values: allPlans.map((p) => formatCurrency(p.totalInterest)),
                highlight: allPlans.findIndex((p) => p.totalInterest === lowestInterest),
              },
              {
                label: 'Total Repaid',
                values: allPlans.map((p) => formatCurrency(p.totalPayment)),
                highlight: allPlans.findIndex((p) => p.totalPayment === lowestTotal),
              },
            ]}
          />
        </div>

        {/* Payment Chart */}
        <div className="mb-8">
          <PaymentChart
            principal={loanAmount}
            totalInterest={result.totalInterest}
            schedule={result.schedule}
            type="both"
          />
        </div>

        {/* Amortization Table */}
        <div className="mb-8">
          <AmortizationTable schedule={result.schedule} showYearly />
        </div>

        {/* In-feed Ad */}
        <AdSense slot="in-article" variant="in-feed" />

        <RelatedCalculators slug="student-loan" />
      </div>
    </>
  );
}

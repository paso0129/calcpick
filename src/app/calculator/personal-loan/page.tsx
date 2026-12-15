'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import NumberInput from '@/components/calculator/NumberInput';
import BalancedResultCard from '@/components/calculator/BalancedResultCard';
import AdvancedOptions from '@/components/calculator/AdvancedOptions';
import ComparisonPanel from '@/components/calculator/ComparisonPanel';
import NoticeRegion from '@/components/calculator/NoticeRegion';
import AmortizationTable from '@/components/calculator/AmortizationTable';
import PaymentChart from '@/components/calculator/PaymentChart';
import CalculatorForm from '@/components/calculator/CalculatorForm';
import Breadcrumb from '@/components/ui/Breadcrumb';
import ShareButton from '@/components/ui/ShareButton';
import { WebApplicationJsonLd, BreadcrumbJsonLd } from '@/components/seo/JsonLd';
import AdSense from '@/components/ads/AdSense';
import RelatedCalculators from '@/components/RelatedCalculators';
import { calculatePersonalLoan } from '@/lib/calculators/personal-loan';
import { formatCurrency } from '@/lib/format';
import { SITE_URL } from '@/lib/constants';
import { buildShareUrl, getParamNumber } from '@/lib/share';
import { trackCalculatorUse } from '@/lib/analytics';
import { useStickyFlag } from '@/lib/use-sticky-flag';
import {
  DEFAULT_PERSONAL_LOAN_OPTIONS,
  feeMax,
  hasCustomPersonalLoanOptions,
  parsePersonalLoanOptions,
  personalLoanOptionsParams,
  personalLoanOptionsSummary,
} from '@/lib/calculators/personal-loan-options';
import PersonalLoanOptions from './PersonalLoanOptions';
import { buildPersonalLoanResultItems } from './results';

const TERM_OPTIONS = [12, 24, 36, 48, 60, 72, 84];
const APR_NOTE =
  'Estimated APR. Assumes monthly payments and that the origination fee is the only finance charge besides interest.';



const breadcrumbItems = [
  { label: 'Home', href: '/' },
  { label: 'Calculators', href: '/calculator' },
  { label: 'Personal Loan Calculator' },
];

const breadcrumbJsonLdItems = [
  { name: 'Home', url: SITE_URL },
  { name: 'Calculators', url: `${SITE_URL}/calculator` },
  { name: 'Personal Loan Calculator', url: `${SITE_URL}/calculator/personal-loan` },
];


export default function PersonalLoanCalculator() {
  const [loanAmount, setLoanAmount] = useState(15000);
  const [loanTerm, setLoanTerm] = useState(36);
  const [interestRate, setInterestRate] = useState(8.5);
  const [options, setOptions] = useState(DEFAULT_PERSONAL_LOAN_OPTIONS);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [tracked, setTracked] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const la = getParamNumber(params, 'la');
    const lt = getParamNumber(params, 'lt');
    const ir = getParamNumber(params, 'ir');
    if (la !== null) setLoanAmount(la);
    if (lt !== null) setLoanTerm(lt);
    if (ir !== null) setInterestRate(ir);
    const parsedOptions = parsePersonalLoanOptions(params);
    setOptions(parsedOptions);
    if (hasCustomPersonalLoanOptions(parsedOptions)) setOptionsOpen(true);
  }, []);

  const getShareUrl = useCallback(
    () => buildShareUrl('/calculator/personal-loan', {
      la: loanAmount, lt: loanTerm, ir: interestRate, ...personalLoanOptionsParams(options),
    }),
    [loanAmount, loanTerm, interestRate, options]
  );

  const effectiveOptions = useMemo(
    () => ({ ...options, feeValue: Math.min(options.feeValue, feeMax(options.feeUnit, loanAmount)) }),
    [options, loanAmount]
  );

  const result = useMemo(
    () => calculatePersonalLoan({ loanAmount, loanTerm, interestRate, ...effectiveOptions }),
    [loanAmount, loanTerm, interestRate, effectiveOptions]
  );

  const levelResult = useMemo(
    () => calculatePersonalLoan({ loanAmount, loanTerm, interestRate, ...effectiveOptions, method: 'levelPayment', extraMonthly: 0 }),
    [loanAmount, loanTerm, interestRate, effectiveOptions]
  );

  const fixedResult = useMemo(
    () => calculatePersonalLoan({ loanAmount, loanTerm, interestRate, ...effectiveOptions, method: 'fixedPrincipal', extraMonthly: 0 }),
    [loanAmount, loanTerm, interestRate, effectiveOptions]
  );

  useEffect(() => {
    if (tracked) return;
    if (Number.isFinite(result.monthlyPayment) && result.monthlyPayment > 0) {
      trackCalculatorUse('personal-loan');
      setTracked(true);
    }
  }, [result.monthlyPayment, tracked]);

  const showFee = useStickyFlag(effectiveOptions.feeValue > 0, !optionsOpen);
  const isFixed = options.method === 'fixedPrincipal';
  const resultItems = buildPersonalLoanResultItems(result, {
    loanTerm,
    interestRate,
    method: options.method,
    showFee,
    feeDeducted: options.feeMode === 'deducted',
  });
  const noExtraResult = isFixed ? fixedResult : levelResult;
  // Information with amounts: shown, not announced (only warnings use a live region).
  const infoNotices = [
    showFee ? { id: 'apr-note', text: APR_NOTE } : null,
    result.payoffMonths < loanTerm
      ? {
        id: 'extra-savings',
        text: `Extra payments save ${formatCurrency(noExtraResult.totalInterest - result.totalInterest)} in interest and ${loanTerm - result.payoffMonths} months.`,
      }
      : null,
  ].filter((n): n is { id: string; text: string } => n !== null);
  const lowerInterestIndex = fixedResult.totalInterest < levelResult.totalInterest ? 1 : 0;

  return (
    <>
      <WebApplicationJsonLd
        name="Personal Loan Calculator"
        description="Free personal loan calculator. Estimate monthly payments, total interest, and APR for unsecured personal loans from $1,000 to $100,000. Instant results, no signup."
        url={`${SITE_URL}/calculator/personal-loan`}
        applicationCategory="FinanceApplication"
      />
      <BreadcrumbJsonLd items={breadcrumbJsonLdItems} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <div className="mb-6">
          <Breadcrumb items={breadcrumbItems} />
        </div>

        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-3xl sm:text-4xl font-bold text-text-primary">
              Personal Loan Calculator
            </h1>
            <ShareButton getShareUrl={getShareUrl} slug="personal-loan" />
          </div>
        </div>

        {/* Top Ad */}
        <AdSense slot="header" variant="banner" />

        {/* Calculator + Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Left Column: Form */}
          <div className="lg:col-span-2">
            <CalculatorForm>
              {/* Loan Amount */}
              <NumberInput
                label="Loan Amount"
                value={loanAmount}
                onChange={setLoanAmount}
                min={1000}
                max={100000}
                step={500}
                prefix="$"
                showSlider
              />

              {/* Loan Term (button group) */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-text-secondary mb-1.5">
                  Loan Term (months)
                </label>
                <div className="flex flex-wrap gap-2">
                  {TERM_OPTIONS.map((term) => (
                    <button
                      key={term}
                      onClick={() => setLoanTerm(term)}
                      className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                        loanTerm === term
                          ? 'bg-accent-500 text-white'
                          : 'bg-dark-elevated border border-dark-border text-text-secondary hover:text-text-primary hover:border-accent-500/50'
                      }`}
                    >
                      {term} mo
                      <span className="hidden sm:inline text-xs ml-1 opacity-70">
                        ({term / 12} yr{term > 12 ? 's' : ''})
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Interest Rate */}
              <NumberInput
                label="Interest Rate"
                value={interestRate}
                onChange={setInterestRate}
                min={1}
                max={36}
                step={0.25}
                suffix="%"
                showSlider
              />

              <AdvancedOptions open={optionsOpen} onToggle={setOptionsOpen} summary={personalLoanOptionsSummary(options)}>
                <PersonalLoanOptions options={options} onChange={setOptions} loanAmount={loanAmount} />
              </AdvancedOptions>
            </CalculatorForm>
          </div>

          {/* Right Column: Results (sticky on desktop) + Sidebar Ad below.
              The ad stays outside the sticky block so results never get pushed below the fold,
              and the flex-1 wrapper stops the sticky block above the ad so they never overlap. */}
          <div className="flex flex-col gap-6">
            <div className="lg:flex-1">
              <div className="space-y-6 lg:sticky lg:top-24">
                {/* Results */}
                <div>
                  <BalancedResultCard title="Loan Summary" items={resultItems} />
                  <NoticeRegion kind="status" live={false} spacing="above" notices={infoNotices} />
                </div>
                {isFixed && (
                  <ComparisonPanel
                    title="Level Payment vs Fixed Principal"
                    headers={['Level payment', 'Fixed principal']}
                    items={[
                      { label: 'First payment', values: [formatCurrency(levelResult.firstPayment), formatCurrency(fixedResult.firstPayment)] },
                      { label: 'Last payment', values: [formatCurrency(levelResult.lastPayment), formatCurrency(fixedResult.lastPayment)] },
                      {
                        label: 'Total interest',
                        values: [formatCurrency(levelResult.totalInterest), formatCurrency(fixedResult.totalInterest)],
                        highlight: lowerInterestIndex,
                      },
                    ]}
                  />
                )}
              </div>
            </div>
            <div className="hidden lg:block">
              <AdSense slot="sidebar" variant="sidebar" format="vertical" />
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="mb-8">
          <PaymentChart
            principal={result.principal}
            totalInterest={result.totalInterest}
            schedule={result.schedule}
            type="both"
          />
        </div>

        {/* In-feed Ad */}
        <AdSense slot="in-article" variant="in-feed" />

        {/* Amortization Table */}
        <div className="mb-12">
          <AmortizationTable schedule={result.schedule} />
        </div>

        <RelatedCalculators slug="personal-loan" />

        {/* Bottom Ad */}
        <AdSense slot="footer" variant="banner" />
      </div>
    </>
  );
}

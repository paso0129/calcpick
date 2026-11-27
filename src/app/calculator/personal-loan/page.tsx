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
import { WebApplicationJsonLd, FAQJsonLd, BreadcrumbJsonLd } from '@/components/seo/JsonLd';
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
import PersonalLoanGuide from './PersonalLoanGuide';
import { buildPersonalLoanResultItems } from './results';
import { FAQ_DATA } from './faq';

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

// Static reference matrix: monthly payment per $10,000 borrowed.
const REF_TERMS = [24, 36, 48, 60];
const REF_RATES = [7, 9, 11, 13];
const PAYMENT_PER_10K = REF_TERMS.map((term) => ({
  term,
  payments: REF_RATES.map(
    (rate) =>
      calculatePersonalLoan({ loanAmount: 10000, loanTerm: term, interestRate: rate }).monthlyPayment,
  ),
}));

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
      <FAQJsonLd questions={FAQ_DATA} />
      <BreadcrumbJsonLd items={breadcrumbJsonLdItems} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <div className="mb-6">
          <Breadcrumb items={breadcrumbItems} />
        </div>

        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-start justify-between gap-4 mb-3">
            <h1 className="text-3xl sm:text-4xl font-bold text-text-primary">
              Personal Loan Calculator
            </h1>
            <ShareButton getShareUrl={getShareUrl} slug="personal-loan" />
          </div>
          <p className="text-text-secondary text-lg max-w-3xl">
            Calculate monthly payments, total interest, and total cost for your personal loan.
          </p>
        </div>

        {/* Top Ad */}
        <AdSense slot="header" variant="banner" />

        {/* Calculator + Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Left Column: Form + Results */}
          <div className="lg:col-span-2 space-y-6">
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

          {/* Right Column: Sidebar Ad */}
          <div className="hidden lg:block">
            <div className="sticky top-24">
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

        {/* SEO Content Section */}
        <section className="max-w-4xl mx-auto mb-12">
          <div className="bg-dark-surface border border-dark-border rounded-xl p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-text-primary mb-4">
              How Does a Personal Loan Calculator Work?
            </h2>
            <div className="prose prose-invert max-w-none text-text-secondary space-y-4">
              <p>
                A personal loan calculator uses the standard loan amortization formula to determine
                your fixed monthly payment based on three inputs: the loan amount (principal), the
                annual interest rate (APR), and the loan term in months.
              </p>
              <p>
                The formula works by distributing both principal and interest across equal monthly
                payments. In the early months, a larger portion of each payment goes toward interest.
                As the principal balance decreases, more of each payment is applied to the principal.
                This process is called amortization, and the table below the calculator shows exactly
                how each payment is split.
              </p>
              <p>
                Personal loans are typically unsecured, meaning they do not require collateral like a
                house or car. Because of this, lenders rely more heavily on your creditworthiness
                when setting the interest rate. Borrowers with excellent credit (750+) can often
                qualify for rates below 8%, while those with fair or poor credit may see rates
                between 15% and 36%.
              </p>
              <p>
                Use this calculator to compare different scenarios. Try adjusting the loan term to
                see how a shorter repayment period reduces total interest, or experiment with
                different interest rates to understand the impact on your monthly budget. The
                amortization schedule and payment charts give you a complete picture of your loan
                over time.
              </p>
            </div>
          </div>
        </section>

        <PersonalLoanGuide />

        {/* Rate Estimator + Reference Table */}
        <section className="max-w-4xl mx-auto mb-12">
          <div className="bg-dark-surface border border-dark-border rounded-xl p-6 sm:p-8 space-y-6">
            <div>
              <h3 className="text-xl font-semibold text-text-primary mb-2">
                Personal Loan Rate Estimator: How Rates Affect Your Payment
              </h3>
              <p className="text-text-secondary leading-relaxed">
                After the loan amount, your interest rate is the biggest driver of cost. The table
                below estimates the monthly payment per $10,000 borrowed across common rates and
                terms, so you can see at a glance how a few points of APR change what you pay.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <caption className="sr-only">
                  Monthly payment per $10,000 borrowed by term and APR
                </caption>
                <thead>
                  <tr className="border-b border-dark-border">
                    <th className="text-left text-text-tertiary font-medium py-2 pr-4">Term</th>
                    {REF_RATES.map((rate) => (
                      <th key={rate} className="text-right text-text-tertiary font-medium py-2 px-3">
                        {rate}% APR
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {PAYMENT_PER_10K.map((row) => (
                    <tr key={row.term} className="border-b border-dark-border last:border-0">
                      <td className="py-2.5 pr-4 font-medium text-text-primary">{row.term} months</td>
                      {row.payments.map((payment, i) => (
                        <td key={REF_RATES[i]} className="py-2.5 px-3 text-right text-text-secondary">
                          {formatCurrency(payment)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="text-xs text-text-tertiary mt-3">
                Monthly payment per $10,000 borrowed. A $25,000 loan at 9% over 48 months is about
                2.5&times; the matching cell.
              </p>
            </div>

            <div>
              <h3 className="text-xl font-semibold text-text-primary mb-2">
                Estimating Your Monthly Payment
              </h3>
              <p className="text-text-secondary leading-relaxed">
                Divide your loan amount by 10,000 and multiply by the matching cell above. A longer
                term lowers the monthly payment but raises total interest, so weigh the trade-off
                before choosing a term.
              </p>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="max-w-4xl mx-auto mb-12">
          <h2 className="text-2xl font-bold text-text-primary mb-6">
            Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            {FAQ_DATA.map((faq, index) => (
              <details
                key={index}
                className="group bg-dark-surface border border-dark-border rounded-xl overflow-hidden"
              >
                <summary className="flex items-center justify-between cursor-pointer p-5 text-text-primary font-medium hover:bg-dark-elevated/50 transition-colors">
                  <span>{faq.question}</span>
                  <svg
                    className="w-5 h-5 text-text-tertiary shrink-0 ml-4 transition-transform group-open:rotate-180"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </summary>
                <div className="px-5 pb-5">
                  <p className="text-text-secondary leading-relaxed">{faq.answer}</p>
                </div>
              </details>
            ))}
          </div>
        </section>

        <RelatedCalculators slug="personal-loan" />

        {/* Bottom Ad */}
        <AdSense slot="footer" variant="banner" />
      </div>
    </>
  );
}

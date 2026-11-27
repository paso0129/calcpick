'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import NumberInput from '@/components/calculator/NumberInput';
import BalancedResultCard from '@/components/calculator/BalancedResultCard';
import AdvancedOptions from '@/components/calculator/AdvancedOptions';
import Notice from '@/components/calculator/Notice';
import AmortizationTable from '@/components/calculator/AmortizationTable';
import PaymentChart from '@/components/calculator/PaymentChart';
import CalculatorForm from '@/components/calculator/CalculatorForm';
import Breadcrumb from '@/components/ui/Breadcrumb';
import ShareButton from '@/components/ui/ShareButton';
import { WebApplicationJsonLd, FAQJsonLd, BreadcrumbJsonLd } from '@/components/seo/JsonLd';
import AdSense from '@/components/ads/AdSense';
import RelatedCalculators from '@/components/RelatedCalculators';
import { calculateMortgage } from '@/lib/calculators/mortgage';
import { formatCurrency } from '@/lib/format';
import { monthWithYear } from '@/lib/loan-text';
import { useStickyFlag } from '@/lib/use-sticky-flag';
import {
  DEFAULT_MORTGAGE_OPTIONS,
  hasCustomMortgageOptions,
  mortgageOptionsParams,
  mortgageOptionsSummary,
  parseMortgageOptions,
} from '@/lib/calculators/mortgage-options';
import MortgageOptions from './MortgageOptions';
import MortgageArticle from './MortgageArticle';
import LoanDetails from './LoanDetails';
import { buildMortgageResultItems } from './results';
import { FAQ_ITEMS } from './faq';
import { SITE_URL } from '@/lib/constants';
import { buildShareUrl, getParamNumber } from '@/lib/share';
import { trackCalculatorUse } from '@/lib/analytics';

const PAGE_URL = `${SITE_URL}/calculator/mortgage`;


const BREADCRUMB_ITEMS = [
  { label: 'Home', href: '/' },
  { label: 'Calculators', href: '/calculator' },
  { label: 'Mortgage Calculator' },
];

const BREADCRUMB_JSON_ITEMS = [
  { name: 'Home', url: SITE_URL },
  { name: 'Calculators', url: `${SITE_URL}/calculator` },
  { name: 'Mortgage Calculator', url: PAGE_URL },
];

const DOWN_PAYMENT_STEP = 1000;
const PAGE_DESCRIPTION =
  'Free mortgage calculator with PMI, HOA, taxes, and insurance. See your full monthly PITI payment, when PMI ends, and how extra or biweekly payments shorten your loan.';
const PMI_ASSUMPTION =
  'Assumes you stay current on payments. "Original value" is the lower of the purchase price and the appraised value; this estimate uses the purchase price.';

export default function MortgageCalculatorPage() {
  const [homePrice, setHomePrice] = useState(350000);
  const [downPayment, setDownPayment] = useState(70000);
  const [loanTerm, setLoanTerm] = useState(30);
  const [interestRate, setInterestRate] = useState(6.5);
  const [propertyTax, setPropertyTax] = useState(3600);
  const [homeInsurance, setHomeInsurance] = useState(1200);
  const [options, setOptions] = useState(DEFAULT_MORTGAGE_OPTIONS);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [tracked, setTracked] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const hp = getParamNumber(params, 'hp');
    const dp = getParamNumber(params, 'dp');
    const lt = getParamNumber(params, 'lt');
    const ir = getParamNumber(params, 'ir');
    const pt = getParamNumber(params, 'pt');
    const hi = getParamNumber(params, 'hi');
    if (hp !== null) setHomePrice(hp);
    if (dp !== null) setDownPayment(dp);
    if (lt !== null) setLoanTerm(lt);
    if (ir !== null) setInterestRate(ir);
    if (pt !== null) setPropertyTax(pt);
    if (hi !== null) setHomeInsurance(hi);
    const parsedOptions = parseMortgageOptions(params);
    setOptions(parsedOptions);
    if (hasCustomMortgageOptions(parsedOptions)) setOptionsOpen(true);
  }, []);

  const getShareUrl = useCallback(
    () => buildShareUrl('/calculator/mortgage', {
      hp: homePrice, dp: downPayment, lt: loanTerm, ir: interestRate, pt: propertyTax, hi: homeInsurance,
      ...mortgageOptionsParams(options),
    }),
    [homePrice, downPayment, loanTerm, interestRate, propertyTax, homeInsurance, options]
  );

  const result = useMemo(
    () =>
      calculateMortgage({
        homePrice,
        downPayment,
        loanTerm,
        interestRate,
        propertyTax,
        homeInsurance,
        ...options,
      }),
    [homePrice, downPayment, loanTerm, interestRate, propertyTax, homeInsurance, options]
  );

  useEffect(() => {
    if (tracked) return;
    if (Number.isFinite(result.monthlyPayment) && result.monthlyPayment > 0) {
      trackCalculatorUse('mortgage');
      setTracked(true);
    }
  }, [result.monthlyPayment, tracked]);

  const showHoa = useStickyFlag(options.hoa > 0, !optionsOpen);
  const showPmi = result.ltvOver80 && options.pmiRate !== null;
  const resultItems = buildMortgageResultItems(result, loanTerm * 12, { mortgageInsurance: showPmi, hoa: showHoa });
  const hasLoan = result.loanAmount > 0;
  const downPaymentPercent = homePrice > 0 ? ((downPayment / homePrice) * 100).toFixed(1) : '0.0';
  const downPaymentMax = Math.max(0, homePrice - DOWN_PAYMENT_STEP);

  return (
    <>
      <BreadcrumbJsonLd items={BREADCRUMB_JSON_ITEMS} />
      <WebApplicationJsonLd
        name="Mortgage Calculator"
        description={PAGE_DESCRIPTION}
        url={PAGE_URL}
        applicationCategory="FinanceApplication"
      />
      <FAQJsonLd questions={FAQ_ITEMS} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <div className="mb-6">
          <Breadcrumb items={BREADCRUMB_ITEMS} />
        </div>

        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-start justify-between gap-4 mb-2">
            <h1 className="text-3xl sm:text-4xl font-bold text-text-primary">
              Mortgage Calculator
            </h1>
            <ShareButton getShareUrl={getShareUrl} slug="mortgage" />
          </div>
          <p className="text-text-secondary text-lg">
            Calculate your monthly mortgage payment with taxes and insurance included.
          </p>
        </div>

        {/* Two-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8">
          {/* Left column - Form */}
          <div className="lg:col-span-5">
            <CalculatorForm>
              <NumberInput
                label="Home Price"
                value={homePrice}
                onChange={setHomePrice}
                min={50000}
                max={2000000}
                step={5000}
                prefix="$"
                showSlider
              />

              <NumberInput
                label="Down Payment"
                value={downPayment}
                onChange={(val) => setDownPayment(Math.min(val, downPaymentMax))}
                min={0}
                max={downPaymentMax}
                step={DOWN_PAYMENT_STEP}
                prefix="$"
                showSlider
                helpText={`${downPaymentPercent}% of home price`}
              />

              {/* Loan Term Toggle */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-text-secondary mb-1.5">
                  Loan Term
                </label>
                <div className="flex bg-dark-elevated rounded-lg p-1 gap-1">
                  <button
                    onClick={() => setLoanTerm(15)}
                    className={`flex-1 py-2.5 text-sm font-medium rounded-md transition-colors ${
                      loanTerm === 15
                        ? 'bg-accent-500 text-white'
                        : 'text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    15 Years
                  </button>
                  <button
                    onClick={() => setLoanTerm(30)}
                    className={`flex-1 py-2.5 text-sm font-medium rounded-md transition-colors ${
                      loanTerm === 30
                        ? 'bg-accent-500 text-white'
                        : 'text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    30 Years
                  </button>
                </div>
              </div>

              <NumberInput
                label="Interest Rate"
                value={interestRate}
                onChange={setInterestRate}
                min={1}
                max={15}
                step={0.125}
                suffix="%"
                showSlider
              />

              <NumberInput
                label="Property Tax"
                value={propertyTax}
                onChange={setPropertyTax}
                min={0}
                max={20000}
                step={100}
                prefix="$"
                suffix="/yr"
                showSlider
              />

              <NumberInput
                label="Home Insurance"
                value={homeInsurance}
                onChange={setHomeInsurance}
                min={0}
                max={10000}
                step={100}
                prefix="$"
                suffix="/yr"
                showSlider
              />

              <AdvancedOptions open={optionsOpen} onToggle={setOptionsOpen} summary={mortgageOptionsSummary(options)}>
                <MortgageOptions
                  options={options}
                  onChange={setOptions}
                  monthlyPrincipalInterest={result.monthlyPrincipalInterest}
                  showPmi={result.ltvOver80}
                />
              </AdvancedOptions>
            </CalculatorForm>
          </div>

          {/* Right column - Results + Sidebar Ad */}
          <div className="lg:col-span-7 space-y-6">
            {result.ltvOver80 && result.pmiNotIncluded && (
              <Notice kind="status">PMI not included — enter your rate under More options.</Notice>
            )}

            <BalancedResultCard title="Your Mortgage Summary" items={resultItems} />

            {result.monthsSavedByExtra > 0 && (
              <Notice kind="status">
                Extra payments save {formatCurrency(result.interestSavedByExtra)} in interest
                and {result.monthsSavedByExtra} months.
              </Notice>
            )}

            {result.ltvOver80 && result.pmiAutoEndMonth !== null && (
              <Notice kind="status">
                PMI ends automatically after {monthWithYear(result.pmiAutoEndMonth)}.
                {result.pmiRequestMonth !== null && ` You can ask to cancel from month ${result.pmiRequestMonth}.`}{' '}
                <span className="text-text-tertiary">{PMI_ASSUMPTION}</span>
              </Notice>
            )}

            <AdSense slot="sidebar" variant="sidebar" format="auto" />

            <LoanDetails homePrice={homePrice} downPayment={downPayment} loanTerm={loanTerm} result={result} />
          </div>
        </div>

        {hasLoan && (
          <>
            {/* Payment Chart */}
            <div className="mb-8">
              <PaymentChart
                principal={result.loanAmount}
                totalInterest={result.totalInterest}
                schedule={result.schedule}
                type="both"
              />
            </div>

            {/* In-content Ad */}
            <div className="mb-8">
              <AdSense slot="in-article" variant="in-feed" format="auto" />
            </div>

            {/* Amortization Table */}
            <div className="mb-12">
              <AmortizationTable schedule={result.schedule} showYearly />
            </div>
          </>
        )}

        {/* SEO Content Section */}
        <div className="max-w-4xl mx-auto mb-12">
          <MortgageArticle />
        </div>

        <RelatedCalculators slug="mortgage" />
      </div>
    </>
  );
}

'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import NumberInput from '@/components/calculator/NumberInput';
import BalancedResultCard from '@/components/calculator/BalancedResultCard';
import AdvancedOptions from '@/components/calculator/AdvancedOptions';
import NoticeRegion from '@/components/calculator/NoticeRegion';
import AmortizationTable from '@/components/calculator/AmortizationTable';
import PaymentChart from '@/components/calculator/PaymentChart';
import CalculatorForm from '@/components/calculator/CalculatorForm';
import Breadcrumb from '@/components/ui/Breadcrumb';
import ShareButton from '@/components/ui/ShareButton';
import { WebApplicationJsonLd, FAQJsonLd, BreadcrumbJsonLd } from '@/components/seo/JsonLd';
import AdSense from '@/components/ads/AdSense';
import RelatedCalculators from '@/components/RelatedCalculators';
import { calculateAutoLoan } from '@/lib/calculators/auto-loan';
import { SITE_URL } from '@/lib/constants';
import { buildShareUrl, getParamNumber } from '@/lib/share';
import { trackCalculatorUse } from '@/lib/analytics';
import {
  DEFAULT_AUTO_LOAN_OPTIONS,
  autoLoanOptionsParams,
  autoLoanOptionsSummary,
  hasCustomAutoLoanOptions,
  parseAutoLoanOptions,
} from '@/lib/calculators/auto-loan-options';
import AutoLoanOptions from './AutoLoanOptions';
import AutoLoanArticle from './AutoLoanArticle';
import PriceBreakdown from './PriceBreakdown';
import { buildAutoLoanResultItems } from './results';
import { FAQ_ITEMS } from './faq';

const LOAN_TERMS = [36, 48, 60, 72, 84];
const NO_LOAN_MESSAGE = 'No loan needed — your down payment and trade-in cover the out-the-door price.';
// No dollar amount here: this live warning should be read once, not on every keystroke.
// The amounts are in the Price Breakdown (trade-in value and amount owed).
const NEGATIVE_EQUITY_MESSAGE =
  'You owe more on your trade-in than it is worth. The difference is added to the new loan (see Price Breakdown).';
const PAGE_DESCRIPTION =
  'Free car payment calculator with sales tax, fees, rebates, and trade-in. See your out-the-door price, amount financed, and monthly auto loan payment, even if you still owe on your trade-in.';



const BREADCRUMB_ITEMS = [
  { label: 'Home', href: '/' },
  { label: 'Calculators', href: '/calculator' },
  { label: 'Car Payment Calculator' },
];

const BREADCRUMB_JSON_LD_ITEMS = [
  { name: 'Home', url: SITE_URL },
  { name: 'Calculators', url: `${SITE_URL}/calculator` },
  { name: 'Car Payment Calculator', url: `${SITE_URL}/calculator/auto-loan` },
];

export default function AutoLoanCalculatorPage() {
  const [vehiclePrice, setVehiclePrice] = useState(35000);
  const [downPayment, setDownPayment] = useState(5000);
  const [tradeInValue, setTradeInValue] = useState(0);
  const [loanTerm, setLoanTerm] = useState(60);
  const [interestRate, setInterestRate] = useState(5.5);
  const [options, setOptions] = useState(DEFAULT_AUTO_LOAN_OPTIONS);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [tracked, setTracked] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const vp = getParamNumber(params, 'vp');
    const dp = getParamNumber(params, 'dp');
    const tv = getParamNumber(params, 'tv');
    const lt = getParamNumber(params, 'lt');
    const ir = getParamNumber(params, 'ir');
    if (vp !== null) setVehiclePrice(vp);
    if (dp !== null) setDownPayment(dp);
    if (tv !== null) setTradeInValue(tv);
    if (lt !== null) setLoanTerm(lt);
    if (ir !== null) setInterestRate(ir);
    const parsedOptions = parseAutoLoanOptions(params);
    setOptions(parsedOptions);
    if (hasCustomAutoLoanOptions(parsedOptions)) setOptionsOpen(true);
  }, []);

  const getShareUrl = useCallback(
    () => buildShareUrl('/calculator/auto-loan', {
      vp: vehiclePrice, dp: downPayment, tv: tradeInValue, lt: loanTerm, ir: interestRate,
      ...autoLoanOptionsParams(options),
    }),
    [vehiclePrice, downPayment, tradeInValue, loanTerm, interestRate, options]
  );

  const result = useMemo(() => {
    return calculateAutoLoan({
      vehiclePrice,
      downPayment,
      tradeInValue,
      loanTerm,
      interestRate,
      ...options,
    });
  }, [vehiclePrice, downPayment, tradeInValue, loanTerm, interestRate, options]);

  const loanAmount = Math.max(0, result.amountFinanced);

  useEffect(() => {
    if (tracked) return;
    if (Number.isFinite(result.monthlyPayment) && result.monthlyPayment > 0 && loanAmount > 0) {
      trackCalculatorUse('auto-loan');
      setTracked(true);
    }
  }, [result.monthlyPayment, loanAmount, tracked]);

  const resultItems = buildAutoLoanResultItems(result, loanTerm, interestRate, options.salesTaxRate !== null);

  return (
    <>
      <WebApplicationJsonLd
        name="Car Payment Calculator"
        description={PAGE_DESCRIPTION}
        url={`${SITE_URL}/calculator/auto-loan`}
        applicationCategory="FinanceApplication"
      />
      <FAQJsonLd questions={FAQ_ITEMS} />
      <BreadcrumbJsonLd items={BREADCRUMB_JSON_LD_ITEMS} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <div className="mb-6">
          <Breadcrumb items={BREADCRUMB_ITEMS} />
        </div>

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-start justify-between gap-4 mb-3">
            <h1 className="text-3xl sm:text-4xl font-bold text-text-primary">
              Car Payment Calculator
            </h1>
            <ShareButton getShareUrl={getShareUrl} slug="auto-loan" />
          </div>
          <p className="text-text-secondary text-lg max-w-3xl">
            Estimate your monthly car payment with trade-in value, down payment, and auto loan terms.
          </p>
        </div>

        {/* Top Ad */}
        <AdSense slot="header" variant="banner" />

        {/* Main Content: Two Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Left Column: Form */}
          <div className="lg:col-span-2">
            <CalculatorForm>
              <NumberInput
                label="Vehicle Price"
                value={vehiclePrice}
                onChange={setVehiclePrice}
                min={1000}
                max={500000}
                step={500}
                prefix="$"
                showSlider
              />
              <NumberInput
                label="Down Payment"
                value={downPayment}
                onChange={setDownPayment}
                min={0}
                max={vehiclePrice}
                step={500}
                prefix="$"
                showSlider
              />
              <NumberInput
                label="Trade-In Value"
                value={tradeInValue}
                onChange={setTradeInValue}
                min={0}
                max={vehiclePrice}
                step={500}
                prefix="$"
                showSlider
              />
              <NumberInput
                label="Interest Rate (APR)"
                value={interestRate}
                onChange={setInterestRate}
                min={0}
                max={30}
                step={0.1}
                suffix="%"
                showSlider
              />
              <NumberInput
                label="Loan Term"
                value={loanTerm}
                onChange={setLoanTerm}
                min={12}
                max={96}
                step={12}
                suffix="mo"
                showSlider
              />

              {/* Quick Term Buttons */}
              <div className="mt-2">
                <div className="flex flex-wrap gap-2">
                  {LOAN_TERMS.map((term) => (
                    <button
                      key={term}
                      onClick={() => setLoanTerm(term)}
                      className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                        loanTerm === term
                          ? 'bg-accent-500 text-white'
                          : 'bg-dark-elevated border border-dark-border text-text-secondary hover:text-text-primary hover:border-accent-500/50'
                      }`}
                    >
                      {term} months
                    </button>
                  ))}
                </div>
              </div>

              <AdvancedOptions open={optionsOpen} onToggle={setOptionsOpen} summary={autoLoanOptionsSummary(options)}>
                <AutoLoanOptions options={options} onChange={setOptions} vehiclePrice={vehiclePrice} />
              </AdvancedOptions>
            </CalculatorForm>
          </div>

          {/* Right Column: Results + Ad Sidebar */}
          <div className="space-y-6">
            <div>
              <NoticeRegion
                kind="alert"
                live
                spacing="below"
                notices={result.noLoanNeeded ? [{ id: 'no-loan', text: NO_LOAN_MESSAGE }] : []}
              />
              <BalancedResultCard title="Your Auto Loan Summary" items={resultItems} />
              <NoticeRegion
                kind="status"
                live
                spacing="above"
                notices={result.negativeEquity > 0 ? [{ id: 'negative-equity', text: NEGATIVE_EQUITY_MESSAGE }] : []}
              />
            </div>
            <PriceBreakdown
              vehiclePrice={vehiclePrice}
              downPayment={downPayment}
              tradeInValue={tradeInValue}
              amountOwed={options.amountOwed}
              rebate={Math.min(options.rebate, vehiclePrice)}
              taxableFees={options.taxableFees}
              nonTaxableFees={options.nonTaxableFees}
              salesTaxRate={options.salesTaxRate}
              result={result}
            />
            <AdSense slot="sidebar" variant="sidebar" format="rectangle" />
          </div>
        </div>

        {!result.noLoanNeeded && (
          <>
            {/* Charts */}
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
              <AmortizationTable schedule={result.schedule} />
            </div>
          </>
        )}

        {/* In-Article Ad */}
        <AdSense slot="in-article" variant="in-feed" />

        {/* SEO Content */}
        <AutoLoanArticle />

        {/* FAQ Section */}
        <div className="bg-dark-surface border border-dark-border rounded-xl p-6 sm:p-8 mb-8">
          <h2 className="text-2xl font-bold text-text-primary mb-6">
            Frequently Asked Questions
          </h2>
          <div className="space-y-6">
            {FAQ_ITEMS.map((faq, index) => (
              <div key={index} className="border-b border-dark-border pb-6 last:border-0 last:pb-0">
                <h3 className="text-lg font-semibold text-text-primary mb-2">
                  {faq.question}
                </h3>
                <p className="text-text-secondary leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>

        <RelatedCalculators slug="auto-loan" />

        {/* Bottom Ad */}
        <AdSense slot="footer" variant="banner" />
      </div>
    </>
  );
}

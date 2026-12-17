'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import NumberInput from '@/components/calculator/NumberInput';
import BalancedResultCard from '@/components/calculator/BalancedResultCard';
import AdvancedOptions from '@/components/calculator/AdvancedOptions';
import OptionalNumberInput from '@/components/calculator/OptionalNumberInput';
import SegmentedControl from '@/components/calculator/SegmentedControl';
import CalculatorForm from '@/components/calculator/CalculatorForm';
import Breadcrumb from '@/components/ui/Breadcrumb';
import ShareButton from '@/components/ui/ShareButton';
import { WebApplicationJsonLd, BreadcrumbJsonLd } from '@/components/seo/JsonLd';
import AdSense from '@/components/ads/AdSense';
import RelatedCalculators from '@/components/RelatedCalculators';
import { calculateCompoundInterest } from '@/lib/calculators/compound-interest';
import { formatCurrency } from '@/lib/format';
import { SITE_URL } from '@/lib/constants';
import { buildShareUrl, getParamInteger, getParamNumber } from '@/lib/share';
import { trackCalculatorUse } from '@/lib/analytics';
import {
  DEFAULT_COMPOUND_OPTIONS,
  INFLATION_RANGE,
  compoundOptionsParams,
  compoundOptionsSummary,
  hasCustomCompoundOptions,
  parseCompoundOptions,
} from '@/lib/calculators/compound-options';
import dynamic from 'next/dynamic';

const CompoundInterestCharts = dynamic(() => import('./Charts'), {
  ssr: false,
  loading: () => (
    <div className="mt-8 space-y-8">
      <div className="bg-dark-surface border border-dark-border rounded-xl p-6">
        <div className="h-7 w-60 bg-dark-elevated rounded mb-4" />
        <div className="h-[400px] rounded-lg bg-dark-elevated/40 animate-pulse" />
      </div>
      <div className="bg-dark-surface border border-dark-border rounded-xl p-6">
        <div className="h-7 w-60 bg-dark-elevated rounded mb-4" />
        <div className="h-[350px] rounded-lg bg-dark-elevated/40 animate-pulse" />
      </div>
    </div>
  ),
});

const FREQUENCY_OPTIONS = [
  { label: 'Annually', value: 1 },
  { label: 'Semiannually', value: 2 },
  { label: 'Quarterly', value: 4 },
  { label: 'Monthly', value: 12 },
  { label: 'Daily', value: 365 },
];


// Static lump-sum growth scenarios: a $10,000 deposit at 7% compounded annually.

export default function CompoundInterestCalculator() {
  const [initialInvestment, setInitialInvestment] = useState(10000);
  const [monthlyContribution, setMonthlyContribution] = useState(500);
  const [annualRate, setAnnualRate] = useState(7);
  const [years, setYears] = useState(20);
  const [compoundFrequency, setCompoundFrequency] = useState(12);
  const [options, setOptions] = useState(DEFAULT_COMPOUND_OPTIONS);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [tracked, setTracked] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ii = getParamNumber(params, 'ii');
    const mc = getParamNumber(params, 'mc');
    const ar = getParamNumber(params, 'ar');
    const y = getParamInteger(params, 'y');
    const cf = getParamNumber(params, 'cf');
    if (ii !== null) setInitialInvestment(ii);
    if (mc !== null) setMonthlyContribution(mc);
    if (ar !== null) setAnnualRate(ar);
    if (y !== null) setYears(y);
    if (cf !== null) setCompoundFrequency(cf);
    const parsedOptions = parseCompoundOptions(params);
    setOptions(parsedOptions);
    if (hasCustomCompoundOptions(parsedOptions)) setOptionsOpen(true);
  }, []);

  const getShareUrl = useCallback(
    () => buildShareUrl('/calculator/compound-interest', {
      ii: initialInvestment, mc: monthlyContribution, ar: annualRate, y: years, cf: compoundFrequency,
      ...compoundOptionsParams(options),
    }),
    [initialInvestment, monthlyContribution, annualRate, years, compoundFrequency, options]
  );

  const result = useMemo(
    () =>
      calculateCompoundInterest({
        initialInvestment,
        monthlyContribution,
        annualRate,
        years,
        compoundFrequency,
        ...options,
      }),
    [initialInvestment, monthlyContribution, annualRate, years, compoundFrequency, options]
  );

  useEffect(() => {
    if (tracked) return;
    if (Number.isFinite(result.finalBalance) && result.finalBalance > 0) {
      trackCalculatorUse('compound-interest');
      setTracked(true);
    }
  }, [result.finalBalance, tracked]);

  const effectiveAnnualRate = result.apy.toFixed(2);
  const isApyInput = options.rateType === 'apy';

  const chartData = useMemo(
    () =>
      result.yearlyBreakdown.map((row) => ({
        year: `Year ${row.year}`,
        Contributions: Math.round(row.contributions),
        Interest: Math.round(row.interest),
        Balance: Math.round(row.balance),
      })),
    [result]
  );

  const interestPerYearData = useMemo(() => {
    return result.yearlyBreakdown.map((row, index) => {
      const prevInterest = index > 0 ? result.yearlyBreakdown[index - 1].interest : 0;
      return {
        year: `Year ${row.year}`,
        'Interest Earned': Math.round(row.interest - prevInterest),
      };
    });
  }, [result]);

  const pageUrl = `${SITE_URL}/calculator/compound-interest`;

  return (
    <>
      <WebApplicationJsonLd
        name="Compound Interest Calculator"
        description="Calculate how your investments grow over time with compound interest. See detailed projections with charts and yearly breakdowns."
        url={pageUrl}
        applicationCategory="FinanceApplication"
      />
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: SITE_URL },
          { name: 'Calculators', url: `${SITE_URL}/calculator` },
          { name: 'Compound Interest Calculator', url: pageUrl },
        ]}
      />

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <Breadcrumb
          items={[
            { label: 'Home', href: '/' },
            { label: 'Calculators', href: '/calculator' },
            { label: 'Compound Interest Calculator' },
          ]}
        />

        {/* Page Header */}
        <div className="mt-6 mb-8">
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-3xl sm:text-4xl font-bold text-text-primary">
              Compound Interest Calculator
            </h1>
            <ShareButton getShareUrl={getShareUrl} slug="compound-interest" />
          </div>
        </div>

        {/* Top Ad */}
        <AdSense slot="header" variant="banner" />

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
          {/* Left Column - Calculator Form */}
          <div className="lg:col-span-2">
            <CalculatorForm>
              <NumberInput
                label="Initial Investment"
                value={initialInvestment}
                onChange={setInitialInvestment}
                min={0}
                max={500000}
                step={1000}
                prefix="$"
                showSlider
              />

              <NumberInput
                label="Monthly Contribution"
                value={monthlyContribution}
                onChange={setMonthlyContribution}
                min={0}
                max={5000}
                step={50}
                prefix="$"
                showSlider
              />

              <NumberInput
                label={isApyInput ? 'APY' : 'Annual Interest Rate'}
                value={annualRate}
                onChange={setAnnualRate}
                min={1}
                max={20}
                step={0.1}
                suffix="%"
                showSlider
              />

              <NumberInput
                label="Investment Period"
                integer
                value={years}
                onChange={setYears}
                min={1}
                max={50}
                step={1}
                suffix="years"
                showSlider
              />

              {/* Compound Frequency Buttons */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-text-secondary mb-1.5">
                  Compound Frequency
                </label>
                {/* One column below 320px (folded Galaxy Fold cover screen), where "Semiannually" does not fit in half the width. */}
                <div className="grid grid-cols-1 min-[320px]:grid-cols-2 sm:grid-cols-3 gap-2">
                  {FREQUENCY_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => setCompoundFrequency(option.value)}
                      className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                        compoundFrequency === option.value
                          ? 'bg-accent-500 text-white'
                          : 'bg-dark-elevated border border-dark-border text-text-secondary hover:text-text-primary hover:border-accent-500/50'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <AdvancedOptions open={optionsOpen} onToggle={setOptionsOpen} summary={compoundOptionsSummary(options)}>
                <SegmentedControl
                  label="Rate Type"
                  options={[
                    { value: 'nominal', label: 'Interest rate (APR)' },
                    { value: 'apy', label: 'APY' },
                  ] as const}
                  value={options.rateType}
                  onChange={(v) => setOptions({ ...options, rateType: v })}
                  helpText={isApyInput ? 'Enter the APY your bank advertises.' : undefined}
                />
                <SegmentedControl
                  label="Contributions Made"
                  options={[
                    { value: 'start', label: 'Start of month' },
                    { value: 'end', label: 'End of month' },
                  ] as const}
                  value={options.contributionTiming}
                  onChange={(v) => setOptions({ ...options, contributionTiming: v })}
                />
                <OptionalNumberInput
                  label="Inflation Rate (optional)"
                  value={options.inflationRate}
                  onChange={(v) => setOptions({ ...options, inflationRate: v })}
                  max={INFLATION_RANGE.max}
                  suffix="%/yr"
                  helpText="Shows the final balance in today's dollars."
                />
              </AdvancedOptions>
            </CalculatorForm>
          </div>

          {/* Right Column - Results & Ad */}
          <div className="space-y-6">
            <BalancedResultCard
              title="Investment Summary"
              items={[
                {
                  label: 'Final Balance',
                  value: formatCurrency(result.finalBalance),
                  highlight: true,
                },
                {
                  label: 'Total Contributions',
                  value: formatCurrency(result.totalContributions),
                },
                {
                  label: 'Interest Earned',
                  value: formatCurrency(result.totalInterest),
                  subtext: `${((result.totalInterest / result.totalContributions) * 100).toFixed(1)}% return`,
                },
                {
                  label: 'APY',
                  value: `${effectiveAnnualRate}%`,
                  subtext: isApyInput ? `nominal rate ${result.nominalRate.toFixed(4)}%` : 'effective annual yield',
                },
                ...(result.realBalance !== null
                  ? [{
                    label: "In Today's Dollars",
                    value: formatCurrency(result.realBalance),
                    subtext: `at ${options.inflationRate}% inflation`,
                  }]
                  : []),
              ]}
            />

            <AdSense slot="sidebar" variant="sidebar" />
          </div>
        </div>

        {/* Charts Section (recharts lazy-loaded below the fold) */}
        <CompoundInterestCharts
          chartData={chartData}
          interestPerYearData={interestPerYearData}
          years={years}
        />

        {/* In-Article Ad */}
        <div className="mt-8">
          <AdSense slot="in-article" variant="in-feed" />
        </div>

        <RelatedCalculators slug="compound-interest" />

        {/* Footer Ad */}
        <div className="mt-8">
          <AdSense slot="footer" variant="banner" />
        </div>
      </div>
    </>
  );
}

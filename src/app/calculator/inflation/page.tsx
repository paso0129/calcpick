'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import NumberInput from '@/components/calculator/NumberInput';
import ResultCard from '@/components/calculator/ResultCard';
import CalculatorForm from '@/components/calculator/CalculatorForm';
import Breadcrumb from '@/components/ui/Breadcrumb';
import ShareButton from '@/components/ui/ShareButton';
import { WebApplicationJsonLd, BreadcrumbJsonLd } from '@/components/seo/JsonLd';
import AdSense from '@/components/ads/AdSense';
import RelatedCalculators from '@/components/RelatedCalculators';
import {
  calculateHistoricalInflation,
  calculateProjectedInflation,
  CPI_DATA,
} from '@/lib/calculators/inflation';
import type { InflationMode } from '@/lib/calculators/inflation';
import { formatCurrency, formatPercent } from '@/lib/format';
import { SITE_URL } from '@/lib/constants';
import { buildShareUrl, getParamInteger, getParamNumber, getParamString } from '@/lib/share';
import { trackCalculatorUse } from '@/lib/analytics';
import dynamic from 'next/dynamic';

const InflationChart = dynamic(() => import('./Charts'), {
  ssr: false,
  loading: () => (
    <div className="bg-dark-surface border border-dark-border rounded-xl p-6">
      <div className="h-6 w-64 max-w-full bg-dark-elevated rounded mb-1" />
      <div className="h-4 w-80 max-w-full bg-dark-elevated rounded mb-4" />
      <div className="h-[380px] rounded-lg bg-dark-elevated/40 animate-pulse" />
    </div>
  ),
});

const MIN_YEAR = Math.min(...Object.keys(CPI_DATA).map(Number));
const MAX_YEAR = Math.max(...Object.keys(CPI_DATA).map(Number));


export default function InflationCalculator() {
  const [mode, setMode] = useState<InflationMode>('historical');
  const [amount, setAmount] = useState(1000);
  const [fromYear, setFromYear] = useState(1990);
  const [toYear, setToYear] = useState(MAX_YEAR);
  const [projYears, setProjYears] = useState(20);
  const [annualRate, setAnnualRate] = useState(3.0);
  const [tracked, setTracked] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const m = getParamString(params, 'm');
    const a = getParamNumber(params, 'a');
    const fy = getParamInteger(params, 'fy');
    const ty = getParamInteger(params, 'ty');
    const y = getParamInteger(params, 'y');
    const r = getParamNumber(params, 'r');
    if (m === 'historical' || m === 'projection') setMode(m);
    if (a !== null) setAmount(a);
    if (fy !== null) setFromYear(fy);
    if (ty !== null) setToYear(ty);
    if (y !== null) setProjYears(y);
    if (r !== null) setAnnualRate(r);
  }, []);

  const getShareUrl = useCallback(
    () =>
      buildShareUrl('/calculator/inflation', {
        m: mode,
        a: amount,
        fy: fromYear,
        ty: toYear,
        y: projYears,
        r: annualRate,
      }),
    [mode, amount, fromYear, toYear, projYears, annualRate],
  );

  const result = useMemo(() => {
    if (mode === 'historical') {
      return calculateHistoricalInflation({ amount, fromYear, toYear });
    }
    return calculateProjectedInflation({ amount, years: projYears, annualRate });
  }, [mode, amount, fromYear, toYear, projYears, annualRate]);

  useEffect(() => {
    if (tracked) return;
    if (Number.isFinite(result.adjustedValue) && result.adjustedValue > 0) {
      trackCalculatorUse('inflation');
      setTracked(true);
    }
  }, [result.adjustedValue, tracked]);

  const chartData = useMemo(
    () =>
      result.yearlyBreakdown.map((row) => ({
        year: String(row.year),
        Value: Math.round(row.value * 100) / 100,
      })),
    [result],
  );

  // Thin out chart ticks for readability
  const tickInterval = useMemo(() => {
    const len = chartData.length;
    if (len <= 20) return 0;
    return Math.max(0, Math.floor(len / 10) - 1);
  }, [chartData.length]);

  const pageUrl = `${SITE_URL}/calculator/inflation`;

  const historicalDirection = toYear >= fromYear ? 'forward' : 'backward';
  const adjustedLabel =
    mode === 'historical'
      ? historicalDirection === 'forward'
        ? `Value in ${toYear}`
        : `Value in ${toYear} (Deflated)`
      : "Today's Purchasing Power";

  const chartTitle =
    mode === 'historical'
      ? 'Purchasing Power Over Time'
      : 'Projected Purchasing Power Erosion';
  const chartSubtitle =
    mode === 'historical'
      ? `Value of ${formatCurrency(amount)} from ${Math.min(fromYear, toYear)} to ${Math.max(fromYear, toYear)} in today's dollars`
      : `Real value of ${formatCurrency(amount)} over the next ${projYears} years at ${annualRate}% inflation`;

  return (
    <>
      <WebApplicationJsonLd
        name="Inflation Calculator"
        description="Convert past dollar amounts to today's value using US CPI data (1913–present), or project future inflation impact on your money."
        url={pageUrl}
        applicationCategory="FinanceApplication"
      />
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: SITE_URL },
          { name: 'Calculators', url: `${SITE_URL}/calculator` },
          { name: 'Inflation Calculator', url: pageUrl },
        ]}
      />

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <Breadcrumb
          items={[
            { label: 'Home', href: '/' },
            { label: 'Calculators', href: '/calculator' },
            { label: 'Inflation Calculator' },
          ]}
        />

        {/* Page Header */}
        <div className="mt-6 mb-8">
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-3xl sm:text-4xl font-bold text-text-primary">
              Inflation Calculator
            </h1>
            <ShareButton getShareUrl={getShareUrl} slug="inflation" />
          </div>
        </div>

        {/* Top Ad */}
        <AdSense slot="header" variant="banner" />

        {/* Mode Toggle */}
        <div className="mt-6 mb-4">
          <div className="inline-flex rounded-lg border border-dark-border bg-dark-elevated p-1 gap-1">
            <button
              onClick={() => setMode('historical')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                mode === 'historical'
                  ? 'bg-accent-500 text-white'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Historical (US CPI)
            </button>
            <button
              onClick={() => setMode('projection')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                mode === 'projection'
                  ? 'bg-accent-500 text-white'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Future Projection
            </button>
          </div>
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-4">
          {/* Left Column - Calculator Form */}
          <div className="lg:col-span-2">
            <CalculatorForm>
              <NumberInput
                label="Amount"
                value={amount}
                onChange={setAmount}
                min={1}
                max={10000000}
                step={100}
                prefix="$"
                showSlider
              />

              {mode === 'historical' ? (
                <>
                  <NumberInput
                    label="From Year"
                    integer
                    value={fromYear}
                    onChange={setFromYear}
                    min={MIN_YEAR}
                    max={MAX_YEAR}
                    step={1}
                    showSlider
                  />
                  <NumberInput
                    label="To Year"
                    integer
                    value={toYear}
                    onChange={setToYear}
                    min={MIN_YEAR}
                    max={MAX_YEAR}
                    step={1}
                    showSlider
                  />
                  <p className="text-xs text-text-secondary mt-1">
                    Data source: US BLS CPI-U annual averages ({MIN_YEAR}–{MAX_YEAR})
                  </p>
                </>
              ) : (
                <>
                  <NumberInput
                    label="Years into the Future"
                    integer
                    value={projYears}
                    onChange={setProjYears}
                    min={1}
                    max={100}
                    step={1}
                    suffix="years"
                    showSlider
                  />
                  <NumberInput
                    label="Annual Inflation Rate"
                    value={annualRate}
                    onChange={setAnnualRate}
                    min={0}
                    max={30}
                    step={0.1}
                    suffix="%"
                    showSlider
                  />
                </>
              )}
            </CalculatorForm>
          </div>

          {/* Right Column - Results & Ad */}
          <div className="space-y-6">
            <ResultCard
              title="Inflation Summary"
              items={[
                {
                  label: adjustedLabel,
                  value: formatCurrency(result.adjustedValue),
                  highlight: true,
                },
                {
                  label: 'Cumulative Inflation',
                  value: formatPercent(result.cumulativeInflationPct, 2),
                },
                {
                  label: 'Annualized Rate',
                  value: formatPercent(result.annualizedRatePct, 2),
                },
                ...(mode === 'projection'
                  ? [
                      {
                        label: `Future Cost in ${projYears} years`,
                        value: formatCurrency(
                          amount * Math.pow(1 + annualRate / 100, projYears),
                        ),
                        subtext: 'Same purchasing power as today',
                      },
                    ]
                  : []),
              ]}
            />

            <AdSense slot="sidebar" variant="sidebar" />
          </div>
        </div>

        {/* Chart Section (recharts lazy-loaded below the fold) */}
        <div className="mt-8">
          <InflationChart
            title={chartTitle}
            subtitle={chartSubtitle}
            chartData={chartData}
            tickInterval={tickInterval}
          />
        </div>

        {/* In-Article Ad */}
        <div className="mt-8">
          <AdSense slot="in-article" variant="in-feed" />
        </div>

        <RelatedCalculators slug="inflation" />

        {/* Footer Ad */}
        <div className="mt-8">
          <AdSense slot="footer" variant="banner" />
        </div>
      </div>
    </>
  );
}

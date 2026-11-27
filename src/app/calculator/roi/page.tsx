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
import { calculateROI } from '@/lib/calculators/roi';
import { formatCurrency, formatPercent } from '@/lib/format';
import { SITE_URL } from '@/lib/constants';
import { buildShareUrl, getParamNumber } from '@/lib/share';
import { trackCalculatorUse } from '@/lib/analytics';
import dynamic from 'next/dynamic';

const ROICharts = dynamic(() => import('./Charts'), {
  ssr: false,
  loading: () => (
    <div className="mt-8 space-y-8">
      <div className="bg-dark-surface border border-dark-border rounded-xl p-6">
        <div className="h-7 w-56 bg-dark-elevated rounded mb-4" />
        <div className="h-[380px] rounded-lg bg-dark-elevated/40 animate-pulse" />
      </div>
      <div className="bg-dark-surface border border-dark-border rounded-xl p-6">
        <div className="h-7 w-44 bg-dark-elevated rounded mb-4" />
        <div className="h-[280px] rounded-lg bg-dark-elevated/40 animate-pulse" />
      </div>
    </div>
  ),
});


export default function ROICalculator() {
  const [initialInvestment, setInitialInvestment] = useState(10000);
  const [finalValue, setFinalValue] = useState(15000);
  const [years, setYears] = useState(5);
  const [additionalCosts, setAdditionalCosts] = useState(0);
  const [tracked, setTracked] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ii = getParamNumber(params, 'ii');
    const fv = getParamNumber(params, 'fv');
    const y = getParamNumber(params, 'y');
    const c = getParamNumber(params, 'c');
    if (ii !== null) setInitialInvestment(ii);
    if (fv !== null) setFinalValue(fv);
    if (y !== null) setYears(y);
    if (c !== null) setAdditionalCosts(c);
  }, []);

  const getShareUrl = useCallback(
    () =>
      buildShareUrl('/calculator/roi', {
        ii: initialInvestment,
        fv: finalValue,
        y: years,
        c: additionalCosts,
      }),
    [initialInvestment, finalValue, years, additionalCosts],
  );

  const result = useMemo(
    () =>
      calculateROI({
        initialInvestment,
        finalValue,
        years,
        additionalCosts,
      }),
    [initialInvestment, finalValue, years, additionalCosts],
  );

  useEffect(() => {
    if (tracked) return;
    if (Number.isFinite(result.netProfit) && initialInvestment > 0) {
      trackCalculatorUse('roi');
      setTracked(true);
    }
  }, [result.netProfit, initialInvestment, tracked]);

  const isProfit = result.netProfit >= 0;

  const chartData = useMemo(
    () =>
      result.yearlyBreakdown.map((row) => ({
        year: `Year ${row.year}`,
        Value: Math.round(row.value),
        'Cumulative Return': parseFloat(row.cumulativeReturn.toFixed(2)),
      })),
    [result],
  );

  const barData = useMemo(
    () => [
      {
        name: 'Investment',
        Initial: Math.round(initialInvestment),
        'Net Profit': isProfit ? Math.round(result.netProfit) : 0,
        Loss: !isProfit ? Math.round(result.netProfit) : 0,
      },
    ],
    [initialInvestment, result.netProfit, isProfit],
  );

  const pageUrl = `${SITE_URL}/calculator/roi`;

  return (
    <>
      <WebApplicationJsonLd
        name="ROI Calculator"
        description="Calculate total return, net profit, and annualized return (CAGR) for any investment. Visualize growth year by year."
        url={pageUrl}
        applicationCategory="FinanceApplication"
      />
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: SITE_URL },
          { name: 'Calculators', url: `${SITE_URL}/calculator` },
          { name: 'ROI Calculator', url: pageUrl },
        ]}
      />

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <Breadcrumb
          items={[
            { label: 'Home', href: '/' },
            { label: 'Calculators', href: '/calculator' },
            { label: 'ROI Calculator' },
          ]}
        />

        {/* Page Header */}
        <div className="mt-6 mb-8">
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-3xl sm:text-4xl font-bold text-text-primary">
              ROI Calculator
            </h1>
            <ShareButton getShareUrl={getShareUrl} slug="roi" />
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
                min={1}
                max={10000000}
                step={1000}
                prefix="$"
                showSlider
              />

              <NumberInput
                label="Final Value"
                value={finalValue}
                onChange={setFinalValue}
                min={0}
                max={10000000}
                step={1000}
                prefix="$"
                showSlider
              />

              <NumberInput
                label="Holding Period"
                value={years}
                onChange={setYears}
                min={1}
                max={50}
                step={1}
                suffix="years"
                showSlider
              />

              <NumberInput
                label="Additional Costs (fees, taxes, etc.)"
                value={additionalCosts}
                onChange={setAdditionalCosts}
                min={0}
                max={1000000}
                step={100}
                prefix="$"
                showSlider
              />
            </CalculatorForm>
          </div>

          {/* Right Column - Results & Ad */}
          <div className="space-y-6">
            <ResultCard
              title="Investment Summary"
              items={[
                {
                  label: 'Net Profit / Loss',
                  value: formatCurrency(result.netProfit),
                  highlight: true,
                },
                {
                  label: 'Total Return',
                  value: formatPercent(result.totalReturnPct),
                },
                {
                  label: 'Annualized Return (CAGR)',
                  value: formatPercent(result.annualizedReturnPct),
                  subtext: `over ${years} year${years !== 1 ? 's' : ''}`,
                },
                {
                  label: 'Final Value',
                  value: formatCurrency(finalValue - Math.max(0, additionalCosts)),
                },
              ]}
            />

            <AdSense slot="sidebar" variant="sidebar" />
          </div>
        </div>

        {/* Charts Section (recharts lazy-loaded below the fold) */}
        {result.yearlyBreakdown.length > 0 && (
          <ROICharts
            chartData={chartData}
            barData={barData}
            isProfit={isProfit}
            initialInvestment={initialInvestment}
            years={years}
          />
        )}

        {/* In-Article Ad */}
        <div className="mt-8">
          <AdSense slot="in-article" variant="in-feed" />
        </div>

        <RelatedCalculators slug="roi" />

        {/* Footer Ad */}
        <div className="mt-8">
          <AdSense slot="footer" variant="banner" />
        </div>
      </div>
    </>
  );
}

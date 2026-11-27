'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import ResultCard from '@/components/calculator/ResultCard';
import NoticeRegion from '@/components/calculator/NoticeRegion';
import { unpaidDebtMessage } from './unpaid-message';
import { buildComparisonItems, buildDebtResultItems, comparisonFootnote } from './results';
import { clampToRange } from '@/lib/calculators/option-params';
import { DEBT_RANGES, MAX_DEBTS, canAddDebt, clampDebtField, debtsFromShare } from './share-debts';
import ComparisonPanel from '@/components/calculator/ComparisonPanel';
import Breadcrumb from '@/components/ui/Breadcrumb';
import ShareButton from '@/components/ui/ShareButton';
import { WebApplicationJsonLd, BreadcrumbJsonLd } from '@/components/seo/JsonLd';
import AdSense from '@/components/ads/AdSense';
import RelatedCalculators from '@/components/RelatedCalculators';
import { calculateDebtPayoff } from '@/lib/calculators/debt-payoff';
import { formatCurrency } from '@/lib/format';
import { SITE_URL } from '@/lib/constants';
import { DebtItem } from '@/types/calculator';
import { buildShareUrl, getParamNumber, getParamString, getParamJson } from '@/lib/share';
import { trackCalculatorUse } from '@/lib/analytics';
import dynamic from 'next/dynamic';

const DebtPayoffChart = dynamic(() => import('./Charts'), {
  ssr: false,
  loading: () => (
    <div className="bg-dark-surface border border-dark-border rounded-xl p-6 mb-8">
      <div className="h-7 w-64 bg-dark-elevated rounded mb-4" />
      <div className="h-80 rounded-lg bg-dark-elevated/40 animate-pulse" />
    </div>
  ),
});


const BREADCRUMB_ITEMS = [
  { label: 'Home', href: '/' },
  { label: 'Calculators', href: '/calculator' },
  { label: 'Debt Avalanche Calculator' },
];

const BREADCRUMB_JSON_LD_ITEMS = [
  { name: 'Home', url: SITE_URL },
  { name: 'Calculators', url: `${SITE_URL}/calculator` },
  { name: 'Debt Avalanche Calculator', url: `${SITE_URL}/calculator/debt-payoff` },
];

let nextId = 3;

export default function DebtPayoffCalculatorPage() {
  const [debts, setDebts] = useState<DebtItem[]>([
    { id: '1', name: 'Credit Card', balance: 5000, rate: 18.99, minPayment: 100 },
    { id: '2', name: 'Personal Loan', balance: 10000, rate: 8.5, minPayment: 250 },
  ]);
  const [extraPayment, setExtraPayment] = useState(200);
  const [strategy, setStrategy] = useState<'avalanche' | 'snowball'>('avalanche');
  const [tracked, setTracked] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ep = getParamNumber(params, 'ep');
    const s = getParamString(params, 's');
    const d = getParamJson<unknown>(params, 'debts');
    if (ep !== null) setExtraPayment(clampToRange(ep, DEBT_RANGES.extraPayment));
    if (s === 'avalanche' || s === 'snowball') setStrategy(s);
    if (d && Array.isArray(d) && d.length > 0) {
      const loaded = debtsFromShare(d);
      setDebts(loaded);
      nextId = loaded.length + 1;
    }
  }, []);

  const getShareUrl = useCallback(() => {
    const compactDebts = debts.map((d) => ({ n: d.name, b: d.balance, r: d.rate, m: d.minPayment }));
    return buildShareUrl('/calculator/debt-payoff', {
      debts: JSON.stringify(compactDebts),
      ep: extraPayment,
      s: strategy,
    });
  }, [debts, extraPayment, strategy]);

  const avalancheResult = useMemo(() => {
    if (debts.length === 0) return null;
    return calculateDebtPayoff(debts, extraPayment, 'avalanche');
  }, [debts, extraPayment]);

  const snowballResult = useMemo(() => {
    if (debts.length === 0) return null;
    return calculateDebtPayoff(debts, extraPayment, 'snowball');
  }, [debts, extraPayment]);

  const selectedResult = strategy === 'avalanche' ? avalancheResult : snowballResult;
  const otherResult = strategy === 'avalanche' ? snowballResult : avalancheResult;
  const unpaidNotices = (selectedResult?.unpaidDebts ?? []).map((debt) => ({
    id: debt.id,
    text: unpaidDebtMessage(debt, extraPayment > 0),
  }));

  useEffect(() => {
    if (tracked) return;
    if (
      selectedResult &&
      Number.isFinite(selectedResult.totalInterest) &&
      selectedResult.payoffMonths > 0
    ) {
      trackCalculatorUse('debt-payoff');
      setTracked(true);
    }
  }, [selectedResult, tracked]);

  const updateDebt = (id: string, field: keyof DebtItem, value: string | number) => {
    setDebts((prev) =>
      prev.map((d) => (d.id === id ? { ...d, [field]: value } : d))
    );
  };

  const removeDebt = (id: string) => {
    setDebts((prev) => prev.filter((d) => d.id !== id));
  };

  const addDebt = () => {
    setDebts((prev) => (canAddDebt(prev.length)
      ? [...prev, { id: String(nextId++), name: '', balance: 0, rate: 0, minPayment: 0 }]
      : prev));
  };

  // Build chart data: total remaining balance per month for both strategies
  const chartData = useMemo(() => {
    if (!avalancheResult || !snowballResult) return [];

    const maxMonths = Math.max(
      avalancheResult.schedule.length,
      snowballResult.schedule.length
    );

    const totalBalance = debts.reduce((sum, d) => sum + d.balance, 0);

    const data = [{ month: 0, avalanche: totalBalance, snowball: totalBalance }];

    for (let i = 0; i < maxMonths; i++) {
      const avalancheMonth = avalancheResult.schedule[i];
      const snowballMonth = snowballResult.schedule[i];

      const avalancheBalance = avalancheMonth
        ? avalancheMonth.debts.reduce((sum, d) => sum + d.balance, 0)
        : 0;
      const snowballBalance = snowballMonth
        ? snowballMonth.debts.reduce((sum, d) => sum + d.balance, 0)
        : 0;

      data.push({
        month: i + 1,
        avalanche: Math.max(0, Math.round(avalancheBalance * 100) / 100),
        snowball: Math.max(0, Math.round(snowballBalance * 100) / 100),
      });
    }

    return data;
  }, [avalancheResult, snowballResult, debts]);

  // Comparison items
  const comparisonItems = useMemo(() => {
    if (!avalancheResult || !snowballResult) return [];
    return buildComparisonItems(snowballResult, avalancheResult);
  }, [avalancheResult, snowballResult]);

  const comparisonNote = avalancheResult && snowballResult ? comparisonFootnote(snowballResult, avalancheResult) : null;

  // Selected strategy result card items
  const resultItems = useMemo(() => {
    if (!selectedResult || !otherResult) return [];
    return buildDebtResultItems(selectedResult, otherResult, {
      totalMinPayments: debts.reduce((sum, d) => sum + d.minPayment, 0),
      extraPayment,
      otherLabel: strategy === 'avalanche' ? 'snowball' : 'avalanche',
    });
  }, [selectedResult, otherResult, debts, extraPayment, strategy]);

  return (
    <>
      <WebApplicationJsonLd
        name="Debt Avalanche & Snowball Calculator"
        description="Free debt payoff calculator. Compare debt avalanche vs snowball methods with extra payments. See exactly when you will be debt-free and how much total interest you save."
        url={`${SITE_URL}/calculator/debt-payoff`}
        applicationCategory="FinanceApplication"
      />
      <BreadcrumbJsonLd items={BREADCRUMB_JSON_LD_ITEMS} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <div className="mb-6">
          <Breadcrumb items={BREADCRUMB_ITEMS} />
        </div>

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-3xl sm:text-4xl font-bold text-text-primary">
              Debt Avalanche Calculator
            </h1>
            <ShareButton getShareUrl={getShareUrl} slug="debt-payoff" />
          </div>
        </div>

        {/* Top Ad */}
        <AdSense slot="header" variant="banner" />

        {/* Debt Entry Cards */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-text-primary mb-4">Your Debts</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {debts.map((debt) => (
              <div
                key={debt.id}
                className="bg-dark-elevated border border-dark-border rounded-lg p-4 relative"
              >
                {/* Delete Button */}
                {debts.length > 1 && (
                  <button
                    onClick={() => removeDebt(debt.id)}
                    className="absolute top-3 right-3 w-7 h-7 flex items-center justify-center rounded-md text-text-tertiary hover:text-red-400 hover:bg-red-500/10 transition-colors"
                    aria-label={`Remove ${debt.name || 'debt'}`}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}

                {/* Debt Name */}
                <div className="mb-3 pr-8">
                  <label className="block text-xs font-medium text-text-tertiary uppercase tracking-wider mb-1">
                    Debt Name
                  </label>
                  <input
                    type="text"
                    value={debt.name}
                    onChange={(e) => updateDebt(debt.id, 'name', e.target.value)}
                    placeholder="e.g., Credit Card, Car Loan"
                    className="w-full bg-dark-elevated border border-dark-border rounded-lg px-3 py-2 text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent-500"
                  />
                </div>

                {/* Balance, Rate, Min Payment */}
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-text-tertiary uppercase tracking-wider mb-1">
                      Balance
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary text-sm">$</span>
                      <input
                        type="number"
                        value={debt.balance || ''}
                        max={DEBT_RANGES.balance.max}
                        onChange={(e) =>
                          updateDebt(debt.id, 'balance', clampDebtField('balance', parseFloat(e.target.value) || 0))
                        }
                        placeholder="0"
                        min={0}
                        className="w-full bg-dark-elevated border border-dark-border rounded-lg pl-7 pr-3 py-2 text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-text-tertiary uppercase tracking-wider mb-1">
                      Rate
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        value={debt.rate || ''}
                        onChange={(e) =>
                          updateDebt(debt.id, 'rate', clampDebtField('rate', parseFloat(e.target.value) || 0))
                        }
                        placeholder="0"
                        min={0}
                        max={DEBT_RANGES.rate.max}
                        step={0.01}
                        className="w-full bg-dark-elevated border border-dark-border rounded-lg px-3 py-2 pr-7 text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent-500"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-text-tertiary text-sm">%</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-text-tertiary uppercase tracking-wider mb-1">
                      Min. Payment
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary text-sm">$</span>
                      <input
                        type="number"
                        value={debt.minPayment || ''}
                        max={DEBT_RANGES.minPayment.max}
                        onChange={(e) =>
                          updateDebt(debt.id, 'minPayment', clampDebtField('minPayment', parseFloat(e.target.value) || 0))
                        }
                        placeholder="0"
                        min={0}
                        className="w-full bg-dark-elevated border border-dark-border rounded-lg pl-7 pr-3 py-2 text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent-500"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Add Debt Button */}
          <button
            onClick={addDebt}
            disabled={!canAddDebt(debts.length)}
            className="mt-4 w-full py-3 border-2 border-dashed border-dark-border rounded-lg text-text-secondary hover:text-accent-500 hover:border-accent-500/50 transition-colors text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:text-text-secondary disabled:hover:border-dark-border"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            {canAddDebt(debts.length) ? 'Add Debt' : `Up to ${MAX_DEBTS} debts`}
          </button>
        </div>

        {/* Extra Payment + Strategy Toggle */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Extra Monthly Payment */}
          <div className="bg-dark-surface border border-dark-border rounded-xl p-6">
            <h3 className="text-lg font-semibold text-text-primary mb-4">
              Extra Monthly Payment
            </h3>
            <div className="flex items-center gap-4 mb-3">
              <span className="text-3xl font-bold text-accent-500">
                {formatCurrency(extraPayment)}
              </span>
              <span className="text-text-tertiary text-sm">/ month</span>
            </div>
            <input
              type="range"
              min={0}
              max={2000}
              step={25}
              value={extraPayment}
              onChange={(e) => setExtraPayment(Number(e.target.value))}
              className="w-full h-2 bg-dark-elevated rounded-lg appearance-none cursor-pointer accent-accent-500"
            />
            <div className="flex justify-between text-xs text-text-tertiary mt-1">
              <span>$0</span>
              <span>$500</span>
              <span>$1,000</span>
              <span>$1,500</span>
              <span>$2,000</span>
            </div>
          </div>

          {/* Strategy Toggle */}
          <div className="bg-dark-surface border border-dark-border rounded-xl p-6">
            <h3 className="text-lg font-semibold text-text-primary mb-4">
              Payoff Strategy
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setStrategy('avalanche')}
                className={`p-4 rounded-lg border-2 transition-all text-left active:scale-95 ${
                  strategy === 'avalanche'
                    ? 'border-accent-500 bg-accent-500/10'
                    : 'border-dark-border hover:border-accent-500/50'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">&#9650;</span>
                  <span
                    className={`font-semibold ${
                      strategy === 'avalanche' ? 'text-accent-500' : 'text-text-primary'
                    }`}
                  >
                    Avalanche
                  </span>
                </div>
                <p className="text-text-tertiary text-xs">Highest rate first</p>
              </button>
              <button
                onClick={() => setStrategy('snowball')}
                className={`p-4 rounded-lg border-2 transition-all text-left active:scale-95 ${
                  strategy === 'snowball'
                    ? 'border-accent-500 bg-accent-500/10'
                    : 'border-dark-border hover:border-accent-500/50'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">&#9679;</span>
                  <span
                    className={`font-semibold ${
                      strategy === 'snowball' ? 'text-accent-500' : 'text-text-primary'
                    }`}
                  >
                    Snowball
                  </span>
                </div>
                <p className="text-text-tertiary text-xs">Smallest balance first</p>
              </button>
            </div>
          </div>
        </div>

        {/* Results Section */}
        {avalancheResult && snowballResult && (
          <>
            {/* Comparison Panel */}
            <div className="mb-8">
              <ComparisonPanel
                title="Snowball vs Avalanche Comparison"
                headers={['Snowball', 'Avalanche']}
                items={comparisonItems}
              />
              {comparisonNote && <p className="text-xs text-text-tertiary mt-2">{comparisonNote}</p>}
            </div>

            <NoticeRegion kind="alert" live spacing="below" notices={unpaidNotices} />

            {/* Selected Strategy Result Card */}
            <div className="mb-8">
              <ResultCard
                title={`${strategy === 'avalanche' ? 'Avalanche' : 'Snowball'} Strategy Summary`}
                items={resultItems}
              />
            </div>

            {/* Ad */}
            <AdSense slot="sidebar" variant="sidebar" format="rectangle" />

            {/* Chart (recharts lazy-loaded below the fold) */}
            <DebtPayoffChart chartData={chartData} />
          </>
        )}

        {/* In-Article Ad */}
        <AdSense slot="in-article" variant="in-feed" />

        <RelatedCalculators slug="debt-payoff" />

        {/* Bottom Ad */}
        <AdSense slot="footer" variant="banner" />
      </div>
    </>
  );
}

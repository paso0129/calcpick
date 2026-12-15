'use client';

import { useState, useMemo, useEffect, useCallback, useId } from 'react';
import ResultCard from '@/components/calculator/ResultCard';
import AdvancedOptions from '@/components/calculator/AdvancedOptions';
import NumberInput from '@/components/calculator/NumberInput';
import Breadcrumb from '@/components/ui/Breadcrumb';
import ShareButton from '@/components/ui/ShareButton';
import { WebApplicationJsonLd, BreadcrumbJsonLd } from '@/components/seo/JsonLd';
import AdSense from '@/components/ads/AdSense';
import RelatedCalculators from '@/components/RelatedCalculators';
import { formatCurrency } from '@/lib/format';
import { SITE_URL } from '@/lib/constants';
import { buildShareUrl, getParamNumber } from '@/lib/share';
import { trackCalculatorUse } from '@/lib/analytics';
import {
  calculateTip,
  DEFAULT_TIP_OPTIONS,
  MAX_SPLIT,
  MAX_TAX,
  parseSplitCount,
  parseTipOptions,
  tipOptionsParams,
} from '@/lib/calculators/tip';

/** Preset buttons: the four most-used tips, one row at every width. Other values go through the slider or input. */
const TIP_BUTTONS = [15, 18, 20, 25];
/** Default tip: Toast 2026 Q3 full-service average 19.2%, common guideline 20%. */
const DEFAULT_TIP_PERCENT = 20;
/** Rows of the Quick Tip Reference table. */
const REFERENCE_PERCENTS = [10, 15, 18, 20, 25];

/** 18.75 → "18.8", 20 → "20" */
const formatTipPercent = (value: number): string => String(Number(value.toFixed(1)));

const BREADCRUMB_ITEMS = [
  { label: 'Home', href: '/' },
  { label: 'Calculators', href: '/calculator' },
  { label: 'Tip Calculator' },
];

const BREADCRUMB_JSON_LD_ITEMS = [
  { name: 'Home', url: SITE_URL },
  { name: 'Calculators', url: `${SITE_URL}/calculator` },
  { name: 'Tip Calculator', url: `${SITE_URL}/calculator/tip` },
];

export default function TipCalculatorPage() {
  const [billAmount, setBillAmount] = useState(85);
  const [tipPercent, setTipPercent] = useState(DEFAULT_TIP_PERCENT);
  const [splitCount, setSplitCount] = useState(1);
  const [options, setOptions] = useState(DEFAULT_TIP_OPTIONS);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const roundUpLabelId = useId();
  const [tracked, setTracked] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const b = getParamNumber(params, 'b');
    const t = getParamNumber(params, 't');
    const s = parseSplitCount(params);
    if (b !== null) setBillAmount(b);
    if (t !== null) setTipPercent(t);
    if (s !== null) setSplitCount(s);
    const parsedOptions = parseTipOptions(params);
    setOptions(parsedOptions);
    if (parsedOptions.tax > 0) setOptionsOpen(true);
  }, []);

  const getShareUrl = useCallback(
    () => buildShareUrl('/calculator/tip', {
      b: billAmount, t: tipPercent, s: splitCount, ...tipOptionsParams(options),
    }),
    [billAmount, tipPercent, splitCount, options]
  );

  const tipFor = useCallback(
    (percent: number) => calculateTip({
      bill: billAmount, tipPercent: percent, split: splitCount, tax: options.tax, roundUp: options.roundUp,
    }),
    [billAmount, splitCount, options]
  );
  const result = useMemo(() => tipFor(tipPercent), [tipFor, tipPercent]);
  const isSplit = splitCount > 1;

  useEffect(() => {
    if (tracked) return;
    if (Number.isFinite(result.tip) && billAmount > 0 && result.tip > 0) {
      trackCalculatorUse('tip');
      setTracked(true);
    }
  }, [result.tip, billAmount, tracked]);

  const tipBaseText = `${formatCurrency(result.tipBase)}${options.tax > 0 ? ' before tax' : ''}`;
  const resultItems = [
    {
      label: 'Tip Amount',
      value: formatCurrency(result.tip),
      highlight: true,
      // No tip base (tax ≥ bill): a percent would be meaningless, so leave it out.
      subtext: result.effectivePercent === null
        ? undefined
        : `${formatTipPercent(result.effectivePercent)}% of ${tipBaseText}`,
    },
    {
      label: 'Total',
      value: formatCurrency(result.total),
      subtext: 'Bill + Tip',
    },
    // ponytail: per-person cards only when splitting; with 1 person they repeat Tip and Total.
    ...(isSplit
      ? [
          {
            label: 'Per Person',
            value: formatCurrency(result.perPerson),
            highlight: true,
            subtext: result.isRoundedUp ? `Rounded up · ${splitCount} ways` : `Split ${splitCount} ways`,
          },
          {
            label: 'Tip Per Person',
            value: formatCurrency(result.tipPerPerson),
            subtext: `${splitCount} people`,
          },
        ]
      : []),
  ];

  return (
    <>
      <WebApplicationJsonLd
        name="Tip Calculator"
        description="Quickly calculate how much to tip and split the bill. Simple, fast, and free tip calculator for restaurants, delivery, and services."
        url={`${SITE_URL}/calculator/tip`}
        applicationCategory="UtilitiesApplication"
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
              Tip Calculator
            </h1>
            <ShareButton getShareUrl={getShareUrl} slug="tip" />
          </div>
        </div>

        {/* Top Ad */}
        <AdSense slot="header" variant="banner" />

        {/* Calculator */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Left: Inputs */}
          <div className="space-y-6">
            {/* Bill Amount */}
            <div className="bg-dark-surface border border-dark-border rounded-xl p-6">
              <label className="block text-sm font-medium text-text-tertiary uppercase tracking-wider mb-3">
                Bill Amount
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-tertiary text-xl">$</span>
                <input
                  type="number"
                  value={billAmount || ''}
                  onChange={(e) => setBillAmount(parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                  min={0}
                  step={0.01}
                  className="w-full bg-dark-elevated border border-dark-border rounded-lg pl-10 pr-4 py-4 text-2xl font-bold text-text-primary focus:outline-none focus:ring-2 focus:ring-accent-500"
                />
              </div>
              <AdvancedOptions
                open={optionsOpen}
                onToggle={setOptionsOpen}
                summary={options.tax > 0 ? `Tax ${formatCurrency(options.tax)}` : ''}
              >
                <NumberInput
                  label="Tax"
                  value={options.tax}
                  onChange={(tax) => setOptions((o) => ({ ...o, tax }))}
                  min={0}
                  max={MAX_TAX}
                  step={0.01}
                  prefix="$"
                  helpText="Tip is calculated before tax."
                />
              </AdvancedOptions>
            </div>

            {/* Tip Percentage */}
            <div className="bg-dark-surface border border-dark-border rounded-xl p-6">
              <label className="block text-sm font-medium text-text-tertiary uppercase tracking-wider mb-3">
                Tip Percentage
              </label>
              <div className="grid grid-cols-4 gap-2 mb-4">
                {TIP_BUTTONS.map((pct) => (
                  <button
                    key={pct}
                    onClick={() => setTipPercent(pct)}
                    className={`px-1 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap transition-all ${
                      tipPercent === pct
                        ? 'bg-accent-500 text-white'
                        : 'bg-dark-elevated border border-dark-border text-text-secondary hover:border-accent-500/50'
                    }`}
                  >
                    {pct}%
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-4 max-[319px]:gap-2">
                <input
                  type="range"
                  min={0}
                  max={50}
                  step={1}
                  value={tipPercent}
                  onChange={(e) => setTipPercent(Number(e.target.value))}
                  className="flex-1 max-[319px]:min-w-0 h-2 bg-dark-elevated rounded-lg appearance-none cursor-pointer accent-accent-500"
                />
                <div className="relative w-20 shrink-0">
                  <input
                    type="number"
                    value={tipPercent}
                    onChange={(e) => setTipPercent(Math.min(100, Math.max(0, Number(e.target.value) || 0)))}
                    min={0}
                    max={100}
                    className="w-full bg-dark-elevated border border-dark-border rounded-lg px-3 py-2 pr-7 text-text-primary text-sm text-center focus:outline-none focus:ring-2 focus:ring-accent-500"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-text-tertiary text-sm">%</span>
                </div>
              </div>
            </div>

            {/* Split */}
            <div className="bg-dark-surface border border-dark-border rounded-xl p-6">
              <label className="block text-sm font-medium text-text-tertiary uppercase tracking-wider mb-3">
                Split Between
              </label>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setSplitCount((c) => Math.max(1, c - 1))}
                  className="w-12 h-12 rounded-lg bg-dark-elevated border border-dark-border text-text-primary text-xl font-bold hover:border-accent-500/50 transition-colors"
                >
                  -
                </button>
                <span className="text-3xl font-bold text-text-primary w-16 text-center">
                  {splitCount}
                </span>
                <button
                  onClick={() => setSplitCount((c) => Math.min(MAX_SPLIT, c + 1))}
                  className="w-12 h-12 rounded-lg bg-dark-elevated border border-dark-border text-text-primary text-xl font-bold hover:border-accent-500/50 transition-colors"
                >
                  +
                </button>
                <span className="text-text-tertiary text-sm">
                  {splitCount === 1 ? 'person' : 'people'}
                </span>
              </div>
              {isSplit && (
                <div className="mt-4 flex items-center justify-between gap-3">
                  <span id={roundUpLabelId} className="text-sm text-text-secondary">
                    Round up per person
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={options.roundUp}
                    aria-labelledby={roundUpLabelId}
                    onClick={() => setOptions((o) => ({ ...o, roundUp: !o.roundUp }))}
                    className={`w-11 h-6 shrink-0 rounded-full relative transition-colors ${
                      options.roundUp ? 'bg-accent-500' : 'bg-dark-border'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 w-5 h-5 bg-white rounded-full ${
                        options.roundUp ? 'right-0.5' : 'left-0.5'
                      }`}
                    />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right: Results */}
          <div>
            <ResultCard
              title="Tip Summary"
              items={resultItems}
            />

            {/* Quick Reference Table */}
            <div className="mt-6 bg-dark-surface border border-dark-border rounded-xl p-6">
              <h3 className="text-lg font-semibold text-text-primary mb-4">
                Quick Tip Reference
              </h3>
              <table className="w-full text-sm max-[319px]:text-xs">
                <thead>
                  <tr className="border-b border-dark-border">
                    <th className="text-left text-text-tertiary font-medium py-2">Tip %</th>
                    <th className="text-right text-text-tertiary font-medium py-2 max-[319px]:pl-2">Tip</th>
                    <th className="text-right text-text-tertiary font-medium py-2 max-[319px]:pl-2">Total</th>
                    {isSplit && (
                      <th className="text-right text-text-tertiary font-medium py-2 max-[319px]:pl-2">Per Person</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {REFERENCE_PERCENTS.map((pct) => {
                    const row = tipFor(pct);
                    const isActive = pct === tipPercent;
                    return (
                      <tr
                        key={pct}
                        className={`border-b border-dark-border last:border-0 cursor-pointer transition-colors ${
                          isActive ? 'bg-accent-500/10' : 'hover:bg-dark-elevated'
                        }`}
                        onClick={() => setTipPercent(pct)}
                      >
                        <td className={`py-2.5 font-medium ${isActive ? 'text-accent-500' : 'text-text-primary'}`}>
                          {pct}%
                        </td>
                        <td className={`py-2.5 text-right max-[319px]:pl-2 ${isActive ? 'text-accent-500' : 'text-text-secondary'}`}>
                          {formatCurrency(row.tip)}
                        </td>
                        <td className={`py-2.5 text-right max-[319px]:pl-2 ${isActive ? 'text-accent-500 font-semibold' : 'text-text-secondary'}`}>
                          {formatCurrency(row.total)}
                        </td>
                        {isSplit && (
                          <td className={`py-2.5 text-right max-[319px]:pl-2 ${isActive ? 'text-accent-500' : 'text-text-secondary'}`}>
                            {formatCurrency(row.perPerson)}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="mt-6">
              <AdSense slot="sidebar" variant="sidebar" format="rectangle" />
            </div>
          </div>
        </div>

        <RelatedCalculators slug="tip" />

        {/* Bottom Ad */}
        <AdSense slot="footer" variant="banner" />
      </div>
    </>
  );
}

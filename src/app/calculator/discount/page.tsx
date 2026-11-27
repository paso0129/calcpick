'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import Breadcrumb from '@/components/ui/Breadcrumb';
import ShareButton from '@/components/ui/ShareButton';
import { WebApplicationJsonLd, BreadcrumbJsonLd } from '@/components/seo/JsonLd';
import AdSense from '@/components/ads/AdSense';
import RelatedCalculators from '@/components/RelatedCalculators';
import { formatCurrency } from '@/lib/format';
import { SITE_URL } from '@/lib/constants';
import { buildShareUrl, getParamNumber } from '@/lib/share';
import { trackCalculatorUse } from '@/lib/analytics';

const DISCOUNT_PRESETS = [10, 15, 20, 25, 30, 50];


const BREADCRUMB_ITEMS = [
  { label: 'Home', href: '/' },
  { label: 'Calculators', href: '/calculator' },
  { label: 'Discount Calculator' },
];

const BREADCRUMB_JSON_LD_ITEMS = [
  { name: 'Home', url: SITE_URL },
  { name: 'Calculators', url: `${SITE_URL}/calculator` },
  { name: 'Discount Calculator', url: `${SITE_URL}/calculator/discount` },
];

export default function DiscountCalculatorPage() {
  const [originalPrice, setOriginalPrice] = useState(80);
  const [discountPercent, setDiscountPercent] = useState(25);
  const [taxPercent, setTaxPercent] = useState(0);
  const [tracked, setTracked] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const p = getParamNumber(params, 'p');
    const d = getParamNumber(params, 'd');
    const t = getParamNumber(params, 't');
    if (p !== null) setOriginalPrice(p);
    if (d !== null) setDiscountPercent(d);
    if (t !== null) setTaxPercent(t);
  }, []);

  const getShareUrl = useCallback(
    () => buildShareUrl('/calculator/discount', { p: originalPrice, d: discountPercent, t: taxPercent }),
    [originalPrice, discountPercent, taxPercent],
  );

  const result = useMemo(() => {
    const savings = originalPrice * (discountPercent / 100);
    const salePrice = originalPrice - savings;
    const tax = salePrice * (taxPercent / 100);
    const finalPrice = salePrice + tax;
    return { savings, salePrice, tax, finalPrice };
  }, [originalPrice, discountPercent, taxPercent]);

  useEffect(() => {
    if (tracked) return;
    if (
      Number.isFinite(result.finalPrice) &&
      originalPrice > 0 &&
      result.savings > 0
    ) {
      trackCalculatorUse('discount');
      setTracked(true);
    }
  }, [result.finalPrice, result.savings, originalPrice, tracked]);

  return (
    <>
      <WebApplicationJsonLd
        name="Discount Calculator"
        description="Free discount calculator. Find the final sale price after percent off and optional sales tax."
        url={`${SITE_URL}/calculator/discount`}
        applicationCategory="UtilitiesApplication"
      />
      <BreadcrumbJsonLd items={BREADCRUMB_JSON_LD_ITEMS} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Breadcrumb items={BREADCRUMB_ITEMS} />
        </div>

        <div className="mb-8">
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-3xl sm:text-4xl font-bold text-text-primary">Discount Calculator</h1>
            <ShareButton getShareUrl={getShareUrl} slug="discount" />
          </div>
        </div>

        <AdSense slot="header" variant="banner" />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Inputs */}
          <div className="space-y-6">
            <div className="bg-dark-surface border border-dark-border rounded-xl p-6">
              <label className="block text-sm font-medium text-text-tertiary uppercase tracking-wider mb-3">
                Original Price
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-tertiary text-xl">$</span>
                <input
                  type="number"
                  value={originalPrice || ''}
                  onChange={(e) => setOriginalPrice(parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                  min={0}
                  step={0.01}
                  className="w-full bg-dark-elevated border border-dark-border rounded-lg pl-10 pr-4 py-4 text-2xl font-bold text-text-primary focus:outline-none focus:ring-2 focus:ring-accent-500"
                />
              </div>
            </div>

            <div className="bg-dark-surface border border-dark-border rounded-xl p-6">
              <label className="block text-sm font-medium text-text-tertiary uppercase tracking-wider mb-3">
                Discount
              </label>
              <div className="flex flex-wrap gap-2 mb-4">
                {DISCOUNT_PRESETS.map((pct) => (
                  <button
                    key={pct}
                    onClick={() => setDiscountPercent(pct)}
                    className={`px-4 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                      discountPercent === pct
                        ? 'bg-accent-500 text-white'
                        : 'bg-dark-elevated border border-dark-border text-text-secondary hover:border-accent-500/50'
                    }`}
                  >
                    {pct}%
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={discountPercent}
                  onChange={(e) => setDiscountPercent(Number(e.target.value))}
                  className="flex-1 h-2 bg-dark-elevated rounded-lg appearance-none cursor-pointer accent-accent-500"
                />
                <div className="relative w-20 shrink-0">
                  <input
                    type="number"
                    value={discountPercent}
                    onChange={(e) =>
                      setDiscountPercent(Math.min(100, Math.max(0, Number(e.target.value) || 0)))
                    }
                    min={0}
                    max={100}
                    className="w-full bg-dark-elevated border border-dark-border rounded-lg px-3 py-2 pr-7 text-text-primary text-sm text-center focus:outline-none focus:ring-2 focus:ring-accent-500"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-text-tertiary text-sm">%</span>
                </div>
              </div>
            </div>

            <div className="bg-dark-surface border border-dark-border rounded-xl p-6">
              <label className="block text-sm font-medium text-text-tertiary uppercase tracking-wider mb-3">
                Sales Tax (optional)
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min={0}
                  max={15}
                  step={0.25}
                  value={taxPercent}
                  onChange={(e) => setTaxPercent(Number(e.target.value))}
                  className="flex-1 h-2 bg-dark-elevated rounded-lg appearance-none cursor-pointer accent-accent-500"
                />
                <div className="relative w-20 shrink-0">
                  <input
                    type="number"
                    value={taxPercent}
                    onChange={(e) => setTaxPercent(Math.min(50, Math.max(0, Number(e.target.value) || 0)))}
                    min={0}
                    max={50}
                    step={0.25}
                    className="w-full bg-dark-elevated border border-dark-border rounded-lg px-3 py-2 pr-7 text-text-primary text-sm text-center focus:outline-none focus:ring-2 focus:ring-accent-500"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-text-tertiary text-sm">%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Results */}
          <div>
            <div className="bg-dark-surface border border-dark-border rounded-xl p-6">
              <div className="text-sm font-medium text-text-tertiary uppercase tracking-wider mb-3">
                Final Price
              </div>
              <div className="text-4xl sm:text-5xl font-bold text-accent-500 mb-4">
                {formatCurrency(result.finalPrice)}
              </div>

              <div className="space-y-3 pt-4 border-t border-dark-border">
                <div className="flex justify-between text-text-secondary">
                  <span>Sale price</span>
                  <span className="text-text-primary font-semibold">{formatCurrency(result.salePrice)}</span>
                </div>
                {taxPercent > 0 && (
                  <div className="flex justify-between text-text-secondary">
                    <span>Sales tax ({taxPercent}%)</span>
                    <span className="text-text-primary font-semibold">{formatCurrency(result.tax)}</span>
                  </div>
                )}
                <div className="flex justify-between text-text-secondary">
                  <span>You save</span>
                  <span className="text-emerald-400 font-semibold">{formatCurrency(result.savings)}</span>
                </div>
              </div>
            </div>

            {/* Discount Reference Table */}
            <div className="mt-6 bg-dark-surface border border-dark-border rounded-xl p-6">
              <h3 className="text-lg font-semibold text-text-primary mb-4">Discount Comparison</h3>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-dark-border">
                    <th className="text-left text-text-tertiary font-medium py-2">% Off</th>
                    <th className="text-right text-text-tertiary font-medium py-2">Save</th>
                    <th className="text-right text-text-tertiary font-medium py-2">Pay</th>
                  </tr>
                </thead>
                <tbody>
                  {DISCOUNT_PRESETS.map((pct) => {
                    const save = originalPrice * (pct / 100);
                    const pay = originalPrice - save;
                    const isActive = pct === discountPercent;
                    return (
                      <tr
                        key={pct}
                        className={`border-b border-dark-border last:border-0 cursor-pointer transition-colors ${
                          isActive ? 'bg-accent-500/10' : 'hover:bg-dark-elevated'
                        }`}
                        onClick={() => setDiscountPercent(pct)}
                      >
                        <td
                          className={`py-2.5 font-medium ${
                            isActive ? 'text-accent-500' : 'text-text-primary'
                          }`}
                        >
                          {pct}%
                        </td>
                        <td
                          className={`py-2.5 text-right ${
                            isActive ? 'text-accent-500' : 'text-text-secondary'
                          }`}
                        >
                          {formatCurrency(save)}
                        </td>
                        <td
                          className={`py-2.5 text-right ${
                            isActive ? 'text-accent-500 font-semibold' : 'text-text-secondary'
                          }`}
                        >
                          {formatCurrency(pay)}
                        </td>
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

        <RelatedCalculators slug="discount" />

        <AdSense slot="footer" variant="banner" />
      </div>
    </>
  );
}

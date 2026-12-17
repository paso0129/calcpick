import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE_NAME, SITE_URL } from '@/lib/constants';
import type { CalculatorMeta } from '@/types/calculator';
import { FINANCE_CALCULATORS, HEADER_DIRECT_LINKS, UTILITY_CALCULATORS } from '@/lib/navigation';
import { openGraphWithUrl } from '@/lib/open-graph';
import AdSense from '@/components/ads/AdSense';
import BrowseCalculatorsButton from '@/components/home/BrowseCalculatorsButton';

export const metadata: Metadata = {
  alternates: { canonical: SITE_URL },
  openGraph: openGraphWithUrl(SITE_URL),
};

/** Compact link (icon + name) for the utility tools row. */
function CompactCalculatorLink({ calc }: { calc: CalculatorMeta }) {
  return (
    <Link
      href={`/calculator/${calc.slug}`}
      className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-dark-surface border border-dark-border text-sm font-medium text-text-secondary hover:text-accent-500 hover:border-accent-500/50 transition-colors"
    >
      <span aria-hidden="true" className="text-base">{calc.icon}</span>
      {calc.title}
    </Link>
  );
}

export default function Home() {
  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-accent-500/10 to-transparent border-b border-dark-border">
        <div className="container mx-auto px-4 py-16 md:py-24 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-text-primary mb-8">
            Loan, Mortgage &amp; Money Calculators
          </h1>
          <div className="flex items-center justify-center gap-4">
            <BrowseCalculatorsButton />
          </div>
        </div>
      </section>

      {/* Popular: three equal tiles (3 columns at every width) for the header's direct links,
          the top of the CALCULATORS priority list */}
      <section id="popular" className="container mx-auto px-4 pt-8 pb-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-text-secondary text-center mb-3">
          Popular Calculators
        </h2>

        <div className="grid grid-cols-3 gap-2 sm:gap-3 max-w-xl mx-auto">
          {HEADER_DIRECT_LINKS.map((calc) => (
            <Link
              key={calc.slug}
              href={`/calculator/${calc.slug}`}
              className="group flex flex-col items-center justify-center gap-1.5 min-h-[88px] px-1 py-3 rounded-xl bg-dark-surface border border-dark-border hover:border-accent-500/50 transition-colors text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
            >
              <span aria-hidden="true" className="text-2xl leading-none">{calc.icon}</span>
              <span className="text-xs sm:text-sm font-medium leading-tight text-text-secondary group-hover:text-accent-500 transition-colors">
                {calc.shortTitle}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <AdSense slot="header" variant="banner" />

      {/* Finance Calculators (main traffic) */}
      <section id="calculators" className="container mx-auto px-4 pt-12 pb-6">
        <h2 className="text-2xl font-bold text-text-primary mb-2">Finance Calculators</h2>
        <p className="text-text-secondary mb-8">
          Powerful tools to help you plan loans, investments, and debt repayment.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FINANCE_CALCULATORS.map((calc) => (
            <Link
              key={calc.slug}
              href={`/calculator/${calc.slug}`}
              className="group bg-dark-surface border border-dark-border rounded-xl p-6 hover:border-accent-500/50 hover:shadow-lg hover:shadow-accent-500/5 transition-all"
            >
              <div className="text-3xl mb-3">{calc.icon}</div>
              <h3 className="text-lg font-semibold text-text-primary group-hover:text-accent-500 transition-colors mb-2">
                {calc.title}
              </h3>
              <p className="text-text-secondary text-sm leading-relaxed">
                {calc.description}
              </p>
              <div className="mt-4 flex items-center text-accent-500 text-sm font-medium">
                Try Calculator
                <svg className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Utility Tools (compact: icon + name only) */}
      <section id="tools" className="container mx-auto px-4 py-6">
        <h2 className="text-lg font-semibold text-text-primary mb-3">Utility Tools</h2>

        <div className="flex flex-wrap gap-2">
          {UTILITY_CALCULATORS.map((calc) => (
            <CompactCalculatorLink key={calc.slug} calc={calc} />
          ))}
        </div>
      </section>

      <AdSense slot="in-article" variant="in-feed" />

      {/* Why CalcPick */}
      <section className="container mx-auto px-4 py-12">
        <h2 className="text-2xl font-bold text-text-primary mb-8 text-center">
          Why Use {SITE_NAME}?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-12 h-12 bg-accent-500/10 rounded-xl flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-accent-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 className="text-text-primary font-semibold mb-2">Instant Results</h3>
            <p className="text-text-secondary text-sm">
              Get real-time calculations as you adjust inputs. No page reloads or waiting.
            </p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-accent-500/10 rounded-xl flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-accent-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-text-primary font-semibold mb-2">Accurate Formulas</h3>
            <p className="text-text-secondary text-sm">
              Industry-standard formulas and precise conversion constants for reliable results.
            </p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-accent-500/10 rounded-xl flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-accent-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h3 className="text-text-primary font-semibold mb-2">100% Private</h3>
            <p className="text-text-secondary text-sm">
              All calculations happen in your browser. Your data never leaves your device.
            </p>
          </div>
        </div>
      </section>

      <AdSense slot="footer" variant="banner" />
    </div>
  );
}

import { CalculatorMeta } from '@/types/calculator';

export const SITE_NAME = 'CalcPick';
export const SITE_URL = 'https://www.calcpick.com';
export const SITE_DESCRIPTION = 'Free online calculators and unit converters. From mortgage payments to temperature conversions — accurate, instant tools for everyday math and financial planning.';

// Display priority order: drives the home page, header, mobile menu, footer and hub.
// Ranked by Google Search impressions and clicks across both categories (tip > personal loan > car payment > ...).
// The first entries become the header direct links regardless of category.
export const CALCULATORS: CalculatorMeta[] = [
  {
    slug: 'tip',
    title: 'Tip Calculator',
    shortTitle: 'Tip Calculator',
    description: 'Quickly calculate how much to tip and split the bill evenly.',
    icon: '💰',
    category: 'Utility',
  },
  {
    slug: 'personal-loan',
    title: 'Personal Loan Calculator',
    shortTitle: 'Personal Loan',
    description: 'Calculate monthly payments and total interest for personal loans of any size.',
    icon: '💳',
    category: 'Finance',
  },
  {
    slug: 'auto-loan',
    title: 'Car Payment Calculator',
    shortTitle: 'Car Payment',
    description: 'Estimate your monthly car payment with trade-in value, down payment, and auto loan terms.',
    icon: '🚗',
    category: 'Finance',
  },
  {
    slug: 'unit-converter',
    title: 'Unit Converter',
    shortTitle: 'Unit Converter',
    description: 'Convert 100+ units across 17 categories including radiation, frequency, power, force, data rate, and more.',
    icon: '🔄',
    category: 'Utility',
  },
  {
    slug: 'debt-payoff',
    title: 'Debt Avalanche Calculator',
    shortTitle: 'Debt Avalanche',
    description: 'Use the debt avalanche method to minimize interest and pay off debt faster.',
    icon: '🎯',
    category: 'Finance',
  },
  {
    slug: 'mortgage',
    title: 'Mortgage Calculator',
    shortTitle: 'Mortgage',
    description: 'Calculate your monthly mortgage payment, total interest, and view a detailed amortization schedule.',
    icon: '🏠',
    category: 'Finance',
  },
  {
    slug: 'percentage',
    title: 'Percentage Calculator',
    shortTitle: 'Percentage',
    description: 'Find a percentage of a number, what percent one number is of another, and percentage change.',
    icon: '💯',
    category: 'Utility',
  },
  {
    slug: 'discount',
    title: 'Discount Calculator',
    shortTitle: 'Discount',
    description: 'Calculate sale price, savings, and after-tax total for any percent-off discount.',
    icon: '🏷️',
    category: 'Utility',
  },
  {
    slug: 'compound-interest',
    title: 'Compound Interest Calculator',
    shortTitle: 'Compound Interest',
    description: 'See how your investments grow over time with the power of compound interest.',
    icon: '📈',
    category: 'Finance',
  },
  {
    slug: 'student-loan',
    title: 'Student Loan Calculator',
    shortTitle: 'Student Loan',
    description: 'Compare repayment plans and calculate your monthly student loan payments.',
    icon: '🎓',
    category: 'Finance',
  },
  {
    slug: 'sales-tax',
    title: 'Sales Tax Calculator',
    shortTitle: 'Sales Tax',
    description: 'Add or remove sales tax. Includes average combined rates for all 50 US states.',
    icon: '🧾',
    category: 'Finance',
  },
  {
    slug: 'roi',
    title: 'ROI Calculator',
    shortTitle: 'ROI',
    description: 'Calculate total return, net profit, and annualized CAGR for any investment.',
    icon: '📊',
    category: 'Finance',
  },
  {
    slug: 'inflation',
    title: 'Inflation Calculator',
    shortTitle: 'Inflation',
    description: 'Adjust past dollar amounts with US CPI data, or project future inflation impact.',
    icon: '💵',
    category: 'Finance',
  },
  {
    slug: 'basic',
    title: 'Professional Calculator',
    shortTitle: 'Calculator',
    description: 'High-precision arithmetic calculator with scientific functions and history log.',
    icon: '🔢',
    category: 'Utility',
  },
];

// Contextual internal links: slug -> related calculator slugs (2-4 each).
// Used by <RelatedCalculators> to surface a tight, keyword-rich link row.
// Every calculator in CALCULATORS needs an entry (enforced by constants.test.ts).
export const RELATED_CALCULATORS: Record<string, string[]> = {
  basic: ['percentage', 'unit-converter', 'tip'],
  'unit-converter': ['basic', 'percentage'],
  tip: ['percentage', 'discount', 'sales-tax'],
  percentage: ['discount', 'tip', 'sales-tax', 'basic'],
  discount: ['percentage', 'sales-tax', 'tip'],
  mortgage: ['auto-loan', 'personal-loan', 'compound-interest'],
  'auto-loan': ['personal-loan', 'mortgage', 'sales-tax'],
  'personal-loan': ['debt-payoff', 'auto-loan', 'mortgage'],
  'student-loan': ['personal-loan', 'debt-payoff', 'compound-interest'],
  'compound-interest': ['roi', 'inflation', 'mortgage'],
  'debt-payoff': ['personal-loan', 'mortgage', 'compound-interest'],
  'sales-tax': ['discount', 'percentage', 'auto-loan'],
  roi: ['compound-interest', 'inflation', 'mortgage'],
  inflation: ['compound-interest', 'roi', 'mortgage'],
};

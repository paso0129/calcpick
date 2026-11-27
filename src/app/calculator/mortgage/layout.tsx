import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/constants';

const TITLE = 'Mortgage Calculator - Taxes, Insurance, PMI';
const DESCRIPTION =
  'Free mortgage calculator with PMI, HOA, taxes, and insurance. See your full monthly PITI payment, when PMI ends, and how extra or biweekly payments shorten your loan.';
const CANONICAL = `${SITE_URL}/calculator/mortgage`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: CANONICAL },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: CANONICAL,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
  },
};

export default function MortgageLayout({ children }: { children: React.ReactNode }) {
  return children;
}

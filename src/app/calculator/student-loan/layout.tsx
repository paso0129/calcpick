import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/constants';

const TITLE = 'Student Loan Calculator - Repayment Plans';
const DESCRIPTION =
  'Free student loan calculator. Compare standard, extended, and graduated repayment plans. Estimate your monthly payment, total interest, and total amount repaid.';
const CANONICAL = `${SITE_URL}/calculator/student-loan`;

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

export default function StudentLoanLayout({ children }: { children: React.ReactNode }) {
  return children;
}

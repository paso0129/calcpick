import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/constants';

// Rendered as "<TITLE> | CalcPick" (root template); keep within 60 characters for search results.
const TITLE = 'Tip Calculator: Split & Round Up per Person';
const DESCRIPTION =
  "Split the bill up to 20 ways, round up each person's share, and tip on the pre-tax amount. One-tap 15-25% presets or any rate. Share the result by link.";
const CANONICAL = `${SITE_URL}/calculator/tip`;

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

export default function TipCalculatorLayout({ children }: { children: React.ReactNode }) {
  return children;
}

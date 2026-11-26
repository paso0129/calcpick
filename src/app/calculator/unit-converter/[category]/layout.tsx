import type { Metadata } from 'next';
import { Roboto_Mono } from 'next/font/google';
import { notFound } from 'next/navigation';
import { SITE_URL } from '@/lib/constants';
import { UNIT_SEO } from '@/lib/unit-seo';
import { isUnitCategoryIndexed } from '@/lib/seo-pages';

// Self-hosted via next/font (no runtime Google Fonts <link>, avoids FOUT/CLS).
// Exposed as a CSS variable consumed by the converter inputs/result/table.
const robotoMono = Roboto_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-roboto-mono',
});

interface CategoryLayoutProps {
  children: React.ReactNode;
  params: Promise<{ category: string }>;
}

export async function generateMetadata({ params }: CategoryLayoutProps): Promise<Metadata> {
  const { category } = await params;
  const seo = UNIT_SEO[category];

  // Unknown category: real 404 instead of a 200 "Category Not Found" page (soft 404).
  if (!seo) notFound();

  const canonical = `${SITE_URL}/calculator/unit-converter/${category}`;

  return {
    title: seo.pageTitle,
    description: seo.description,
    alternates: { canonical },
    ...(isUnitCategoryIndexed(category) ? {} : { robots: { index: false, follow: true } }),
    openGraph: {
      title: seo.pageTitle,
      description: seo.description,
      url: canonical,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: seo.pageTitle,
      description: seo.description,
    },
  };
}

export default async function UnitCategoryLayout({ children, params }: CategoryLayoutProps) {
  const { category } = await params;
  if (!UNIT_SEO[category]) notFound();

  return <div className={robotoMono.variable}>{children}</div>;
}

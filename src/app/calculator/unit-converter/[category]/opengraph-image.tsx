import { generateOGImage, size, contentType } from '@/lib/og-image';
import { UNIT_SEO } from '@/lib/unit-seo';
import { UNIT_CATEGORIES } from '@/lib/units';

export { size, contentType };
export const runtime = 'edge';

// generateStaticParams removed: Next 16 rejects it alongside the edge runtime
// (in Next 14 it was already ignored — edge disabled static generation).

export default async function Image({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const seo = UNIT_SEO[category];
  const cat = UNIT_CATEGORIES.find((c) => c.id === category);

  return generateOGImage({
    title: seo?.h1 ?? 'Unit Converter',
    description: seo?.description ?? 'Convert between measurement units',
    icon: cat?.icon ?? '🔄',
  });
}

import { ReactNode } from 'react';

interface ArticleSectionProps {
  heading: string;
  level?: 2 | 3;
  children: ReactNode;
}

/** H2/H3 + paragraphs inside a calculator page's "How does it work" article. */
export default function ArticleSection({ heading, level = 2, children }: ArticleSectionProps) {
  const Heading = level === 2 ? 'h2' : 'h3';
  const size = level === 2 ? 'text-2xl mb-4' : 'text-lg mb-2';
  return (
    <section className="mb-6">
      <Heading className={`${size} font-bold text-text-primary`}>{heading}</Heading>
      <div className="space-y-3 text-text-secondary leading-relaxed">{children}</div>
    </section>
  );
}

interface FaqItem {
  question: string;
  answer: string;
}

export default function FaqList({ items }: { items: readonly FaqItem[] }) {
  return (
    <>
      <h2 className="text-2xl font-bold text-text-primary mb-4">Frequently Asked Questions</h2>
      <div className="space-y-4">
        {items.map((faq) => (
          <details key={faq.question} className="group bg-dark-elevated rounded-lg border border-dark-border">
            <summary className="flex items-center justify-between cursor-pointer px-5 py-4 text-text-primary font-medium text-sm sm:text-base">
              {faq.question}
              <svg
                className="w-5 h-5 text-text-tertiary transition-transform group-open:rotate-180 flex-shrink-0 ml-3"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </summary>
            <div className="px-5 pb-4 text-text-secondary text-sm leading-relaxed">{faq.answer}</div>
          </details>
        ))}
      </div>
    </>
  );
}

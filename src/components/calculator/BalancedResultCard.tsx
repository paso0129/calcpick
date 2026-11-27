import ResultCard from './ResultCard';

type ResultCardProps = Parameters<typeof ResultCard>[0];

/**
 * ResultCard whose last cell spans both columns when the count is odd.
 * Wraps ResultCard instead of changing it, so other pages are unaffected.
 */
export default function BalancedResultCard(props: ResultCardProps) {
  return (
    <div className="[&_.grid>*:last-child:nth-child(odd)]:col-span-2">
      <ResultCard {...props} />
    </div>
  );
}

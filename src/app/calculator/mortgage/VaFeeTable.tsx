import { isUsable, sourceLine } from '@/lib/rules/rule';
import { VA_FUNDING_FEE } from '@/lib/rules/mortgage-rules';

/** VA purchase-loan funding fee table, drawn from rule data only while the rule is usable. */
export default function VaFeeTable({ today }: { today: string | null }) {
  if (!isUsable(VA_FUNDING_FEE, today)) return null;
  const bands = VA_FUNDING_FEE.value;
  const source = VA_FUNDING_FEE.sources[0];
  const bandLabel = (index: number) => (index === 0
    ? `Less than ${bands[1].minDownPercent}%`
    : `${bands[index].minDownPercent}% or more`);

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <caption className="text-left text-text-tertiary text-xs mb-2">VA funding fee for purchase loans</caption>
        <thead>
          <tr className="border-b border-dark-border">
            <th className="text-left text-text-tertiary font-medium py-2 pr-4">Down payment</th>
            <th className="text-right text-text-tertiary font-medium py-2 px-3">First use</th>
            <th className="text-right text-text-tertiary font-medium py-2 px-3">After first use</th>
          </tr>
        </thead>
        <tbody>
          {bands.map((band, index) => (
            <tr key={band.minDownPercent} className="border-b border-dark-border/50 last:border-0">
              <td className="py-2 pr-4 text-text-primary">{bandLabel(index)}</td>
              <td className="py-2 px-3 text-right">{band.firstUsePercent}%</td>
              <td className="py-2 px-3 text-right">{band.afterFirstUsePercent}%</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-xs text-text-tertiary mt-2">
        <a href={source.url} className="text-accent-500 hover:text-accent-600 underline" rel="noopener noreferrer" target="_blank">
          {sourceLine(VA_FUNDING_FEE, 'rates')}
        </a>
      </p>
    </div>
  );
}

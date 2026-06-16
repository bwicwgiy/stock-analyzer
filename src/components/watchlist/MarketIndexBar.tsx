import { useMarketIndices } from '@/hooks/useMarketIndices';
import { useStockStore } from '@/stores';
import { ChangeBadge } from '@/components/ui/ChangeBadge';
import { PriceText } from '@/components/ui/PriceText';

export function MarketIndexBar() {
  useMarketIndices();
  const indices = useStockStore((s) => s.indices);

  return (
    <div className="flex gap-2 overflow-x-auto px-3 py-2 bg-gray-50 dark:bg-gray-900/60 border-b border-gray-200 dark:border-gray-700 text-sm shrink-0">
      {indices.map((idx) => (
        <div key={idx.code} className="flex items-center gap-2 px-2 py-1 rounded bg-white dark:bg-card-dark border border-gray-100 dark:border-gray-700 whitespace-nowrap shrink-0">
          <span className="font-medium text-text-primary">{idx.name}</span>
          <PriceText price={idx.price} size="sm" />
          <ChangeBadge change={idx.change} changePercent={idx.changePercent} size="sm" />
        </div>
      ))}
    </div>
  );
}

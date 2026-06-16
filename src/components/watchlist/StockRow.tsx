import type { StockQuote } from '@/types';
import { PriceText } from '@/components/ui/PriceText';
import { ChangeBadge } from '@/components/ui/ChangeBadge';

interface StockRowProps {
  code: string;
  quote: StockQuote | null;
  isSelected: boolean;
  onClick: () => void;
}

export function StockRow({ code, quote, isSelected, onClick }: StockRowProps) {
  return (
    <div
      onClick={onClick}
      className={`flex items-center justify-between px-3 py-2.5 cursor-pointer border-b border-gray-50 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors ${
        isSelected ? 'bg-blue-50 dark:bg-blue-900/20 border-l-2 border-l-brand' : ''
      }`}
    >
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium text-text-primary truncate">
          {quote?.name || code}
        </div>
        <div className="text-xs text-text-muted">{code}</div>
      </div>
      <div className="text-right">
        {quote ? (
          <>
            <div><PriceText price={quote.price} size="sm" /></div>
            <div className="mt-0.5"><ChangeBadge change={quote.change} changePercent={quote.changePercent} size="sm" /></div>
          </>
        ) : (
          <span className="text-xs text-text-muted">加载中...</span>
        )}
      </div>
    </div>
  );
}

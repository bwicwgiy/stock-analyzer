import { useModeStore } from '@/stores';
import type { StockQuote } from '@/types';
import { PriceText } from '@/components/ui/PriceText';
import { ChangeBadge } from '@/components/ui/ChangeBadge';
import { formatVolume } from '@/utils';

interface StockRowProps {
  code: string;
  quote: StockQuote | null;
  isSelected: boolean;
  onClick: () => void;
}

/** 判断涨跌停（A股 ±10% 近似，创业板/科创板 ±20%） */
function isLimit(quote: StockQuote): 'up' | 'down' | null {
  const pct = Math.abs(quote.changePercent);
  const isChuangYeOrKeChuang = quote.code.startsWith('300') || quote.code.startsWith('688');
  const threshold = isChuangYeOrKeChuang ? 19.5 : 9.5;
  if (pct >= threshold) {
    return quote.changePercent > 0 ? 'up' : 'down';
  }
  return null;
}

export function StockRow({ code, quote, isSelected, onClick }: StockRowProps) {
  const mode = useModeStore((s) => s.mode);
  const compact = mode === 'terminal';
  const limit = quote ? isLimit(quote) : null;

  return (
    <div
      onClick={onClick}
      className={`flex items-center justify-between cursor-pointer border-b transition-colors ${
        compact
          ? 'px-2 py-1.5 border-gray-800 hover:bg-gray-800/50'
          : 'px-3 py-2.5 border-gray-50 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50'
      } ${
        isSelected
          ? compact
            ? 'bg-brand/10 border-l-2 border-l-brand'
            : 'bg-blue-50 dark:bg-blue-900/20 border-l-2 border-l-brand'
          : ''
      }`}
    >
      <div className="min-w-0 flex-1">
        <div className={`font-medium text-text-primary truncate ${compact ? 'text-xs' : 'text-sm'}`}>
          {quote?.name || code}
          {limit && (
            <span className={`limit-tag ml-1 ${limit === 'up' ? 'limit-up' : 'limit-down'}`}>
              {limit === 'up' ? '涨停' : '跌停'}
            </span>
          )}
        </div>
        <div className={`text-text-muted ${compact ? 'text-[10px]' : 'text-xs'}`}>
          {code}
          {compact && quote && (
            <span className="ml-2">{formatVolume(quote.volume)}手</span>
          )}
        </div>
      </div>
      <div className="text-right ml-2">
        {quote ? (
          <>
            <div><PriceText price={quote.price} size={compact ? 'sm' : 'sm'} /></div>
            <div className="mt-0.5">
              <ChangeBadge change={quote.change} changePercent={quote.changePercent} size={compact ? 'sm' : 'sm'} />
            </div>
            {compact && (
              <div className="text-[10px] text-text-muted mt-0.5">
                换手 {quote.turnover}%
              </div>
            )}
          </>
        ) : (
          <span className="text-xs text-text-muted">加载中...</span>
        )}
      </div>
    </div>
  );
}

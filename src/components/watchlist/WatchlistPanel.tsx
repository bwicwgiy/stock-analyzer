import { useStockStore } from '@/stores';
import { useWatchlistQuotes } from '@/hooks/useStockQuote';
import { StockRow } from './StockRow';

export function WatchlistPanel() {
  const { watchlist, quotes, selectStock, selectedStock } = useStockStore();
  const allCodes = watchlist.flatMap((g) => g.stockCodes);
  const defaultCodes = ['600519', '300750', '002594', '000858', '601318', '600036'];
  const displayCodes = allCodes.length > 0 ? allCodes : defaultCodes;

  // 用实际要显示的股票列表去获取行情（自选为空时拉默认股）
  useWatchlistQuotes(displayCodes);

  return (
    <div className="flex flex-col h-full">
      <div className="px-3 py-2 text-xs font-medium text-text-muted uppercase tracking-wider border-b border-gray-100 dark:border-gray-700">
        自选股 ({displayCodes.length})
      </div>
      <div className="flex-1 overflow-y-auto">
        {displayCodes.map((code) => (
          <StockRow
            key={code}
            code={code}
            quote={quotes[code] || null}
            isSelected={selectedStock === code}
            onClick={() => selectStock(code)}
          />
        ))}
      </div>
    </div>
  );
}

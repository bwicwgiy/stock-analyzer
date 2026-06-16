import { useStockStore } from '@/stores';
import { useWatchlistQuotes } from '@/hooks/useStockQuote';
import { formatVolume } from '@/utils';

const DEFAULT_CODES = ['600519', '300750', '002594', '000858', '601318', '600036', '000333', '600276'];
const HEADERS = ['名称', '现价', '涨幅', '成交量', '换手', '振幅', '量比'];

export function ProWatchlist() {
  const { watchlist, quotes, selectStock, selectedStock } = useStockStore();
  const allCodes = watchlist.flatMap((g) => g.stockCodes);
  const displayCodes = allCodes.length > 0 ? allCodes : DEFAULT_CODES;
  useWatchlistQuotes(displayCodes);

  return (
    <div className="flex flex-col h-full text-[11px]">
      {/* 表头 */}
      <div className="flex items-center px-1.5 py-1 bg-[#141414] border-b border-[#252525] text-[#777] shrink-0">
        {HEADERS.map((h, i) => (
          <span key={h} className={`${i === 0 ? 'flex-1 text-left' : 'w-[52px] text-right'} font-medium`}>{h}</span>
        ))}
      </div>
      {/* 数据行 */}
      <div className="flex-1 overflow-y-auto">
        {displayCodes.map((code) => {
          const q = quotes[code];
          const sel = selectedStock === code;
          if (!q) return (
            <div key={code} className="flex items-center px-1.5 py-1 border-b border-[#1A1A1A] text-[#555]">
              <span className="flex-1">{code}</span>
              <span className="w-[260px] text-right">加载中...</span>
            </div>
          );

          const isUp = q.change >= 0;
          const pctStr = `${isUp ? '+' : ''}${q.changePercent.toFixed(2)}%`;
          const bgClass = sel ? 'bg-brand/15 border-l border-l-brand' : '';

          return (
            <div
              key={code}
              onClick={() => selectStock(code)}
              className={`flex items-center px-1.5 py-[2px] border-b border-[#1A1A1A] cursor-pointer hover:bg-[#1A1A1A] transition-colors ${bgClass}`}
            >
              <span className="flex-1 min-w-0">
                <span className="text-[#CCC] truncate">{q.name}</span>
                <span className="text-[#555] ml-1">{code}</span>
              </span>
              <span className="w-[52px] text-right font-mono tabular-nums text-[#CCC]">{q.price.toFixed(2)}</span>
              <span className={`w-[52px] text-right font-mono tabular-nums ${isUp ? 'text-rise' : 'text-fall'}`}>{pctStr}</span>
              <span className="w-[52px] text-right font-mono tabular-nums text-[#888]">{formatVolume(q.volume)}</span>
              <span className="w-[52px] text-right font-mono tabular-nums text-[#888]">{q.turnover}%</span>
              <span className="w-[52px] text-right font-mono tabular-nums text-[#888]">{q.amplitude}%</span>
              <span className="w-[52px] text-right font-mono tabular-nums text-[#888]">{q.amplitude > 3 ? (q.amplitude / 2).toFixed(1) : '1.0'}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

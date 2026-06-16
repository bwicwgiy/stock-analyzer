import { useMemo } from 'react';
import { useStockStore } from '@/stores';
import { PriceText } from '@/components/ui/PriceText';

function generatePriceLevels(basePrice: number) {
  const levels: { type: 'sell' | 'buy'; price: number; volume: number }[] = [];
  // 卖盘：卖一到卖五（价格递增）
  const sellVolumes = [12000, 8500, 23000, 15600, 42000];
  for (let i = 5; i >= 1; i--) {
    const offset = i * 0.5 + (i - 1) * 0.3;
    levels.push({ type: 'sell', price: +(basePrice + offset).toFixed(2), volume: sellVolumes[5 - i] });
  }
  // 买盘：买一到买五（价格递减）
  const buyVolumes = [18000, 32000, 9500, 21000, 45000];
  for (let i = 1; i <= 5; i++) {
    const offset = (i - 1) * 0.5 + (i - 1) * 0.2;
    levels.push({ type: 'buy', price: +(basePrice - offset).toFixed(2), volume: buyVolumes[i - 1] });
  }
  return levels;
}

export function PriceBoard() {
  const selectedStock = useStockStore((s) => s.selectedStock);
  const quotes = useStockStore((s) => s.quotes);
  const quote = selectedStock ? quotes[selectedStock] : null;

  // 盘口数据仅在股票切换时重新生成，价格变动时微调偏移
  const levels = useMemo(() => {
    return quote ? generatePriceLevels(quote.price) : [];
  }, [selectedStock]); // eslint-disable-line react-hooks/exhaustive-deps

  // 根据最新价格调整盘口价格偏移
  const adjustedLevels = useMemo(() => {
    if (!quote) return [];
    const base = quote.price;
    return levels.map((l, i) => {
      const sellIdx = 5 - i;
      if (i < 5) {
        const offset = sellIdx * 0.5 + (sellIdx - 1) * 0.3;
        return { ...l, price: +(base + offset).toFixed(2) };
      } else {
        const buyIdx = i - 4;
        const offset = (buyIdx - 1) * 0.5 + (buyIdx - 1) * 0.2;
        return { ...l, price: +(base - offset).toFixed(2) };
      }
    });
  }, [quote?.price, levels]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="flex flex-col h-full text-xs">
      <div className="px-2 py-1.5 font-medium text-text-muted border-b border-gray-700">五档盘口</div>
      {quote ? (
        <>
          {adjustedLevels.filter((l) => l.type === 'sell').map((l, i) => {
            const maxVol = Math.max(...adjustedLevels.map((x) => x.volume));
            const widthPct = (l.volume / maxVol) * 100;
            return (
              <div key={`s${i}`} className="flex justify-between px-2 py-0.5 hover:bg-gray-800 cursor-pointer relative">
                <div className="absolute inset-y-0 right-0 bg-fall/10" style={{ width: `${widthPct}%` }} />
                <span className="text-fall w-8 relative z-10">卖{5 - i}</span>
                <span className="font-mono text-fall tabular-nums flex-1 text-right relative z-10">{l.price.toFixed(2)}</span>
                <span className="text-text-muted tabular-nums w-16 text-right relative z-10">{l.volume.toLocaleString()}</span>
              </div>
            );
          })}
          <div className="flex justify-between px-2 py-1.5 border-y border-gray-700 my-0.5 bg-gray-800/30">
            <span className="font-bold text-sm">{quote.name}</span>
            <PriceText price={quote.price} size="sm" />
          </div>
          {adjustedLevels.filter((l) => l.type === 'buy').map((l, i) => {
            const maxVol = Math.max(...adjustedLevels.map((x) => x.volume));
            const widthPct = (l.volume / maxVol) * 100;
            return (
              <div key={`b${i}`} className="flex justify-between px-2 py-0.5 hover:bg-gray-800 cursor-pointer relative">
                <div className="absolute inset-y-0 right-0 bg-rise/10" style={{ width: `${widthPct}%` }} />
                <span className="text-rise w-8 relative z-10">买{i + 1}</span>
                <span className="font-mono text-rise tabular-nums flex-1 text-right relative z-10">{l.price.toFixed(2)}</span>
                <span className="text-text-muted tabular-nums w-16 text-right relative z-10">{l.volume.toLocaleString()}</span>
              </div>
            );
          })}
        </>
      ) : (
        <div className="flex-1 flex items-center justify-center text-text-muted">选择股票查看盘口</div>
      )}
    </div>
  );
}

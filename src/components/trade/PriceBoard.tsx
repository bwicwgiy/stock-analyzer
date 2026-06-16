import { useStockStore } from '@/stores';
import { PriceText } from '@/components/ui/PriceText';
import { formatAmount } from '@/utils';

function generatePriceLevels(basePrice: number) {
  const levels: { type: 'sell' | 'buy'; price: number; volume: number }[] = [];
  for (let i = 5; i >= 1; i--) levels.push({ type: 'sell', price: +(basePrice + i * 0.5).toFixed(2), volume: Math.floor(Math.random() * 200) * 100 });
  for (let i = 1; i <= 5; i++) levels.push({ type: 'buy', price: +(basePrice - (i - 1) * 0.5).toFixed(2), volume: Math.floor(Math.random() * 200) * 100 });
  return levels;
}

export function PriceBoard() {
  const selectedStock = useStockStore((s) => s.selectedStock);
  const quotes = useStockStore((s) => s.quotes);
  const quote = selectedStock ? quotes[selectedStock] : null;
  const levels = quote ? generatePriceLevels(quote.price) : [];

  return (
    <div className="flex flex-col h-full text-xs">
      <div className="px-2 py-1.5 font-medium text-text-muted border-b border-gray-700">五档盘口</div>
      {quote ? (
        <>
          {levels.filter((l) => l.type === 'sell').map((l, i) => (
            <div key={`s${i}`} className="flex justify-between px-2 py-0.5 hover:bg-gray-800 cursor-pointer">
              <span className="text-fall">卖{5 - i}</span>
              <span className="font-mono text-fall tabular-nums">{l.price.toFixed(2)}</span>
              <span className="text-text-muted tabular-nums">{formatAmount(l.volume)}</span>
            </div>
          ))}
          <div className="flex justify-between px-2 py-1.5 border-y border-gray-700 my-0.5">
            <span className="font-bold">{quote.name}</span>
            <PriceText price={quote.price} size="sm" />
          </div>
          {levels.filter((l) => l.type === 'buy').map((l, i) => (
            <div key={`b${i}`} className="flex justify-between px-2 py-0.5 hover:bg-gray-800 cursor-pointer">
              <span className="text-rise">买{i + 1}</span>
              <span className="font-mono text-rise tabular-nums">{l.price.toFixed(2)}</span>
              <span className="text-text-muted tabular-nums">{formatAmount(l.volume)}</span>
            </div>
          ))}
        </>
      ) : (
        <div className="flex-1 flex items-center justify-center text-text-muted">选择股票查看盘口</div>
      )}
    </div>
  );
}

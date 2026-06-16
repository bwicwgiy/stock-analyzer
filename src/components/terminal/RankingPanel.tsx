import { useStockStore } from '@/stores';

// 静态涨幅榜数据（模拟）
const MOCK_RANKINGS = {
  gainers: [
    { code: '300750', name: '宁德时代', price: 218.5, changePercent: 5.23 },
    { code: '002594', name: '比亚迪', price: 292.3, changePercent: 4.15 },
    { code: '600519', name: '贵州茅台', price: 1872.0, changePercent: 3.08 },
    { code: '000858', name: '五粮液', price: 159.2, changePercent: 2.85 },
    { code: '000333', name: '美的集团', price: 64.1, changePercent: 2.50 },
  ],
  losers: [
    { code: '601318', name: '中国平安', price: 46.2, changePercent: -2.35 },
    { code: '600036', name: '招商银行', price: 36.5, changePercent: -1.80 },
    { code: '600276', name: '恒瑞医药', price: 50.8, changePercent: -1.65 },
    { code: '300750', name: '亿纬锂能', price: 85.3, changePercent: -1.42 },
    { code: '002594', name: '赣锋锂业', price: 62.7, changePercent: -1.20 },
  ],
};

export function RankingPanel() {
  const selectStock = useStockStore((s) => s.selectStock);
  const { gainers, losers } = MOCK_RANKINGS;

  const Row = ({ item, type }: { item: typeof gainers[0]; type: 'up' | 'down' }) => (
    <div
      onClick={() => selectStock(item.code)}
      className="flex items-center px-1.5 py-[2px] hover:bg-[#1A1A1A] cursor-pointer text-[11px]"
    >
      <span className="w-12 truncate text-[#CCC]">{item.name}</span>
      <span className="font-mono tabular-nums flex-1 text-right text-[#AAA]">{item.price.toFixed(2)}</span>
      <span className={`font-mono tabular-nums w-14 text-right ${type === 'up' ? 'text-rise' : 'text-fall'}`}>
        {type === 'up' ? '+' : ''}{item.changePercent.toFixed(2)}%
      </span>
    </div>
  );

  return (
    <div className="flex flex-col border-t border-[#252525]">
      {/* 涨幅榜 */}
      <div className="flex flex-col">
        <div className="flex items-center px-1.5 py-[3px] bg-[#141414] border-b border-[#1A1A1A]">
          <span className="text-[10px] text-rise font-medium">▲ 涨幅榜</span>
        </div>
        {gainers.map((item, i) => (
          <Row key={`g${i}`} item={item} type="up" />
        ))}
      </div>
      {/* 跌幅榜 */}
      <div className="flex flex-col border-t border-[#1A1A1A]">
        <div className="flex items-center px-1.5 py-[3px] bg-[#141414] border-b border-[#1A1A1A]">
          <span className="text-[10px] text-fall font-medium">▼ 跌幅榜</span>
        </div>
        {losers.map((item, i) => (
          <Row key={`l${i}`} item={item} type="down" />
        ))}
      </div>
    </div>
  );
}

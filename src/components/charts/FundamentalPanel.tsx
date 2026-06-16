import { useQuery } from '@tanstack/react-query';
import { api } from '@/services';
import { useStockStore, useModeStore } from '@/stores';

export function FundamentalPanel() {
  const selectedStock = useStockStore((s) => s.selectedStock);
  const mode = useModeStore((s) => s.mode);
  const isPro = mode === 'terminal';

  const { data: f } = useQuery({
    queryKey: ['fundamental', selectedStock],
    queryFn: () => api.getFundamental(selectedStock!),
    enabled: !!selectedStock,
    staleTime: 300_000, // 5分钟缓存
  });

  if (!f) return null;

  const row = (label: string, value: string, emphasis = false) => (
    <div className={`flex justify-between ${isPro ? 'py-0.5 text-[11px]' : 'py-1 text-xs'}`}>
      <span className="text-text-muted">{label}</span>
      <span className={`font-mono tabular-nums ${emphasis ? 'text-text-primary font-semibold' : 'text-text-secondary'}`}>{value}</span>
    </div>
  );

  return (
    <div className={isPro ? 'px-2 py-1.5' : 'px-3 py-2'}>
      <div className={`font-medium mb-1.5 ${isPro ? 'text-xs text-text-muted' : 'text-sm text-text-primary'}`}>基本面数据</div>
      {row('市盈率(PE)', `${f.pe.toFixed(1)}`, true)}
      {row('市净率(PB)', f.pb.toFixed(1))}
      {row('总市值', `${f.marketCap.toLocaleString()}亿`)}
      {row('流通市值', `${f.circulatingCap.toLocaleString()}亿`)}
      {row('52周最高', f.high52w.toFixed(2))}
      {row('52周最低', f.low52w.toFixed(2))}
      {row('股息率', `${f.dividendYield.toFixed(2)}%`)}
      {row('量比', f.volumeRatio.toFixed(2), f.volumeRatio >= 1.5 || f.volumeRatio <= 0.5)}
      {row('每股收益', `${f.eps.toFixed(2)}`)}
      {row('ROE', `${f.roe.toFixed(1)}%`)}
      {row('总股本', `${f.totalShares.toFixed(1)}亿股`)}
      {row('行业', f.industry)}
    </div>
  );
}

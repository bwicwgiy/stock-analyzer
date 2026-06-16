import { useState, useEffect } from 'react';
import { useStockStore, useModeStore } from '@/stores';
import { useKline } from '@/hooks/useKline';
import { MainChart } from './MainChart';
import { ChartToolbar } from './ChartToolbar';
import { IndicatorChart } from './IndicatorChart';
import { FundamentalPanel } from './FundamentalPanel';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import type { KPeriod, IndicatorType } from '@/types';

const DEFAULT_CODES = ['600519', '300750', '002594', '000858', '601318', '600036'];

export function ChartPanel() {
  const selectedStock = useStockStore((s) => s.selectedStock);
  const selectStock = useStockStore((s) => s.selectStock);
  const mode = useModeStore((s) => s.mode);
  const [period, setPeriod] = useState<KPeriod>('day');
  const [indicators, setIndicators] = useState<IndicatorType[]>(['MA']);
  const [showFundamentals, setShowFundamentals] = useState(false);
  const isPro = mode === 'terminal';
  const darkMode = isPro;

  useEffect(() => {
    if (!selectedStock) selectStock(DEFAULT_CODES[0]);
  }, [selectedStock, selectStock]);

  const { data, isLoading } = useKline(selectedStock || DEFAULT_CODES[0], period);

  const toggleIndicator = (ind: IndicatorType) => {
    setIndicators((prev) =>
      prev.includes(ind) ? prev.filter((i) => i !== ind) : [...prev, ind].slice(-3)
    );
  };

  // Check if sub-chart indicators are active
  const subIndicators = indicators.filter((i) => i === 'MACD' || i === 'RSI');

  return (
    <div className="flex flex-col h-full relative">
      <ChartToolbar
        period={period}
        onPeriodChange={setPeriod}
        indicators={indicators}
        onToggleIndicator={toggleIndicator}
        isPro={isPro}
      />
      <div className="flex-1 flex overflow-hidden">
        {/* Chart area */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className={`${subIndicators.length > 0 ? 'flex-[2]' : 'flex-1'} relative`}>
            {isLoading ? (
              <div className="absolute inset-0 flex items-center justify-center text-text-muted">加载K线数据...</div>
            ) : data ? (
              <ErrorBoundary><MainChart data={data} indicators={indicators} darkMode={darkMode} /></ErrorBoundary>
            ) : null}
          </div>
          {/* Sub-chart indicators */}
          {data && subIndicators.map((ind) => (
            <div key={ind} className="flex-1 border-t border-border-dark">
              <ErrorBoundary><IndicatorChart data={data} indicator={ind} darkMode={darkMode} /></ErrorBoundary>
            </div>
          ))}
        </div>
        {/* Fundamental panel toggle */}
        {isPro && selectedStock && (
          <div className={`border-l border-border-dark overflow-y-auto bg-card-dark transition-all ${showFundamentals ? 'w-52' : 'w-8'}`}>
            <button
              onClick={() => setShowFundamentals(!showFundamentals)}
              className="w-full py-1 text-[10px] text-text-muted hover:text-text-secondary text-center bg-surface-dark"
            >
              {showFundamentals ? '▶ 基' : '基\n本\n面'}
            </button>
            {showFundamentals && <FundamentalPanel />}
          </div>
        )}
      </div>
    </div>
  );
}

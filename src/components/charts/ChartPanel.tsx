import { useState } from 'react';
import { useStockStore, useModeStore } from '@/stores';
import { useKline } from '@/hooks/useKline';
import { MainChart } from './MainChart';
import { ChartToolbar } from './ChartToolbar';
import type { KPeriod, IndicatorType } from '@/types';

export function ChartPanel() {
  const selectedStock = useStockStore((s) => s.selectedStock);
  const mode = useModeStore((s) => s.mode);
  const [period, setPeriod] = useState<KPeriod>('day');
  const [indicators, setIndicators] = useState<IndicatorType[]>(['MA']);
  const isPro = mode === 'terminal';
  const darkMode = isPro;

  const { data, isLoading } = useKline(selectedStock || '600519', period);

  const toggleIndicator = (ind: IndicatorType) => {
    setIndicators((prev) =>
      prev.includes(ind) ? prev.filter((i) => i !== ind) : [...prev, ind].slice(-3)
    );
  };

  return (
    <div className="flex flex-col h-full">
      <ChartToolbar
        period={period}
        onPeriodChange={setPeriod}
        indicators={indicators}
        onToggleIndicator={toggleIndicator}
        isPro={isPro}
      />
      <div className="flex-1 relative">
        {isLoading ? (
          <div className="absolute inset-0 flex items-center justify-center text-text-muted">加载K线数据...</div>
        ) : data ? (
          <MainChart data={data} indicators={indicators} darkMode={darkMode} />
        ) : null}
      </div>
      {!selectedStock && (
        <div className="absolute inset-0 flex items-center justify-center text-text-muted bg-bg-light/80 dark:bg-bg-dark/80">
          请从自选股列表中选择一只股票查看K线
        </div>
      )}
    </div>
  );
}

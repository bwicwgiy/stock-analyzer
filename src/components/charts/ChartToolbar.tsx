import type { KPeriod, IndicatorType } from '@/types';

interface ChartToolbarProps {
  period: KPeriod;
  onPeriodChange: (p: KPeriod) => void;
  indicators: IndicatorType[];
  onToggleIndicator: (ind: IndicatorType) => void;
  isPro: boolean;
}

const PERIODS: { value: KPeriod; label: string }[] = [
  { value: '1m', label: '分时' },
  { value: '5m', label: '5分' },
  { value: '15m', label: '15分' },
  { value: '30m', label: '30分' },
  { value: '60m', label: '60分' },
  { value: 'day', label: '日K' },
  { value: 'week', label: '周K' },
  { value: 'month', label: '月K' },
];

const INDICATORS: IndicatorType[] = ['MA', 'MACD', 'KDJ', 'RSI', 'BOLL'];

export function ChartToolbar({ period, onPeriodChange, indicators, onToggleIndicator, isPro }: ChartToolbarProps) {
  const visiblePeriods = isPro ? PERIODS : PERIODS.filter((p) => ['1m', 'day', 'week', 'month'].includes(p.value));

  return (
    <div className="flex items-center gap-1 px-2 py-1.5 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 overflow-x-auto shrink-0">
      {visiblePeriods.map((p) => (
        <button
          key={p.value}
          onClick={() => onPeriodChange(p.value)}
          className={`px-2.5 py-1 text-xs rounded transition-colors whitespace-nowrap ${
            period === p.value
              ? 'bg-brand text-white'
              : 'text-text-secondary hover:bg-gray-200 dark:hover:bg-gray-700'
          }`}
        >
          {p.label}
        </button>
      ))}
      {isPro && <span className="w-px h-4 bg-gray-300 dark:bg-gray-600 mx-1" />}
      {isPro && INDICATORS.map((ind) => (
        <button
          key={ind}
          onClick={() => onToggleIndicator(ind)}
          className={`px-2 py-1 text-xs rounded transition-colors ${
            indicators.includes(ind)
              ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'
              : 'text-text-muted hover:bg-gray-200 dark:hover:bg-gray-700'
          }`}
        >
          {ind}
        </button>
      ))}
    </div>
  );
}

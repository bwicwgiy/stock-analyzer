import { formatChangePercent, formatChange, getTrend } from '@/utils';

interface ChangeBadgeProps {
  change: number;
  changePercent?: number;
  size?: 'sm' | 'md' | 'lg';
}

export function ChangeBadge({ change, changePercent, size = 'md' }: ChangeBadgeProps) {
  const trend = getTrend(change);
  const arrow = trend === 'up' ? '▲' : trend === 'down' ? '▼' : '—';
  const bgClass = trend === 'up' ? 'bg-red-50 text-rise dark:bg-red-900/20' : trend === 'down' ? 'bg-green-50 text-fall dark:bg-green-900/20' : 'bg-gray-100 text-flat dark:bg-gray-800';
  const sizeClass = size === 'sm' ? 'text-xs px-1.5 py-0.5' : size === 'lg' ? 'text-base px-3 py-1' : 'text-sm px-2 py-0.5';

  return (
    <span className={`inline-flex items-center gap-0.5 font-mono tabular-nums rounded ${bgClass} ${sizeClass}`}>
      {arrow} {formatChange(change)}{changePercent !== undefined && ` (${formatChangePercent(changePercent)})`}
    </span>
  );
}

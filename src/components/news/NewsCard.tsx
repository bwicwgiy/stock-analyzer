import type { NewsItem } from '@/types';

interface NewsCardProps {
  item: NewsItem;
  compact?: boolean;
}

const sentimentConfig = {
  positive: { label: '利好', bg: 'bg-red-50 dark:bg-red-900/20', text: 'text-rise' },
  negative: { label: '利空', bg: 'bg-green-50 dark:bg-green-900/20', text: 'text-fall' },
  neutral: { label: '中性', bg: 'bg-gray-100 dark:bg-gray-800', text: 'text-flat' },
};

export function NewsCard({ item, compact }: NewsCardProps) {
  const s = sentimentConfig[item.sentiment];
  const time = new Date(item.publishTime);
  const timeStr = `${time.getMonth() + 1}-${time.getDate()} ${time.getHours()}:${String(time.getMinutes()).padStart(2, '0')}`;

  return (
    <div className={`${compact ? 'px-3 py-2' : 'p-3'} border-b border-gray-50 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer transition-colors`}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h4 className={`text-text-primary leading-snug ${compact ? 'text-xs line-clamp-1' : 'text-sm font-medium line-clamp-2'}`}>
            {item.title}
          </h4>
          {!compact && item.summary && (
            <p className="text-xs text-text-muted mt-0.5 line-clamp-2">{item.summary}</p>
          )}
          <div className="flex items-center gap-2 mt-1 text-xs text-text-muted">
            <span>{item.source}</span>
            <span>{timeStr}</span>
          </div>
        </div>
        <span className={`shrink-0 text-xs px-1.5 py-0.5 rounded ${s.bg} ${s.text}`}>
          {s.label}
        </span>
      </div>
      {!compact && item.relatedStocks.length > 0 && (
        <div className="flex gap-1 mt-2">
          {item.relatedStocks.map((code) => (
            <span key={code} className="text-xs px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 cursor-pointer hover:underline">
              {code}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

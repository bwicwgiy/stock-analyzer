import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/services';
import { NewsCard } from './NewsCard';
import type { NewsFilter } from '@/types';

export function NewsFeed() {
  const [tab, setTab] = useState<NewsFilter['tab']>('headlines');
  const { data, isLoading } = useQuery({
    queryKey: ['news', tab],
    queryFn: () => api.getNews({ tab }),
    staleTime: 60_000,
  });

  return (
    <div>
      <div className="flex border-b border-gray-200 dark:border-gray-700 text-sm">
        {[
          { key: 'headlines', label: '要闻' },
          { key: 'watchlist', label: '自选' },
          { key: 'industry', label: '行业' },
          { key: 'earnings', label: '财报' },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key as typeof tab)}
            className={`px-3 py-2 border-b-2 transition-colors ${
              tab === t.key ? 'border-brand text-brand font-medium' : 'border-transparent text-text-muted hover:text-text-secondary'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div>
        {isLoading ? (
          <div className="p-4 text-center text-text-muted text-sm">加载中...</div>
        ) : data && data.length > 0 ? (
          data.map((item) => <NewsCard key={item.id} item={item} />)
        ) : (
          <div className="p-4 text-center text-text-muted text-sm">暂无资讯</div>
        )}
      </div>
    </div>
  );
}

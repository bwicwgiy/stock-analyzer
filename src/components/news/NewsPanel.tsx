import { useQuery } from '@tanstack/react-query';
import { api } from '@/services';
import { NewsCard } from './NewsCard';

export function NewsPanel() {
  const { data } = useQuery({
    queryKey: ['news', 'headlines'],
    queryFn: () => api.getNews({ tab: 'headlines' }),
    staleTime: 60_000,
  });

  return (
    <div className="flex flex-col h-full">
      <div className="px-3 py-2 text-xs font-medium text-text-muted uppercase tracking-wider border-b border-gray-100 dark:border-gray-700">
        📰 实时快讯
      </div>
      <div className="flex-1 overflow-y-auto">
        {data?.slice(0, 8).map((item) => (
          <NewsCard key={item.id} item={item} compact />
        ))}
      </div>
    </div>
  );
}

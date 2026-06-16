import { useQuery } from '@tanstack/react-query';
import { api } from '@/services';

export function NewsTicker() {
  const { data } = useQuery({
    queryKey: ['news', 'ticker'],
    queryFn: () => api.getNews({ tab: 'headlines' }),
    staleTime: 60_000,
  });

  const headlines = data?.map((n) => n.title).join('  ◆  ') || '';

  return (
    <div className="h-[22px] flex items-center bg-[#0D0D0D] border-t border-[#252525] px-2 overflow-hidden shrink-0">
      <span className="text-[10px] text-brand font-medium mr-2 shrink-0">快讯</span>
      <div className="overflow-hidden flex-1">
        <div className="animate-marquee whitespace-nowrap text-[10px] text-[#777] hover:text-[#AAA] cursor-pointer">
          {headlines}
        </div>
      </div>
    </div>
  );
}

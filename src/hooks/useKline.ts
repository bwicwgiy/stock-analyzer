import { useQuery } from '@tanstack/react-query';
import { api } from '@/services';
import type { KPeriod } from '@/types';

export function useKline(code: string | null, period: KPeriod) {
  return useQuery({
    queryKey: ['kline', code, period],
    queryFn: () => api.getKline(code!, period),
    enabled: !!code,
    staleTime: 60_000,
  });
}

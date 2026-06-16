import { useQuery } from '@tanstack/react-query';
import { api } from '@/services';
import { useStockStore } from '@/stores';
import { useEffect } from 'react';

export function useMarketIndices() {
  const setIndices = useStockStore((s) => s.setIndices);
  const query = useQuery({
    queryKey: ['indices'],
    queryFn: () => api.getIndices(),
    refetchInterval: 3000,
    staleTime: 2000,
  });

  useEffect(() => {
    if (query.data) setIndices(query.data);
  }, [query.data, setIndices]);

  return query;
}

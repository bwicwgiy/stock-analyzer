import { useQuery } from '@tanstack/react-query';
import { api } from '@/services';
import { useStockStore } from '@/stores';
import { useEffect } from 'react';

export function useStockQuote(code: string | null) {
  const updateQuote = useStockStore((s) => s.updateQuote);

  const query = useQuery({
    queryKey: ['quote', code],
    queryFn: () => api.getQuote(code!),
    enabled: !!code,
    refetchInterval: 3000,
    staleTime: 2000,
  });

  useEffect(() => {
    if (query.data) updateQuote(query.data);
  }, [query.data, updateQuote]);

  return query;
}

export function useWatchlistQuotes(codes: string[]) {
  const setQuotes = useStockStore((s) => s.setQuotes);

  const query = useQuery({
    queryKey: ['quotes', codes],
    queryFn: () => api.getQuotes(codes),
    enabled: codes.length > 0,
    refetchInterval: 3000,
    staleTime: 2000,
  });

  useEffect(() => {
    if (query.data) setQuotes(query.data);
  }, [query.data, setQuotes]);

  return query;
}

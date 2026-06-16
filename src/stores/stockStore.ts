import { create } from 'zustand';
import type { StockQuote, MarketIndex, WatchlistGroup } from '@/types';

interface StockState {
  selectedStock: string | null;
  watchlist: WatchlistGroup[];
  quotes: Record<string, StockQuote>;
  indices: MarketIndex[];
  selectStock: (code: string | null) => void;
  setQuotes: (quotes: StockQuote[]) => void;
  updateQuote: (quote: StockQuote) => void;
  setIndices: (indices: MarketIndex[]) => void;
  addToWatchlist: (groupName: string, stockCode: string) => void;
  removeFromWatchlist: (stockCode: string) => void;
  reorderWatchlist: (groupName: string, codes: string[]) => void;
}

export const useStockStore = create<StockState>((set) => ({
  selectedStock: null,
  watchlist: [{ id: 'default', name: '默认', stockCodes: [] }],
  quotes: {},
  indices: [],
  selectStock: (code) => set({ selectedStock: code }),
  setQuotes: (quotes) =>
    set((state) => {
      const map = { ...state.quotes };
      quotes.forEach((q) => (map[q.code] = q));
      return { quotes: map };
    }),
  updateQuote: (quote) =>
    set((state) => ({
      quotes: { ...state.quotes, [quote.code]: quote },
    })),
  setIndices: (indices) => set({ indices }),
  addToWatchlist: (groupName, stockCode) =>
    set((state) => ({
      watchlist: state.watchlist.map((g) =>
        g.name === groupName && !g.stockCodes.includes(stockCode)
          ? { ...g, stockCodes: [...g.stockCodes, stockCode] }
          : g
      ),
    })),
  removeFromWatchlist: (stockCode) =>
    set((state) => ({
      watchlist: state.watchlist.map((g) => ({
        ...g,
        stockCodes: g.stockCodes.filter((c) => c !== stockCode),
      })),
    })),
  reorderWatchlist: (groupName, codes) =>
    set((state) => ({
      watchlist: state.watchlist.map((g) =>
        g.name === groupName ? { ...g, stockCodes: codes } : g
      ),
    })),
}));

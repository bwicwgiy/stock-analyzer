import { useState, useRef, useEffect } from 'react';
import { useModeStore, useStockStore } from '@/stores';
import { api } from '@/services';
import type { StockQuote } from '@/types';

export function Navbar() {
  const { mode, toggle } = useModeStore();
  const selectStock = useStockStore((s) => s.selectStock);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<StockQuote[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearch = async (value: string) => {
    setQuery(value);
    if (value.trim().length > 0) {
      const data = await api.searchStocks(value.trim());
      setResults(data);
      setShowDropdown(true);
    } else {
      setResults([]);
      setShowDropdown(false);
    }
  };

  const handleSelect = (stock: StockQuote) => {
    selectStock(stock.code);
    setQuery('');
    setShowDropdown(false);
  };

  return (
    <header className={`flex items-center justify-between px-3 border-b shrink-0 ${
      mode === 'terminal'
        ? 'h-9 bg-[#0F0F0F] border-[#252525]'
        : 'h-14 bg-white dark:bg-card-dark border-gray-200 dark:border-gray-700'
    }`}>
      <div className="flex items-center gap-4">
        <h1 className={`font-bold text-brand ${mode === 'terminal' ? 'text-sm' : 'text-lg'}`}>GP Analyzer</h1>
        <div ref={searchRef} className="relative">
          <input
            type="text"
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            onFocus={() => results.length > 0 && setShowDropdown(true)}
            placeholder="搜索股票代码/名称..."
            className={`rounded border bg-gray-50 dark:bg-[#1A1A1A] text-text-primary focus:outline-none focus:ring-1 focus:ring-brand ${
              mode === 'terminal'
                ? 'w-44 px-2 py-0.5 text-xs border-[#333]'
                : 'w-64 px-3 py-1.5 text-sm border-gray-300 dark:border-gray-600'
            }`}
          />
          {showDropdown && results.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-card-dark border border-gray-200 dark:border-gray-600 rounded-md shadow-lg z-50 max-h-64 overflow-y-auto">
              {results.map((stock) => (
                <button
                  key={stock.code}
                  onClick={() => handleSelect(stock)}
                  className="w-full text-left px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 border-b border-gray-100 dark:border-gray-700 last:border-0"
                >
                  <span className="text-sm font-medium text-text-primary">{stock.name}</span>
                  <span className="text-xs text-text-muted ml-2">{stock.code}</span>
                  <span className={`text-xs ml-2 font-mono ${stock.change >= 0 ? 'text-rise' : 'text-fall'}`}>
                    {stock.change >= 0 ? '+' : ''}{stock.changePercent.toFixed(2)}%
                  </span>
                </button>
              ))}
            </div>
          )}
          {showDropdown && query && results.length === 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-card-dark border border-gray-200 dark:border-gray-600 rounded-md shadow-lg z-50 p-3 text-sm text-text-muted text-center">
              未找到匹配股票
            </div>
          )}
        </div>
      </div>
      <div className="flex items-center gap-3">
        <button
          onClick={toggle}
          className={`flex items-center gap-1 rounded-full font-medium transition-colors ${
            mode === 'terminal'
              ? 'px-2 py-0.5 text-[11px] bg-[#252525] text-[#999]'
              : 'px-3 py-1.5 text-sm gap-1.5 bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'
          }`}
        >
          {mode === 'dashboard' ? '简洁模式' : '专业模式'}
        </button>
      </div>
    </header>
  );
}

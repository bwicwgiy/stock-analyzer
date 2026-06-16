import { useModeStore } from '@/stores';

export function Navbar() {
  const { mode, toggle } = useModeStore();

  return (
    <header className="h-14 flex items-center justify-between px-4 bg-white dark:bg-card-dark border-b border-gray-200 dark:border-gray-700 shrink-0">
      <div className="flex items-center gap-4">
        <h1 className="text-lg font-bold text-brand">GP Analyzer</h1>
        <input
          type="text"
          placeholder="🔍 搜索股票代码/名称..."
          className="w-64 px-3 py-1.5 text-sm rounded-md border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-text-primary focus:outline-none focus:ring-2 focus:ring-brand"
        />
      </div>
      <div className="flex items-center gap-3">
        <button
          onClick={toggle}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
            mode === 'dashboard'
              ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'
              : 'bg-slate-700 text-slate-200'
          }`}
        >
          {mode === 'dashboard' ? '📊 简洁' : '📈 专业'}
        </button>
      </div>
    </header>
  );
}

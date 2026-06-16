import { useState, useEffect, useCallback } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useModeStore, useTradeStore } from '@/stores';
import { useKeyboard } from '@/hooks/useKeyboard';
import { api } from '@/services';
import { DashboardShell } from './DashboardShell';
import { TerminalShell } from './TerminalShell';
import { MobileTabBar } from './MobileTabBar';
import { ShortcutsOverlay } from './ShortcutsOverlay';
import { ToastContainer } from '@/components/ui/Toast';
import { WatchlistPanel } from '@/components/watchlist/WatchlistPanel';
import { ChartPanel } from '@/components/charts/ChartPanel';
import { NewsPanel } from '@/components/news/NewsPanel';
import { NewsFeed } from '@/components/news/NewsFeed';
import { BottomCards } from '@/components/dashboard/BottomCards';
import { OrderPanel } from '@/components/trade/OrderPanel';
import { MarketIndexBar } from '@/components/watchlist/MarketIndexBar';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
});

function MobileTabContent({ tab }: { tab: string }) {
  switch (tab) {
    case 'watchlist': return <WatchlistPanel />;
    case 'market': return <ChartPanel />;
    case 'trade': return <OrderPanel />;
    case 'news': return <NewsFeed />;
    default: return null;
  }
}

export default function App() {
  const { mode, toggle } = useModeStore();
  const { setPositions, setAsset, addPendingOrder } = useTradeStore();
  useKeyboard('m', true, toggle);

  const [mobileTab, setMobileTab] = useState('watchlist');
  const [showShortcuts, setShowShortcuts] = useState(false);
  const toggleShortcuts = useCallback(() => setShowShortcuts((v) => !v), []);

  // 启动时加载持仓和资产数据
  useEffect(() => {
    api.getPositions().then(setPositions);
    api.getAssetSummary().then(setAsset);
    api.getPendingOrders().then((orders) => {
      orders.forEach((o) => addPendingOrder(o));
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const root = document.documentElement;
    if (mode === 'terminal') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [mode]);

  // ? 键打开快捷键帮助
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === '?' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        toggleShortcuts();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [toggleShortcuts]);

  const watchlistPanel = (
    <div className="flex flex-col h-full">
      <MarketIndexBar />
      <WatchlistPanel />
    </div>
  );

  const chartPanel = <ChartPanel />;
  const newsPanel = <NewsPanel />;
  const bottomCards = <BottomCards />;
  const mobileTabBar = <MobileTabBar activeTab={mobileTab} onTabChange={setMobileTab} />;

  return (
    <QueryClientProvider client={queryClient}>
      <ShortcutsOverlay open={showShortcuts} onClose={() => setShowShortcuts(false)} />
      <ToastContainer />
      {mode === 'dashboard' ? (
        <DashboardShell
          watchlistPanel={watchlistPanel}
          chartPanel={chartPanel}
          newsPanel={newsPanel}
          bottomCards={bottomCards}
          mobileTabBar={mobileTabBar}
          mobileContent={<MobileTabContent tab={mobileTab} />}
        />
      ) : (
        <TerminalShell
          chartPanel={chartPanel}
          mobileTabBar={mobileTabBar}
          mobileContent={<MobileTabContent tab={mobileTab} />}
        />
      )}
    </QueryClientProvider>
  );
}

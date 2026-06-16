import { useState, useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useModeStore } from '@/stores';
import { useKeyboard } from '@/hooks/useKeyboard';
import { DashboardShell } from './DashboardShell';
import { TerminalShell } from './TerminalShell';
import { MobileTabBar } from './MobileTabBar';
import { ToastContainer } from '@/components/ui/Toast';
import { WatchlistPanel } from '@/components/watchlist/WatchlistPanel';
import { ChartPanel } from '@/components/charts/ChartPanel';
import { NewsPanel } from '@/components/news/NewsPanel';
import { NewsFeed } from '@/components/news/NewsFeed';
import { BottomCards } from '@/components/dashboard/BottomCards';
import { PriceBoard } from '@/components/trade/PriceBoard';
import { OrderPanel } from '@/components/trade/OrderPanel';
import { BottomTradePanel } from '@/components/terminal/BottomTradePanel';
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
  useKeyboard('m', true, toggle);

  const [mobileTab, setMobileTab] = useState('watchlist');

  useEffect(() => {
    const root = document.documentElement;
    if (mode === 'terminal') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [mode]);

  const watchlistPanel = (
    <div className="flex flex-col h-full">
      <MarketIndexBar />
      <WatchlistPanel />
    </div>
  );

  const chartPanel = <ChartPanel />;
  const newsPanel = <NewsPanel />;
  const bottomCards = <BottomCards />;
  const priceBoard = <PriceBoard />;
  const bottomPanel = <BottomTradePanel />;
  const mobileTabBar = <MobileTabBar activeTab={mobileTab} onTabChange={setMobileTab} />;

  return (
    <QueryClientProvider client={queryClient}>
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
          watchlistPanel={watchlistPanel}
          chartPanel={chartPanel}
          priceBoard={priceBoard}
          bottomPanel={bottomPanel}
          mobileTabBar={mobileTabBar}
          mobileContent={<MobileTabContent tab={mobileTab} />}
        />
      )}
    </QueryClientProvider>
  );
}

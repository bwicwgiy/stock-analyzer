import type { ReactNode } from 'react';
import { Navbar } from './Navbar';

interface DashboardShellProps {
  watchlistPanel: ReactNode;
  chartPanel: ReactNode;
  newsPanel: ReactNode;
  bottomCards: ReactNode;
  mobileTabBar: ReactNode;
  mobileContent: ReactNode;
}

export function DashboardShell({ watchlistPanel, chartPanel, newsPanel, bottomCards, mobileTabBar, mobileContent }: DashboardShellProps) {
  return (
    <div className="h-screen flex flex-col bg-bg-light dark:bg-bg-dark text-text-primary">
      <Navbar />
      <div className="hidden lg:flex flex-1 overflow-hidden">
        <aside className="w-80 shrink-0 border-r border-gray-200 dark:border-gray-700 overflow-y-auto">
          {watchlistPanel}
        </aside>
        <main className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 p-4 overflow-hidden">
            {chartPanel}
          </div>
          <div className="h-36 border-t border-gray-200 dark:border-gray-700 p-3 flex gap-3 overflow-x-auto">
            {bottomCards}
          </div>
        </main>
        <aside className="w-72 shrink-0 border-l border-gray-200 dark:border-gray-700 overflow-y-auto">
          {newsPanel}
        </aside>
      </div>
      <div className="lg:hidden flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 p-3 overflow-y-auto space-y-3">
          {mobileContent}
        </main>
        {mobileTabBar}
      </div>
    </div>
  );
}

import type { ReactNode } from 'react';
import { Navbar } from './Navbar';

interface TerminalShellProps {
  watchlistPanel: ReactNode;
  chartPanel: ReactNode;
  priceBoard: ReactNode;
  bottomPanel: ReactNode;
  mobileTabBar: ReactNode;
  mobileContent: ReactNode;
}

export function TerminalShell({ watchlistPanel, chartPanel, priceBoard, bottomPanel, mobileTabBar, mobileContent }: TerminalShellProps) {
  return (
    <div className="h-screen flex flex-col bg-bg-dark text-text-primary">
      <Navbar />
      <div className="hidden lg:flex flex-1 overflow-hidden">
        <aside className="w-72 shrink-0 border-r border-gray-700 overflow-y-auto bg-card-dark">
          {watchlistPanel}
        </aside>
        <main className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 flex overflow-hidden">
            <div className="flex-1 overflow-hidden border-r border-gray-700">
              {chartPanel}
            </div>
            <aside className="w-56 shrink-0 overflow-y-auto bg-card-dark">
              {priceBoard}
            </aside>
          </div>
          <div className="h-60 border-t border-gray-700 overflow-y-auto bg-card-dark">
            {bottomPanel}
          </div>
        </main>
      </div>
      <div className="lg:hidden flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 p-2 overflow-y-auto space-y-2 bg-bg-dark">
          {mobileContent}
        </main>
        {mobileTabBar}
      </div>
    </div>
  );
}

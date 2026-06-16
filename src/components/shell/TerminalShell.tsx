import type { ReactNode } from 'react';
import { Navbar } from './Navbar';
import { StatusBar } from '@/components/terminal/StatusBar';
import { ProWatchlist } from '@/components/terminal/ProWatchlist';
import { RankingPanel } from '@/components/terminal/RankingPanel';
import { NewsTicker } from '@/components/terminal/NewsTicker';
import { AnalysisPanel } from '@/components/terminal/AnalysisPanel';
import { PriceBoard } from '@/components/trade/PriceBoard';
import { BottomTradePanel } from '@/components/terminal/BottomTradePanel';

interface TerminalShellProps {
  chartPanel: ReactNode;
  mobileTabBar: ReactNode;
  mobileContent: ReactNode;
}

export function TerminalShell({ chartPanel, mobileTabBar, mobileContent }: TerminalShellProps) {
  return (
    <div className="h-screen flex flex-col bg-[#0A0A0A] text-text-primary">
      {/* 顶部状态条 - 指数行情 */}
      <StatusBar />

      {/* 导航栏 - 压缩高度 */}
      <Navbar />

      {/* 桌面端：Bloomberg 风格三栏密集布局 */}
      <div className="hidden lg:flex flex-1 overflow-hidden">
        {/* 左栏：自选股列表 - 多列数据 */}
        <aside className="w-[420px] shrink-0 border-r border-[#252525] overflow-hidden bg-[#0F0F0F] flex flex-col">
          <ProWatchlist />
        </aside>

        {/* 中栏：图表区 */}
        <main className="flex-1 flex flex-col overflow-hidden bg-black">
          {/* 图表主体 */}
          <div className="flex-1 overflow-hidden">
            {chartPanel}
          </div>
          {/* 底部持仓面板 */}
          <div className="h-44 border-t border-[#252525] overflow-hidden bg-[#0F0F0F]">
            <BottomTradePanel />
          </div>
        </main>

        {/* 右栏：盘口 + 涨跌榜 + 增强分析 */}
        <aside className="w-[240px] shrink-0 border-l border-[#252525] overflow-y-auto bg-[#0F0F0F] flex flex-col">
          <PriceBoard />
          <RankingPanel />
          <AnalysisPanel />
        </aside>
      </div>

      {/* 移动端 */}
      <div className="lg:hidden flex-1 flex flex-col overflow-hidden bg-bg-dark">
        <main className="flex-1 p-1 overflow-y-auto">
          {mobileContent}
        </main>
        {mobileTabBar}
      </div>

      {/* 底部滚动新闻条 */}
      <NewsTicker />
    </div>
  );
}

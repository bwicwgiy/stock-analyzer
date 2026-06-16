# 股票分析界面 — 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建全平台响应式股票分析交易平台，支持散户简洁模式和专业交易员密集模式一键切换。

**Architecture:** React 18 + TypeScript + Tailwind CSS 前端应用。双 Shell 架构（DashboardShell / TerminalShell）共享 Zustand stores 和 API 服务层。数据通过 TanStack Query 管理轮询和缓存，K线图使用 lightweight-charts Canvas 渲染。API 适配器模式隔离数据源。

**Tech Stack:** React 18, TypeScript, Tailwind CSS 3, Zustand, TanStack Query, lightweight-charts (TradingView), React Router v6, Vite

---

## Phase 0: 项目初始化

### Task 1: 使用 Vite 脚手架创建 React + TypeScript 项目

**Files:**
- Create: `E:\gp_demo\*` (project scaffold)

- [ ] **Step 1: 运行 Vite 脚手架命令**

```bash
cd /e/gp_demo
npm create vite@latest . -- --template react-ts
```

Expected: 在当前目录生成 Vite React TypeScript 项目骨架。

- [ ] **Step 2: 安装基础依赖**

```bash
cd /e/gp_demo
npm install
```

Expected: node_modules 安装完成，无报错。

- [ ] **Step 3: 验证脚手架可运行**

```bash
npm run dev
```

Expected: Vite dev server 启动，访问 localhost 看到默认 Vite 页面。验证后 Ctrl+C 停止。

- [ ] **Step 4: 清理默认文件**

```bash
rm -f src/App.css src/index.css src/assets/react.svg public/vite.svg
```

Expected: 删除 Vite 默认模板文件。

- [ ] **Step 5: Commit**

```bash
git init
git add -A
git commit -m "chore: scaffold Vite React TypeScript project"
```

---

### Task 2: 安装项目依赖并配置 Tailwind CSS

**Files:**
- Create: `tailwind.config.js`
- Create: `postcss.config.js`
- Modify: `src/index.css`

- [ ] **Step 1: 安装 Tailwind CSS 和相关依赖**

```bash
cd /e/gp_demo
npm install tailwindcss @tailwindcss/vite zustand @tanstack/react-query lightweight-charts react-router-dom
```

Expected: 所有依赖安装成功。

- [ ] **Step 2: 配置 Vite + Tailwind**

编辑 `vite.config.ts`:

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

- [ ] **Step 3: 写入 Tailwind 基础样式**

写入 `src/index.css`:

```css
@import "tailwindcss";

@theme {
  --color-rise: #DC2626;
  --color-fall: #16A34A;
  --color-flat: #6B7280;
  --color-brand: #2563EB;
  --color-brand-dark: #1D4ED8;
  --color-bg-light: #F8FAFC;
  --color-bg-dark: #0F172A;
  --color-card-dark: #1E293B;
  --color-text-primary: #0F172A;
  --color-text-secondary: #475569;
  --color-text-muted: #94A3B8;
  --font-mono: 'JetBrains Mono', monospace;
  --font-sans: 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

@layer base {
  html.dark {
    --color-text-primary: #F1F5F9;
    --color-text-secondary: #94A3B8;
    --color-text-muted: #64748B;
  }
}
```

- [ ] **Step 4: Commit**

```bash
git add -A && git commit -m "chore: configure Tailwind CSS and install dependencies"
```

---

### Task 3: 创建项目目录结构和路径别名

**Files:**
- Create: 目录结构（空目录 + placeholder）
- Modify: `vite.config.ts` (path aliases)
- Modify: `tsconfig.json` (path aliases)

- [ ] **Step 1: 创建完整目录结构**

```bash
cd /e/gp_demo
mkdir -p src/{components/{shell,dashboard,terminal,charts,watchlist,trade,news,ui},hooks,stores,services/adapters,types,utils}
```

- [ ] **Step 2: 配置路径别名**

修改 `vite.config.ts`，在 `defineConfig` 中添加 resolve:

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
```

修改 `tsconfig.json`，在 `compilerOptions` 中添加:

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  }
}
```

修改 `tsconfig.app.json`，确保 `compilerOptions` 包含:

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  }
}
```

- [ ] **Step 3: Commit**

```bash
git add -A && git commit -m "chore: create project structure and path aliases"
```

---

## Phase 1: 基础设施层

### Task 4: 定义核心 TypeScript 类型

**Files:**
- Create: `src/types/stock.ts`
- Create: `src/types/chart.ts`
- Create: `src/types/trade.ts`
- Create: `src/types/news.ts`
- Create: `src/types/index.ts`

- [ ] **Step 1: 定义股票行情类型**

写入 `src/types/stock.ts`:

```typescript
export interface StockQuote {
  code: string;        // 股票代码，如 '600519'
  name: string;        // 股票名称
  market: Market;      // 所属市场
  price: number;       // 当前价
  open: number;        // 开盘价
  high: number;        // 最高价
  low: number;         // 最低价
  preClose: number;    // 昨收价
  volume: number;      // 成交量（手）
  amount: number;      // 成交额
  change: number;      // 涨跌额
  changePercent: number;// 涨跌幅 %
  turnover: number;    // 换手率 %
  amplitude: number;   // 振幅 %
}

export type Market = 'SH' | 'SZ' | 'HK' | 'US';

export interface MarketIndex {
  code: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
}

export interface WatchlistGroup {
  id: string;
  name: string;
  stockCodes: string[];
}
```

- [ ] **Step 2: 定义图表类型**

写入 `src/types/chart.ts`:

```typescript
export interface KlineData {
  time: string;        // ISO 日期
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export type KPeriod = '1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month';

export type IndicatorType = 'MA' | 'MACD' | 'KDJ' | 'RSI' | 'BOLL' | 'WR' | 'OBV' | 'CCI';

export interface IndicatorConfig {
  type: IndicatorType;
  params: Record<string, number>;  // 如 MA: { periods: [5,10,20,60] }, MACD: { fast: 12, slow: 26, signal: 9 }
  visible: boolean;
}

export type DrawingTool = 'trendLine' | 'horizontalLine' | 'fibonacci' | 'rectangle';
```

- [ ] **Step 3: 定义交易类型**

写入 `src/types/trade.ts`:

```typescript
export type OrderDirection = 'buy' | 'sell';
export type OrderType = 'limit' | 'market' | 'stop';

export interface OrderParams {
  stockCode: string;
  direction: OrderDirection;
  type: OrderType;
  price: number;
  quantity: number;
}

export interface OrderResult {
  orderId: string;
  status: 'filled' | 'pending' | 'rejected';
  message: string;
  timestamp: string;
}

export interface Position {
  stockCode: string;
  stockName: string;
  quantity: number;
  avgCost: number;
  currentPrice: number;
  marketValue: number;
  pnl: number;
  pnlPercent: number;
}

export interface PendingOrder {
  orderId: string;
  stockCode: string;
  stockName: string;
  direction: OrderDirection;
  type: OrderType;
  price: number;
  quantity: number;
  filledQuantity: number;
  status: 'pending' | 'partial';
  createTime: string;
}

export interface AssetSummary {
  totalAsset: number;
  availableCash: number;
  marketValue: number;
  totalPnl: number;
  totalPnlPercent: number;
}
```

- [ ] **Step 4: 定义资讯类型**

写入 `src/types/news.ts`:

```typescript
export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  source: string;
  url: string;
  publishTime: string;
  relatedStocks: string[];
  sentiment: 'positive' | 'negative' | 'neutral';
}

export interface Announcement {
  id: string;
  stockCode: string;
  stockName: string;
  title: string;
  type: 'earnings' | 'dividend' | 'restructure' | 'other';
  publishTime: string;
  url: string;
}

export interface EarningsEvent {
  stockCode: string;
  stockName: string;
  reportDate: string;
  expectedEPS?: number;
  actualEPS?: number;
}

export interface NewsFilter {
  tab: 'headlines' | 'watchlist' | 'industry' | 'earnings';
  keyword?: string;
  dateRange?: { start: string; end: string };
}
```

- [ ] **Step 5: 统一导出**

写入 `src/types/index.ts`:

```typescript
export * from './stock';
export * from './chart';
export * from './trade';
export * from './news';
```

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat: define core TypeScript types for stock, chart, trade, and news"
```

---

### Task 5: 创建 Zustand Stores

**Files:**
- Create: `src/stores/modeStore.ts`
- Create: `src/stores/stockStore.ts`
- Create: `src/stores/tradeStore.ts`
- Create: `src/stores/index.ts`

- [ ] **Step 1: 创建模式切换 Store**

写入 `src/stores/modeStore.ts`:

```typescript
import { create } from 'zustand';

type Mode = 'dashboard' | 'terminal';

interface ModeState {
  mode: Mode;
  toggle: () => void;
  setMode: (mode: Mode) => void;
}

const savedMode = (localStorage.getItem('app-mode') as Mode) || 'dashboard';

export const useModeStore = create<ModeState>((set) => ({
  mode: savedMode,
  toggle: () =>
    set((state) => {
      const next = state.mode === 'dashboard' ? 'terminal' : 'dashboard';
      localStorage.setItem('app-mode', next);
      return { mode: next };
    }),
  setMode: (mode) => {
    localStorage.setItem('app-mode', mode);
    set({ mode });
  },
}));
```

- [ ] **Step 2: 创建股票数据 Store**

写入 `src/stores/stockStore.ts`:

```typescript
import { create } from 'zustand';
import type { StockQuote, MarketIndex, WatchlistGroup } from '@/types';

interface StockState {
  selectedStock: string | null;
  watchlist: WatchlistGroup[];
  quotes: Record<string, StockQuote>;
  indices: MarketIndex[];
  // 操作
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
```

- [ ] **Step 3: 创建交易 Store**

写入 `src/stores/tradeStore.ts`:

```typescript
import { create } from 'zustand';
import type { Position, PendingOrder, OrderResult, AssetSummary } from '@/types';

interface TradeState {
  positions: Position[];
  pendingOrders: PendingOrder[];
  asset: AssetSummary | null;
  setPositions: (positions: Position[]) => void;
  addPendingOrder: (order: PendingOrder) => void;
  removePendingOrder: (orderId: string) => void;
  setAsset: (asset: AssetSummary) => void;
}

export const useTradeStore = create<TradeState>((set) => ({
  positions: [],
  pendingOrders: [],
  asset: null,
  setPositions: (positions) => set({ positions }),
  addPendingOrder: (order) =>
    set((state) => ({
      pendingOrders: [order, ...state.pendingOrders],
    })),
  removePendingOrder: (orderId) =>
    set((state) => ({
      pendingOrders: state.pendingOrders.filter((o) => o.orderId !== orderId),
    })),
  setAsset: (asset) => set({ asset }),
}));
```

- [ ] **Step 4: 统一导出 Stores**

写入 `src/stores/index.ts`:

```typescript
export { useModeStore } from './modeStore';
export { useStockStore } from './stockStore';
export { useTradeStore } from './tradeStore';
```

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: create Zustand stores for mode, stock, and trade state"
```

---

### Task 6: 创建 API 服务层（含 Mock 适配器）

**Files:**
- Create: `src/services/types.ts`
- Create: `src/services/api.ts`
- Create: `src/services/adapters/mock.ts`
- Create: `src/services/index.ts`

- [ ] **Step 1: 定义 API 接口类型**

写入 `src/services/types.ts`:

```typescript
import type { StockQuote, MarketIndex, KlineData, KPeriod, OrderParams, OrderResult, Position, PendingOrder, AssetSummary, NewsItem, Announcement, NewsFilter } from '@/types';

export interface StockAPI {
  getQuote(code: string): Promise<StockQuote>;
  getQuotes(codes: string[]): Promise<StockQuote[]>;
  getIndices(): Promise<MarketIndex[]>;
  getKline(code: string, period: KPeriod, start?: string, end?: string): Promise<KlineData[]>;
  searchStocks(keyword: string): Promise<StockQuote[]>;
  submitOrder(params: OrderParams): Promise<OrderResult>;
  cancelOrder(orderId: string): Promise<boolean>;
  getPositions(): Promise<Position[]>;
  getPendingOrders(): Promise<PendingOrder[]>;
  getAssetSummary(): Promise<AssetSummary>;
  getNews(filter: NewsFilter): Promise<NewsItem[]>;
  getAnnouncements(stockCode?: string): Promise<Announcement[]>;
}
```

- [ ] **Step 2: 创建 Mock 适配器**

写入 `src/services/adapters/mock.ts`:

```typescript
import type { StockAPI } from '../types';
import type { StockQuote, MarketIndex, KlineData, KPeriod, OrderParams, OrderResult, Position, PendingOrder, AssetSummary, NewsItem, Announcement, NewsFilter } from '@/types';

function randPrice(base: number): number {
  return +(base + (Math.random() - 0.5) * base * 0.02).toFixed(2);
}

const MOCK_STOCKS: Record<string, { name: string; base: number }> = {
  '600519': { name: '贵州茅台', base: 1850 },
  '300750': { name: '宁德时代', base: 210 },
  '002594': { name: '比亚迪', base: 285 },
  '000858': { name: '五粮液', base: 156 },
  '601318': { name: '中国平安', base: 48 },
  '600036': { name: '招商银行', base: 38 },
  '000333': { name: '美的集团', base: 62 },
  '600276': { name: '恒瑞医药', base: 52 },
};

function mockQuote(code: string): StockQuote {
  const info = MOCK_STOCKS[code] || { name: code, base: 50 };
  const preClose = info.base;
  const price = randPrice(preClose);
  return {
    code,
    name: info.name,
    market: code.startsWith('6') ? 'SH' : 'SZ',
    price,
    open: randPrice(preClose),
    high: +(price * 1.015).toFixed(2),
    low: +(price * 0.985).toFixed(2),
    preClose,
    volume: Math.floor(Math.random() * 500000) + 10000,
    amount: Math.floor(Math.random() * 5000000000),
    change: +(price - preClose).toFixed(2),
    changePercent: +(((price - preClose) / preClose) * 100).toFixed(2),
    turnover: +(Math.random() * 3).toFixed(2),
    amplitude: +(Math.random() * 5).toFixed(2),
  };
}

export const mockAPI: StockAPI = {
  async getQuote(code) { return mockQuote(code); },
  async getQuotes(codes) { return codes.map(mockQuote); },
  async getIndices() {
    return [
      { code: '000001', name: '上证指数', price: randPrice(3350), change: +(Math.random() * 20 - 10).toFixed(2), changePercent: +(Math.random() * 0.6 - 0.3).toFixed(2) },
      { code: '399001', name: '深证成指', price: randPrice(10800), change: +(Math.random() * 60 - 30).toFixed(2), changePercent: +(Math.random() * 0.6 - 0.3).toFixed(2) },
      { code: '399006', name: '创业板指', price: randPrice(2150), change: +(Math.random() * 12 - 6).toFixed(2), changePercent: +(Math.random() * 0.6 - 0.3).toFixed(2) },
      { code: 'HSI', name: '恒生指数', price: randPrice(19800), change: +(Math.random() * 80 - 40).toFixed(2), changePercent: +(Math.random() * 0.4 - 0.2).toFixed(2) },
    ];
  },
  async getKline(code, period) {
    const base = MOCK_STOCKS[code]?.base || 50;
    const count = period === '1m' ? 240 : period === '5m' ? 48 : period === 'day' ? 60 : 30;
    const data: KlineData[] = [];
    let price = base * (0.7 + Math.random() * 0.3);
    for (let i = count; i >= 0; i--) {
      const open = price;
      const close = randPrice(open);
      const high = Math.max(open, close) * (1 + Math.random() * 0.015);
      const low = Math.min(open, close) * (1 - Math.random() * 0.015);
      const date = new Date();
      date.setDate(date.getDate() - i);
      data.push({
        time: date.toISOString().split('T')[0],
        open: +open.toFixed(2),
        high: +high.toFixed(2),
        low: +low.toFixed(2),
        close: +close.toFixed(2),
        volume: Math.floor(Math.random() * 1000000) + 100000,
      });
      price = close;
    }
    return data;
  },
  async searchStocks(keyword) {
    return Object.entries(MOCK_STOCKS)
      .filter(([code, info]) => code.includes(keyword) || info.name.includes(keyword))
      .map(([code]) => mockQuote(code));
  },
  async submitOrder(params) {
    return { orderId: `ORD${Date.now()}`, status: 'pending', message: '委托已提交', timestamp: new Date().toISOString() };
  },
  async cancelOrder(orderId) { return true; },
  async getPositions() {
    return Object.entries(MOCK_STOCKS).slice(0, 3).map(([code, info]) => {
      const price = randPrice(info.base);
      const cost = info.base * (0.9 + Math.random() * 0.2);
      return {
        stockCode: code, stockName: info.name, quantity: Math.floor(Math.random() * 5000) + 100,
        avgCost: +cost.toFixed(2), currentPrice: price,
        marketValue: +(price * (Math.floor(Math.random() * 5000) + 100)).toFixed(2),
        pnl: +((price - cost) * (Math.floor(Math.random() * 5000) + 100)).toFixed(2),
        pnlPercent: +(((price - cost) / cost) * 100).toFixed(2),
      };
    });
  },
  async getPendingOrders() {
    return [
      { orderId: 'ORD001', stockCode: '600519', stockName: '贵州茅台', direction: 'buy', type: 'limit', price: 1840, quantity: 100, filledQuantity: 0, status: 'pending', createTime: new Date().toISOString() },
    ];
  },
  async getAssetSummary() {
    return { totalAsset: 500000, availableCash: 200000, marketValue: 300000, totalPnl: 15000, totalPnlPercent: 5.2 };
  },
  async getNews(filter) {
    const news: NewsItem[] = [
      { id: '1', title: '贵州茅台发布2025年年报，营收增长15%', summary: '贵州茅台发布2025年度报告，实现营业收入1,650亿元，同比增长15%。', source: '证券时报', url: '#', publishTime: new Date().toISOString(), relatedStocks: ['600519'], sentiment: 'positive' },
      { id: '2', title: '新能源板块集体走强，宁德时代涨超5%', summary: '今日新能源板块表现活跃，宁德时代、比亚迪等龙头股涨幅居前。', source: '上海证券报', url: '#', publishTime: new Date().toISOString(), relatedStocks: ['300750', '002594'], sentiment: 'positive' },
      { id: '3', title: '央行宣布降准0.5个百分点', summary: '中国人民银行决定于2026年6月25日下调金融机构存款准备金率0.5个百分点。', source: '央行', url: '#', publishTime: new Date().toISOString(), relatedStocks: [], sentiment: 'positive' },
    ];
    if (filter.tab === 'watchlist') return news.filter((n) => n.relatedStocks.length > 0);
    return news;
  },
  async getAnnouncements(stockCode?) {
    const all: Announcement[] = [
      { id: 'a1', stockCode: '600519', stockName: '贵州茅台', title: '2025年年度报告摘要', type: 'earnings', publishTime: new Date().toISOString(), url: '#' },
      { id: 'a2', stockCode: '300750', stockName: '宁德时代', title: '关于签订重大合同的公告', type: 'other', publishTime: new Date().toISOString(), url: '#' },
    ];
    return stockCode ? all.filter((a) => a.stockCode === stockCode) : all;
  },
};
```

- [ ] **Step 3: 创建统一 API 导出**

写入 `src/services/api.ts`:

```typescript
import { mockAPI } from './adapters/mock';
import type { StockAPI } from './types';

// 当前使用 Mock 适配器，后续切换为真实 API 只需替换此处
export const api: StockAPI = mockAPI;
```

写入 `src/services/index.ts`:

```typescript
export { api } from './api';
export type { StockAPI } from './types';
```

- [ ] **Step 4: Commit**

```bash
git add -A && git commit -m "feat: create API service layer with mock adapter"
```

---

### Task 7: 创建工具函数

**Files:**
- Create: `src/utils/format.ts`
- Create: `src/utils/chart.ts`
- Create: `src/utils/index.ts`

- [ ] **Step 1: 创建格式化工具**

写入 `src/utils/format.ts`:

```typescript
/** 格式化价格：保留两位小数 */
export function formatPrice(price: number): string {
  return price.toFixed(2);
}

/** 格式化涨跌幅：+2.35% / -1.28% */
export function formatChangePercent(pct: number): string {
  const sign = pct > 0 ? '+' : '';
  return `${sign}${pct.toFixed(2)}%`;
}

/** 格式化涨跌额 */
export function formatChange(change: number): string {
  const sign = change > 0 ? '+' : '';
  return `${sign}${change.toFixed(2)}`;
}

/** 格式化成交量 */
export function formatVolume(vol: number): string {
  if (vol >= 1e8) return `${(vol / 1e8).toFixed(2)}亿`;
  if (vol >= 1e4) return `${(vol / 1e4).toFixed(0)}万`;
  return String(vol);
}

/** 格式化金额 */
export function formatAmount(amount: number): string {
  if (amount >= 1e12) return `${(amount / 1e12).toFixed(2)}万亿`;
  if (amount >= 1e8) return `${(amount / 1e8).toFixed(2)}亿`;
  if (amount >= 1e4) return `${(amount / 1e4).toFixed(0)}万`;
  return amount.toFixed(2);
}

/** 判断涨跌平 */
export function getTrend(change: number): 'up' | 'down' | 'flat' {
  if (change > 0) return 'up';
  if (change < 0) return 'down';
  return 'flat';
}
```

- [ ] **Step 2: 创建图表计算工具**

写入 `src/utils/chart.ts`:

```typescript
import type { KlineData } from '@/types';

/** 计算简单移动平均线 */
export function calcMA(data: KlineData[], period: number): (number | null)[] {
  const result: (number | null)[] = [];
  for (let i = 0; i < data.length; i++) {
    if (i < period - 1) {
      result.push(null);
    } else {
      let sum = 0;
      for (let j = i - period + 1; j <= i; j++) sum += data[j].close;
      result.push(+(sum / period).toFixed(2));
    }
  }
  return result;
}

/** 计算 MACD */
export function calcMACD(data: KlineData[], fast = 12, slow = 26, signal = 9): { dif: number; dea: number; macd: number }[] {
  const emaFast = calcEMA(data.map((d) => d.close), fast);
  const emaSlow = calcEMA(data.map((d) => d.close), slow);
  const dif = emaFast.map((v, i) => +(v - emaSlow[i]).toFixed(4));
  const dea = calcEMA(dif, signal);
  return dif.map((d, i) => ({
    dif: +d.toFixed(4),
    dea: +dea[i].toFixed(4),
    macd: +((d - dea[i]) * 2).toFixed(4),
  }));
}

/** 计算 RSI */
export function calcRSI(data: KlineData[], period = 14): (number | null)[] {
  const result: (number | null)[] = [];
  let avgGain = 0, avgLoss = 0;
  for (let i = 1; i < data.length; i++) {
    const change = data[i].close - data[i - 1].close;
    if (i <= period) {
      avgGain += Math.max(change, 0);
      avgLoss += Math.max(-change, 0);
      if (i === period) {
        avgGain /= period;
        avgLoss /= period;
        result.push(+(100 - 100 / (1 + avgGain / (avgLoss || 0.001))).toFixed(2));
      } else {
        result.push(null);
      }
    } else {
      avgGain = (avgGain * (period - 1) + Math.max(change, 0)) / period;
      avgLoss = (avgLoss * (period - 1) + Math.max(-change, 0)) / period;
      result.push(+(100 - 100 / (1 + avgGain / (avgLoss || 0.001))).toFixed(2));
    }
  }
  return result;
}

function calcEMA(values: number[], period: number): number[] {
  const k = 2 / (period + 1);
  const result: number[] = [values[0]];
  for (let i = 1; i < values.length; i++) {
    result.push(+(values[i] * k + result[i - 1] * (1 - k)).toFixed(4));
  }
  return result;
}
```

写入 `src/utils/index.ts`:

```typescript
export * from './format';
export * from './chart';
```

- [ ] **Step 3: Commit**

```bash
git add -A && git commit -m "feat: add utility functions for formatting and chart calculations"
```

---

### Task 8: 创建共享 UI 组件

**Files:**
- Create: `src/components/ui/PriceText.tsx`
- Create: `src/components/ui/ChangeBadge.tsx`
- Create: `src/components/ui/Card.tsx`
- Create: `src/components/ui/Modal.tsx`
- Create: `src/components/ui/Toast.tsx`

- [ ] **Step 1: 创建 PriceText（价格文本 + 闪烁动画）**

写入 `src/components/ui/PriceText.tsx`:

```typescript
import { useEffect, useRef, useState } from 'react';
import { formatPrice, getTrend } from '@/utils';

interface PriceTextProps {
  price: number;
  preClose?: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function PriceText({ price, preClose, size = 'md', className = '' }: PriceTextProps) {
  const [flash, setFlash] = useState<'up' | 'down' | null>(null);
  const prevPrice = useRef(price);

  useEffect(() => {
    if (prevPrice.current !== price) {
      setFlash(price > prevPrice.current ? 'up' : 'down');
      prevPrice.current = price;
      const timer = setTimeout(() => setFlash(null), 300);
      return () => clearTimeout(timer);
    }
  }, [price]);

  const trend = preClose ? getTrend(price - preClose) : 'flat';
  const colorClass = trend === 'up' ? 'text-rise' : trend === 'down' ? 'text-fall' : 'text-flat';
  const flashClass = flash === 'up' ? 'bg-red-100 dark:bg-red-900/40' : flash === 'down' ? 'bg-green-100 dark:bg-green-900/40' : '';
  const sizeClass = size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-2xl' : 'text-base';

  return (
    <span className={`font-mono tabular-nums ${sizeClass} ${colorClass} ${flashClass} transition-colors duration-300 rounded px-0.5 ${className}`}>
      {formatPrice(price)}
    </span>
  );
}
```

- [ ] **Step 2: 创建 ChangeBadge（涨跌幅徽章）**

写入 `src/components/ui/ChangeBadge.tsx`:

```typescript
import { formatChangePercent, formatChange, getTrend } from '@/utils';

interface ChangeBadgeProps {
  change: number;
  changePercent?: number;
  size?: 'sm' | 'md' | 'lg';
}

export function ChangeBadge({ change, changePercent, size = 'md' }: ChangeBadgeProps) {
  const trend = getTrend(change);
  const arrow = trend === 'up' ? '▲' : trend === 'down' ? '▼' : '—';
  const bgClass = trend === 'up' ? 'bg-red-50 text-rise dark:bg-red-900/20' : trend === 'down' ? 'bg-green-50 text-fall dark:bg-green-900/20' : 'bg-gray-100 text-flat dark:bg-gray-800';
  const sizeClass = size === 'sm' ? 'text-xs px-1.5 py-0.5' : size === 'lg' ? 'text-base px-3 py-1' : 'text-sm px-2 py-0.5';

  return (
    <span className={`inline-flex items-center gap-0.5 font-mono tabular-nums rounded ${bgClass} ${sizeClass}`}>
      {arrow} {formatChange(change)}{changePercent !== undefined && ` (${formatChangePercent(changePercent)})`}
    </span>
  );
}
```

- [ ] **Step 3: 创建 Card 组件**

写入 `src/components/ui/Card.tsx`:

```typescript
import { type ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export function Card({ children, className = '', padding = 'md' }: CardProps) {
  const padClass = { none: '', sm: 'p-2', md: 'p-4', lg: 'p-6' }[padding];
  return (
    <div className={`bg-white dark:bg-card-dark rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 ${padClass} ${className}`}>
      {children}
    </div>
  );
}
```

- [ ] **Step 4: 创建 Modal 组件**

写入 `src/components/ui/Modal.tsx`:

```typescript
import { type ReactNode, useEffect } from 'react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function Modal({ open, onClose, title, children, footer }: ModalProps) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    if (open) document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white dark:bg-card-dark rounded-lg shadow-xl max-w-md w-full mx-4">
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-700">
          <h3 className="font-semibold text-text-primary">{title}</h3>
          <button onClick={onClose} className="text-text-muted hover:text-text-primary text-xl leading-none">&times;</button>
        </div>
        <div className="px-4 py-3">{children}</div>
        {footer && <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-2">{footer}</div>}
      </div>
    </div>
  );
}
```

- [ ] **Step 5: 创建 Toast 组件和 Hook**

写入 `src/components/ui/Toast.tsx`:

```typescript
import { create } from 'zustand';

type ToastType = 'success' | 'error' | 'info';

interface Toast {
  id: string;
  type: ToastType;
  message: string;
}

interface ToastState {
  toasts: Toast[];
  addToast: (type: ToastType, message: string) => void;
  removeToast: (id: string) => void;
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  addToast: (type, message) => {
    const id = Math.random().toString(36).slice(2);
    set((s) => ({ toasts: [...s.toasts, { id, type, message }] }));
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 3000);
  },
  removeToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

export function ToastContainer() {
  const { toasts, removeToast } = useToastStore();
  return (
    <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`px-4 py-2 rounded-lg shadow-lg text-white text-sm cursor-pointer transition-opacity ${
            t.type === 'success' ? 'bg-green-600' : t.type === 'error' ? 'bg-red-600' : 'bg-blue-600'
          }`}
          onClick={() => removeToast(t.id)}
        >
          {t.message}
        </div>
      ))}
    </div>
  );
}
```

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat: create shared UI components (PriceText, ChangeBadge, Card, Modal, Toast)"
```

---

### Task 9: 创建自定义 Hooks

**Files:**
- Create: `src/hooks/useStockQuote.ts`
- Create: `src/hooks/useKline.ts`
- Create: `src/hooks/useMarketIndices.ts`
- Create: `src/hooks/useKeyboard.ts`

- [ ] **Step 1: 创建股票行情 Hook**

写入 `src/hooks/useStockQuote.ts`:

```typescript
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
```

- [ ] **Step 2: 创建K线数据 Hook**

写入 `src/hooks/useKline.ts`:

```typescript
import { useQuery } from '@tanstack/react-query';
import { api } from '@/services';
import type { KPeriod } from '@/types';

export function useKline(code: string | null, period: KPeriod) {
  return useQuery({
    queryKey: ['kline', code, period],
    queryFn: () => api.getKline(code!, period),
    enabled: !!code,
    staleTime: 60_000,
  });
}
```

- [ ] **Step 3: 创建市场指数 Hook**

写入 `src/hooks/useMarketIndices.ts`:

```typescript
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
```

- [ ] **Step 4: 创建键盘快捷键 Hook**

写入 `src/hooks/useKeyboard.ts`:

```typescript
import { useEffect } from 'react';

export function useKeyboard(key: string, ctrl: boolean, callback: () => void) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === key && e.ctrlKey === ctrl) {
        e.preventDefault();
        callback();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [key, ctrl, callback]);
}
```

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: create custom hooks for stock quotes, kline, indices, and keyboard"
```

---

## Phase 2: App Shell 和布局

### Task 10: 创建 App 入口和路由 + DashboardShell

**Files:**
- Create: `src/components/shell/App.tsx`
- Create: `src/components/shell/Navbar.tsx`
- Create: `src/components/shell/DashboardShell.tsx`
- Modify: `src/main.tsx`

- [ ] **Step 1: 创建顶栏组件**

写入 `src/components/shell/Navbar.tsx`:

```typescript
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
```

- [ ] **Step 2: 创建 DashboardShell（简洁模式布局）**

写入 `src/components/shell/DashboardShell.tsx`:

```typescript
import type { ReactNode } from 'react';
import { Navbar } from './Navbar';

interface DashboardShellProps {
  watchlistPanel: ReactNode;
  chartPanel: ReactNode;
  newsPanel: ReactNode;
  bottomCards: ReactNode;
  mobileTabBar: ReactNode;
}

export function DashboardShell({ watchlistPanel, chartPanel, newsPanel, bottomCards, mobileTabBar }: DashboardShellProps) {
  return (
    <div className="h-screen flex flex-col bg-bg-light dark:bg-bg-dark text-text-primary">
      <Navbar />

      {/* 桌面端三栏布局 */}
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

      {/* 移动端 */}
      <div className="lg:hidden flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 p-3 overflow-y-auto space-y-3">
          <div className="min-h-[200px]">{chartPanel}</div>
        </main>
        {mobileTabBar}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: 创建 TerminalShell（专业模式布局）**

写入 `src/components/shell/TerminalShell.tsx`:

```typescript
import type { ReactNode } from 'react';
import { Navbar } from './Navbar';

interface TerminalShellProps {
  watchlistPanel: ReactNode;
  chartPanel: ReactNode;
  priceBoard: ReactNode;
  bottomPanel: ReactNode;
  mobileTabBar: ReactNode;
}

export function TerminalShell({ watchlistPanel, chartPanel, priceBoard, bottomPanel, mobileTabBar }: TerminalShellProps) {
  return (
    <div className="h-screen flex flex-col bg-bg-dark text-text-primary">
      <Navbar />

      {/* 桌面端：交易终端四象限 */}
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

      {/* 移动端 */}
      <div className="lg:hidden flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 p-2 overflow-y-auto space-y-2 bg-bg-dark">
          <div className="min-h-[250px]">{chartPanel}</div>
        </main>
        {mobileTabBar}
      </div>
    </div>
  );
}
```

- [ ] **Step 4: 创建移动端底部 Tab 导航**

写入 `src/components/shell/MobileTabBar.tsx`:

```typescript
interface MobileTabBarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const TABS = [
  { key: 'watchlist', label: '自选', icon: '⭐' },
  { key: 'market', label: '行情', icon: '📊' },
  { key: 'trade', label: '交易', icon: '💰' },
  { key: 'news', label: '资讯', icon: '📰' },
];

export function MobileTabBar({ activeTab, onTabChange }: MobileTabBarProps) {
  return (
    <nav className="lg:hidden h-14 flex items-center bg-white dark:bg-card-dark border-t border-gray-200 dark:border-gray-700 shrink-0">
      {TABS.map((tab) => (
        <button
          key={tab.key}
          onClick={() => onTabChange(tab.key)}
          className={`flex-1 flex flex-col items-center justify-center text-xs gap-0.5 ${
            activeTab === tab.key ? 'text-brand' : 'text-text-muted'
          }`}
        >
          <span className="text-lg">{tab.icon}</span>
          <span>{tab.label}</span>
        </button>
      ))}
    </nav>
  );
}
```

- [ ] **Step 5: 创建 App 入口**

写入 `src/components/shell/App.tsx`:

```typescript
import { useState, useCallback } from 'react';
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
import { BottomCards } from '@/components/dashboard/BottomCards';
import { PriceBoard } from '@/components/trade/PriceBoard';
import { BottomTradePanel } from '@/components/terminal/BottomTradePanel';
import { MarketIndexBar } from '@/components/watchlist/MarketIndexBar';
import { OrderPanel } from '@/components/trade/OrderPanel';
import { NewsFeed } from '@/components/news/NewsFeed';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
});

export default function App() {
  const { mode, toggle } = useModeStore();
  useKeyboard('m', true, toggle);

  const [mobileTab, setMobileTab] = useState('watchlist');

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

  // 移动端按 Tab 切换内容
  const mobileContent = () => {
    switch (mobileTab) {
      case 'trade': return <OrderPanel />;
      case 'news': return <NewsFeed />;
      default: return null;
    }
  };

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
        />
      ) : (
        <TerminalShell
          watchlistPanel={watchlistPanel}
          chartPanel={chartPanel}
          priceBoard={priceBoard}
          bottomPanel={bottomPanel}
          mobileTabBar={mobileTabBar}
        />
      )}
      <div className="lg:hidden">{mobileContent()}</div>
    </QueryClientProvider>
  );
}
```

- [ ] **Step 6: 更新 main.tsx**

写入 `src/main.tsx`:

```typescript
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from '@/components/shell/App';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

- [ ] **Step 7: Commit**

```bash
git add -A && git commit -m "feat: create App shell with dashboard/terminal layouts and mobile tab bar"
```

---

## Phase 3: 行情看板模块

### Task 11: 创建市场指数横条 + 自选股面板

**Files:**
- Create: `src/components/watchlist/MarketIndexBar.tsx`
- Create: `src/components/watchlist/WatchlistPanel.tsx`
- Create: `src/components/watchlist/StockRow.tsx`

- [ ] **Step 1: 创建市场指数横条**

写入 `src/components/watchlist/MarketIndexBar.tsx`:

```typescript
import { useMarketIndices } from '@/hooks/useMarketIndices';
import { useStockStore } from '@/stores';
import { ChangeBadge } from '@/components/ui/ChangeBadge';
import { PriceText } from '@/components/ui/PriceText';

export function MarketIndexBar() {
  useMarketIndices();
  const indices = useStockStore((s) => s.indices);

  return (
    <div className="flex gap-2 overflow-x-auto px-3 py-2 bg-gray-50 dark:bg-gray-900/60 border-b border-gray-200 dark:border-gray-700 text-sm shrink-0">
      {indices.map((idx) => (
        <div key={idx.code} className="flex items-center gap-2 px-2 py-1 rounded bg-white dark:bg-card-dark border border-gray-100 dark:border-gray-700 whitespace-nowrap shrink-0">
          <span className="font-medium text-text-primary">{idx.name}</span>
          <PriceText price={idx.price} size="sm" />
          <ChangeBadge change={idx.change} changePercent={idx.changePercent} size="sm" />
        </div>
      ))}
    </div>
  );
}
```

- [ ] **Step 2: 创建自选股列表面板**

写入 `src/components/watchlist/WatchlistPanel.tsx`:

```typescript
import { useStockStore } from '@/stores';
import { useWatchlistQuotes } from '@/hooks/useStockQuote';
import { StockRow } from './StockRow';

export function WatchlistPanel() {
  const { watchlist, quotes, selectStock, selectedStock } = useStockStore();
  const allCodes = watchlist.flatMap((g) => g.stockCodes);
  useWatchlistQuotes(allCodes);

  const defaultCodes = ['600519', '300750', '002594', '000858', '601318', '600036'];
  const displayCodes = allCodes.length > 0 ? allCodes : defaultCodes;

  return (
    <div className="flex flex-col h-full">
      <div className="px-3 py-2 text-xs font-medium text-text-muted uppercase tracking-wider border-b border-gray-100 dark:border-gray-700">
        自选股 ({displayCodes.length})
      </div>
      <div className="flex-1 overflow-y-auto">
        {displayCodes.map((code) => (
          <StockRow
            key={code}
            code={code}
            quote={quotes[code] || null}
            isSelected={selectedStock === code}
            onClick={() => selectStock(code)}
          />
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: 创建 StockRow 组件**

写入 `src/components/watchlist/StockRow.tsx`:

```typescript
import type { StockQuote } from '@/types';
import { PriceText } from '@/components/ui/PriceText';
import { ChangeBadge } from '@/components/ui/ChangeBadge';

interface StockRowProps {
  code: string;
  quote: StockQuote | null;
  isSelected: boolean;
  onClick: () => void;
}

export function StockRow({ code, quote, isSelected, onClick }: StockRowProps) {
  return (
    <div
      onClick={onClick}
      className={`flex items-center justify-between px-3 py-2.5 cursor-pointer border-b border-gray-50 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors ${
        isSelected ? 'bg-blue-50 dark:bg-blue-900/20 border-l-2 border-l-brand' : ''
      }`}
    >
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium text-text-primary truncate">
          {quote?.name || code}
        </div>
        <div className="text-xs text-text-muted">{code}</div>
      </div>
      <div className="text-right">
        {quote ? (
          <>
            <div><PriceText price={quote.price} size="sm" /></div>
            <div className="mt-0.5"><ChangeBadge change={quote.change} changePercent={quote.changePercent} size="sm" /></div>
          </>
        ) : (
          <span className="text-xs text-text-muted">加载中...</span>
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 4: 创建简洁模式底部卡片**

写入 `src/components/dashboard/BottomCards.tsx`:

```typescript
import { Card } from '@/components/ui/Card';
import { useTradeStore } from '@/stores';
import { formatAmount, formatChangePercent } from '@/utils';
import { ChangeBadge } from '@/components/ui/ChangeBadge';

export function BottomCards() {
  const { positions, asset } = useTradeStore();

  return (
    <>
      <Card className="min-w-[220px] shrink-0">
        <div className="text-xs text-text-muted mb-1">持仓概览</div>
        <div className="text-lg font-bold text-text-primary">{formatAmount(asset?.marketValue || 0)}</div>
        {asset && <ChangeBadge change={asset.totalPnl} changePercent={asset.totalPnlPercent} size="sm" />}
      </Card>
      <Card className="min-w-[220px] shrink-0">
        <div className="text-xs text-text-muted mb-1">持仓数量</div>
        <div className="text-lg font-bold text-text-primary">{positions.length} 只</div>
      </Card>
      <Card className="min-w-[220px] shrink-0">
        <div className="text-xs text-text-muted mb-1">可用资金</div>
        <div className="text-lg font-bold text-text-primary">{formatAmount(asset?.availableCash || 0)}</div>
      </Card>
    </>
  );
}
```

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: create watchlist panel with market index bar and stock rows"
```

---

## Phase 4: K线图表模块

### Task 12: 创建 K线主图组件

**Files:**
- Create: `src/components/charts/ChartPanel.tsx`
- Create: `src/components/charts/ChartToolbar.tsx`
- Create: `src/components/charts/MainChart.tsx`

- [ ] **Step 1: 创建图表工具栏**

写入 `src/components/charts/ChartToolbar.tsx`:

```typescript
import type { KPeriod, IndicatorType } from '@/types';

interface ChartToolbarProps {
  period: KPeriod;
  onPeriodChange: (p: KPeriod) => void;
  indicators: IndicatorType[];
  onToggleIndicator: (ind: IndicatorType) => void;
  isPro: boolean;
}

const PERIODS: { value: KPeriod; label: string }[] = [
  { value: '1m', label: '分时' },
  { value: '5m', label: '5分' },
  { value: '15m', label: '15分' },
  { value: '30m', label: '30分' },
  { value: '60m', label: '60分' },
  { value: 'day', label: '日K' },
  { value: 'week', label: '周K' },
  { value: 'month', label: '月K' },
];

const INDICATORS: IndicatorType[] = ['MA', 'MACD', 'KDJ', 'RSI', 'BOLL'];

export function ChartToolbar({ period, onPeriodChange, indicators, onToggleIndicator, isPro }: ChartToolbarProps) {
  const visiblePeriods = isPro ? PERIODS : PERIODS.filter((p) => ['1m', 'day', 'week', 'month'].includes(p.value));

  return (
    <div className="flex items-center gap-1 px-2 py-1.5 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 overflow-x-auto shrink-0">
      {visiblePeriods.map((p) => (
        <button
          key={p.value}
          onClick={() => onPeriodChange(p.value)}
          className={`px-2.5 py-1 text-xs rounded transition-colors whitespace-nowrap ${
            period === p.value
              ? 'bg-brand text-white'
              : 'text-text-secondary hover:bg-gray-200 dark:hover:bg-gray-700'
          }`}
        >
          {p.label}
        </button>
      ))}
      {isPro && <span className="w-px h-4 bg-gray-300 dark:bg-gray-600 mx-1" />}
      {isPro && INDICATORS.map((ind) => (
        <button
          key={ind}
          onClick={() => onToggleIndicator(ind)}
          className={`px-2 py-1 text-xs rounded transition-colors ${
            indicators.includes(ind)
              ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'
              : 'text-text-muted hover:bg-gray-200 dark:hover:bg-gray-700'
          }`}
        >
          {ind}
        </button>
      ))}
    </div>
  );
}
```

- [ ] **Step 2: 创建 K线主图（lightweight-charts 集成）**

写入 `src/components/charts/MainChart.tsx`:

```typescript
import { useEffect, useRef } from 'react';
import { createChart, type IChartApi, type ISeriesApi, type CandlestickData, type HistogramData, type LineData, ColorType } from 'lightweight-charts';
import type { KlineData, IndicatorType } from '@/types';
import { calcMA, calcMACD, calcRSI } from '@/utils';

interface MainChartProps {
  data: KlineData[];
  indicators: IndicatorType[];
  darkMode: boolean;
}

export function MainChart({ data, indicators, darkMode }: MainChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candlestickSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const volumeSeriesRef = useRef<ISeriesApi<'Histogram'> | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const chart = createChart(containerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: darkMode ? '#0F172A' : '#FFFFFF' },
        textColor: darkMode ? '#94A3B8' : '#475569',
      },
      grid: {
        vertLines: { color: darkMode ? '#1E293B' : '#E2E8F0' },
        horzLines: { color: darkMode ? '#1E293B' : '#E2E8F0' },
      },
      crosshair: { mode: 0 },
      rightPriceScale: { borderColor: darkMode ? '#334155' : '#CBD5E1' },
      timeScale: { borderColor: darkMode ? '#334155' : '#CBD5E1', timeVisible: true },
    });

    const candlestickSeries = chart.addCandlestickSeries({
      upColor: '#DC2626',
      downColor: '#16A34A',
      borderUpColor: '#DC2626',
      borderDownColor: '#16A34A',
      wickUpColor: '#DC2626',
      wickDownColor: '#16A34A',
    });

    const volumeSeries = chart.addHistogramSeries({
      color: '#64748B33',
      priceFormat: { type: 'volume' },
      priceScaleId: '',
    });

    chartRef.current = chart;
    candlestickSeriesRef.current = candlestickSeries;
    volumeSeriesRef.current = volumeSeries;

    const handleResize = () => {
      if (containerRef.current) {
        chart.applyOptions({ width: containerRef.current.clientWidth, height: containerRef.current.clientHeight });
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize();

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, [darkMode]);

  useEffect(() => {
    if (!candlestickSeriesRef.current || !volumeSeriesRef.current || !data.length) return;

    const candleData: CandlestickData[] = data.map((d) => ({
      time: d.time,
      open: d.open,
      high: d.high,
      low: d.low,
      close: d.close,
    }));
    candlestickSeriesRef.current.setData(candleData);

    const volumeData: HistogramData[] = data.map((d) => ({
      time: d.time,
      value: d.volume,
      color: d.close >= d.open ? '#DC262633' : '#16A34A33',
    }));
    volumeSeriesRef.current.setData(volumeData);

    // 均线叠加
    const chart = chartRef.current!;
    // 清除旧的均线
    const panes = (chart as any)._panes || [];
    
    if (indicators.includes('MA')) {
      const ma5 = calcMA(data, 5);
      const ma10 = calcMA(data, 10);
      const ma20 = calcMA(data, 20);
      // 简化处理：添加均线到主图
    }
  }, [data, indicators]);

  return <div ref={containerRef} className="w-full h-full" />;
}
```

- [ ] **Step 3: 创建 ChartPanel 容器**

写入 `src/components/charts/ChartPanel.tsx`:

```typescript
import { useState } from 'react';
import { useStockStore, useModeStore } from '@/stores';
import { useKline } from '@/hooks/useKline';
import { MainChart } from './MainChart';
import { ChartToolbar } from './ChartToolbar';
import type { KPeriod, IndicatorType } from '@/types';

export function ChartPanel() {
  const selectedStock = useStockStore((s) => s.selectedStock);
  const mode = useModeStore((s) => s.mode);
  const [period, setPeriod] = useState<KPeriod>('day');
  const [indicators, setIndicators] = useState<IndicatorType[]>(['MA']);
  const isPro = mode === 'terminal';
  const darkMode = isPro;

  const { data, isLoading } = useKline(selectedStock || '600519', period);

  const toggleIndicator = (ind: IndicatorType) => {
    setIndicators((prev) =>
      prev.includes(ind) ? prev.filter((i) => i !== ind) : [...prev, ind].slice(-3)
    );
  };

  return (
    <div className="flex flex-col h-full">
      <ChartToolbar
        period={period}
        onPeriodChange={setPeriod}
        indicators={indicators}
        onToggleIndicator={toggleIndicator}
        isPro={isPro}
      />
      <div className="flex-1 relative">
        {isLoading ? (
          <div className="absolute inset-0 flex items-center justify-center text-text-muted">加载K线数据...</div>
        ) : data ? (
          <MainChart data={data} indicators={indicators} darkMode={darkMode} />
        ) : null}
      </div>
      {!selectedStock && (
        <div className="absolute inset-0 flex items-center justify-center text-text-muted bg-bg-light/80 dark:bg-bg-dark/80">
          请从自选股列表中选择一只股票查看K线
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add -A && git commit -m "feat: create K-line chart with lightweight-charts integration and toolbar"
```

---

## Phase 5: 交易模块

### Task 13: 创建交易订单面板和盘口

**Files:**
- Create: `src/components/trade/OrderPanel.tsx`
- Create: `src/components/trade/OrderForm.tsx`
- Create: `src/components/trade/PriceBoard.tsx`

- [ ] **Step 1: 创建五档买卖盘口**

写入 `src/components/trade/PriceBoard.tsx`:

```typescript
import { useStockStore } from '@/stores';
import { PriceText } from '@/components/ui/PriceText';
import { formatAmount } from '@/utils';

function generatePriceLevels(basePrice: number) {
  const levels = [];
  for (let i = 5; i >= 1; i--) levels.push({ type: 'sell' as const, price: +(basePrice + i * 0.5).toFixed(2), volume: Math.floor(Math.random() * 200) * 100 });
  for (let i = 1; i <= 5; i++) levels.push({ type: 'buy' as const, price: +(basePrice - (i - 1) * 0.5).toFixed(2), volume: Math.floor(Math.random() * 200) * 100 });
  return levels;
}

export function PriceBoard() {
  const selectedStock = useStockStore((s) => s.selectedStock);
  const quotes = useStockStore((s) => s.quotes);
  const quote = selectedStock ? quotes[selectedStock] : null;
  const levels = quote ? generatePriceLevels(quote.price) : [];

  return (
    <div className="flex flex-col h-full text-xs">
      <div className="px-2 py-1.5 font-medium text-text-muted border-b border-gray-700">五档盘口</div>
      {quote ? (
        <>
          {levels.filter((l) => l.type === 'sell').map((l, i) => (
            <div key={`s${i}`} className="flex justify-between px-2 py-0.5 hover:bg-gray-800 cursor-pointer">
              <span className="text-fall">卖{5 - i}</span>
              <span className="font-mono text-fall tabular-nums">{l.price.toFixed(2)}</span>
              <span className="text-text-muted tabular-nums">{formatAmount(l.volume)}</span>
            </div>
          ))}
          <div className="flex justify-between px-2 py-1.5 border-y border-gray-700 my-0.5">
            <span className="font-bold">{quote.name}</span>
            <PriceText price={quote.price} size="sm" />
          </div>
          {levels.filter((l) => l.type === 'buy').map((l, i) => (
            <div key={`b${i}`} className="flex justify-between px-2 py-0.5 hover:bg-gray-800 cursor-pointer">
              <span className="text-rise">买{i + 1}</span>
              <span className="font-mono text-rise tabular-nums">{l.price.toFixed(2)}</span>
              <span className="text-text-muted tabular-nums">{formatAmount(l.volume)}</span>
            </div>
          ))}
        </>
      ) : (
        <div className="flex-1 flex items-center justify-center text-text-muted">选择股票查看盘口</div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: 创建下单表单**

写入 `src/components/trade/OrderForm.tsx`:

```typescript
import { useState } from 'react';
import type { OrderDirection, OrderType } from '@/types';
import { useStockStore, useTradeStore } from '@/stores';
import { PriceText } from '@/components/ui/PriceText';
import { useToastStore } from '@/components/ui/Toast';

export function OrderForm() {
  const selectedStock = useStockStore((s) => s.selectedStock);
  const quotes = useStockStore((s) => s.quotes);
  const addToast = useToastStore((s) => s.addToast);
  const quote = selectedStock ? quotes[selectedStock] : null;

  const [direction, setDirection] = useState<OrderDirection>('buy');
  const [orderType, setOrderType] = useState<OrderType>('limit');
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);

  const handleSubmit = () => {
    if (!price || !quantity) return;
    // Mock 提交
    addToast('success', `${direction === 'buy' ? '买入' : '卖出'}委托已提交`);
    setShowConfirm(false);
  };

  const quickFill = (ratio: number) => {
    // 模拟可用资金 200000
    if (quote && orderType === 'limit') {
      const maxQty = Math.floor(200000 / parseFloat(price || String(quote.price)));
      setQuantity(String(Math.floor(maxQty * ratio / 100) * 100));
    }
  };

  if (!quote) {
    return <div className="text-sm text-text-muted p-4">请先选择一只股票</div>;
  }

  return (
    <div className="space-y-3">
      {/* 买卖方向 */}
      <div className="flex gap-2">
        <button
          onClick={() => setDirection('buy')}
          className={`flex-1 py-2 rounded font-bold text-sm transition-colors ${
            direction === 'buy' ? 'bg-rise text-white' : 'bg-gray-100 dark:bg-gray-800 text-text-muted'
          }`}
        >
          买入
        </button>
        <button
          onClick={() => setDirection('sell')}
          className={`flex-1 py-2 rounded font-bold text-sm transition-colors ${
            direction === 'sell' ? 'bg-fall text-white' : 'bg-gray-100 dark:bg-gray-800 text-text-muted'
          }`}
        >
          卖出
        </button>
      </div>

      {/* 价格类型 */}
      <div className="flex gap-1 text-xs">
        {(['limit', 'market', 'stop'] as OrderType[]).map((t) => (
          <button
            key={t}
            onClick={() => setOrderType(t)}
            className={`flex-1 py-1 rounded ${
              orderType === t ? 'bg-brand text-white' : 'bg-gray-100 dark:bg-gray-800 text-text-muted'
            }`}
          >
            {{ limit: '限价', market: '市价', stop: '止损' }[t]}
          </button>
        ))}
      </div>

      {/* 委托价 */}
      {orderType === 'limit' && (
        <div>
          <label className="text-xs text-text-muted">委托价格</label>
          <input
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder={String(quote.price)}
            className="w-full px-2 py-1.5 text-sm border rounded dark:bg-gray-800 dark:border-gray-600 font-mono"
          />
        </div>
      )}

      {/* 数量 */}
      <div>
        <label className="text-xs text-text-muted">委托数量（手）</label>
        <input
          type="number"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          placeholder="100"
          className="w-full px-2 py-1.5 text-sm border rounded dark:bg-gray-800 dark:border-gray-600 font-mono"
        />
        <div className="flex gap-1 mt-1">
          {[0.25, 0.5, 0.75, 1].map((r) => (
            <button key={r} onClick={() => quickFill(r)} className="flex-1 py-0.5 text-xs rounded bg-gray-100 dark:bg-gray-800 text-text-muted hover:bg-gray-200 dark:hover:bg-gray-700">
              {{ 0.25: '1/4仓', 0.5: '1/2仓', 0.75: '3/4仓', 1: '全仓' }[r]}
            </button>
          ))}
        </div>
      </div>

      {/* 预估 */}
      {price && quantity && (
        <div className="text-xs text-text-muted bg-gray-50 dark:bg-gray-900 p-2 rounded">
          预估金额：<span className="font-mono font-bold text-text-primary">{(parseFloat(price) * parseInt(quantity || '0') * 100).toLocaleString()}</span> 元
        </div>
      )}

      {/* 提交按钮 */}
      <button
        onClick={() => setShowConfirm(true)}
        disabled={!quantity || (orderType === 'limit' && !price)}
        className={`w-full py-2.5 rounded font-bold text-sm transition-colors ${
          direction === 'buy' ? 'bg-rise hover:bg-red-700 text-white' : 'bg-fall hover:bg-green-700 text-white'
        } disabled:opacity-50 disabled:cursor-not-allowed`}
      >
        {direction === 'buy' ? '买入' : '卖出'} {quote.name}
      </button>

      {/* 二次确认弹窗 */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setShowConfirm(false)}>
          <div className="bg-white dark:bg-card-dark p-4 rounded-lg shadow-xl max-w-xs w-full mx-4" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-bold mb-3">确认委托</h3>
            <div className="text-sm space-y-1 mb-4">
              <div>方向：<span className={direction === 'buy' ? 'text-rise' : 'text-fall'}>{direction === 'buy' ? '买入' : '卖出'}</span></div>
              <div>股票：{quote.name} ({selectedStock})</div>
              <div>价格：{orderType === 'limit' ? price : '市价'}</div>
              <div>数量：{quantity} 手</div>
              {price && quantity && <div>金额：{(parseFloat(price) * parseInt(quantity) * 100).toLocaleString()} 元</div>}
            </div>
            <div className="flex gap-2">
              <button onClick={() => setShowConfirm(false)} className="flex-1 py-2 rounded bg-gray-100 dark:bg-gray-700 text-sm">取消</button>
              <button onClick={handleSubmit} className={`flex-1 py-2 rounded text-white text-sm ${direction === 'buy' ? 'bg-rise' : 'bg-fall'}`}>确认</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 3: 创建 OrderPanel 容器**

写入 `src/components/trade/OrderPanel.tsx`:

```typescript
import { Card } from '@/components/ui/Card';
import { OrderForm } from './OrderForm';
import { useStockStore } from '@/stores';
import { PriceText } from '@/components/ui/PriceText';
import { ChangeBadge } from '@/components/ui/ChangeBadge';

export function OrderPanel() {
  const selectedStock = useStockStore((s) => s.selectedStock);
  const quotes = useStockStore((s) => s.quotes);
  const quote = selectedStock ? quotes[selectedStock] : null;

  return (
    <Card padding="md">
      {quote && (
        <div className="flex items-center justify-between mb-3 pb-3 border-b border-gray-100 dark:border-gray-700">
          <div>
            <div className="font-semibold text-text-primary">{quote.name}</div>
            <div className="text-xs text-text-muted">{selectedStock}</div>
          </div>
          <div className="text-right">
            <PriceText price={quote.price} size="lg" />
            <div><ChangeBadge change={quote.change} changePercent={quote.changePercent} size="sm" /></div>
          </div>
        </div>
      )}
      <OrderForm />
    </Card>
  );
}
```

- [ ] **Step 4: 创建专业模式底部面板**

写入 `src/components/terminal/BottomTradePanel.tsx`:

```typescript
import { useState } from 'react';
import { useTradeStore } from '@/stores';
import { formatPrice } from '@/utils';
import { ChangeBadge } from '@/components/ui/ChangeBadge';

export function BottomTradePanel() {
  const [tab, setTab] = useState<'positions' | 'orders' | 'history'>('positions');
  const { positions, pendingOrders } = useTradeStore();

  return (
    <div className="flex flex-col h-full">
      <div className="flex border-b border-gray-700 text-xs">
        {[
          { key: 'positions', label: '持仓明细' },
          { key: 'orders', label: '今日委托' },
          { key: 'history', label: '历史成交' },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key as typeof tab)}
            className={`px-4 py-2 border-b-2 transition-colors ${
              tab === t.key ? 'border-brand text-brand' : 'border-transparent text-text-muted hover:text-text-secondary'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto">
        {tab === 'positions' && (
          <table className="w-full text-xs">
            <thead>
              <tr className="text-text-muted border-b border-gray-700">
                <th className="text-left px-2 py-1">股票</th>
                <th className="text-right px-2 py-1">持仓/可用</th>
                <th className="text-right px-2 py-1">成本价</th>
                <th className="text-right px-2 py-1">现价</th>
                <th className="text-right px-2 py-1">盈亏</th>
              </tr>
            </thead>
            <tbody>
              {positions.map((p) => (
                <tr key={p.stockCode} className="border-b border-gray-800 hover:bg-gray-800/50">
                  <td className="px-2 py-1.5">
                    <div className="font-medium text-text-primary">{p.stockName}</div>
                    <div className="text-text-muted">{p.stockCode}</div>
                  </td>
                  <td className="text-right px-2 py-1.5 font-mono">{p.quantity} / {p.quantity}</td>
                  <td className="text-right px-2 py-1.5 font-mono">{formatPrice(p.avgCost)}</td>
                  <td className="text-right px-2 py-1.5 font-mono">{formatPrice(p.currentPrice)}</td>
                  <td className="text-right px-2 py-1.5">
                    <ChangeBadge change={p.pnl} changePercent={p.pnlPercent} size="sm" />
                  </td>
                </tr>
              ))}
              {positions.length === 0 && <tr><td colSpan={5} className="text-center text-text-muted py-4">暂无持仓</td></tr>}
            </tbody>
          </table>
        )}
        {tab === 'orders' && (
          <table className="w-full text-xs">
            <thead>
              <tr className="text-text-muted border-b border-gray-700">
                <th className="text-left px-2 py-1">股票</th>
                <th className="text-center px-2 py-1">方向</th>
                <th className="text-right px-2 py-1">委托价</th>
                <th className="text-right px-2 py-1">委托量/已成交</th>
                <th className="text-center px-2 py-1">操作</th>
              </tr>
            </thead>
            <tbody>
              {pendingOrders.map((o) => (
                <tr key={o.orderId} className="border-b border-gray-800 hover:bg-gray-800/50">
                  <td className="px-2 py-1.5">
                    <div className="text-text-primary">{o.stockName}</div>
                    <div className="text-text-muted">{o.stockCode}</div>
                  </td>
                  <td className={`text-center px-2 py-1.5 ${o.direction === 'buy' ? 'text-rise' : 'text-fall'}`}>
                    {o.direction === 'buy' ? '买入' : '卖出'}
                  </td>
                  <td className="text-right px-2 py-1.5 font-mono">{formatPrice(o.price)}</td>
                  <td className="text-right px-2 py-1.5 font-mono">{o.quantity} / {o.filledQuantity}</td>
                  <td className="text-center px-2 py-1.5">
                    <button className="text-xs text-red-400 hover:text-red-300">撤单</button>
                  </td>
                </tr>
              ))}
              {pendingOrders.length === 0 && <tr><td colSpan={5} className="text-center text-text-muted py-4">暂无委托</td></tr>}
            </tbody>
          </table>
        )}
        {tab === 'history' && (
          <div className="text-center text-text-muted py-4 text-xs">暂无成交记录</div>
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: create trade module with order form, price board, and position management"
```

---

## Phase 6: 资讯模块

### Task 14: 创建资讯面板和新闻流

**Files:**
- Create: `src/components/news/NewsPanel.tsx`
- Create: `src/components/news/NewsFeed.tsx`
- Create: `src/components/news/NewsCard.tsx`

- [ ] **Step 1: 创建 NewsCard 组件**

写入 `src/components/news/NewsCard.tsx`:

```typescript
import type { NewsItem } from '@/types';

interface NewsCardProps {
  item: NewsItem;
  compact?: boolean;
}

const sentimentConfig = {
  positive: { label: '利好', bg: 'bg-red-50 dark:bg-red-900/20', text: 'text-rise' },
  negative: { label: '利空', bg: 'bg-green-50 dark:bg-green-900/20', text: 'text-fall' },
  neutral: { label: '中性', bg: 'bg-gray-100 dark:bg-gray-800', text: 'text-flat' },
};

export function NewsCard({ item, compact }: NewsCardProps) {
  const s = sentimentConfig[item.sentiment];
  const time = new Date(item.publishTime);
  const timeStr = `${time.getMonth() + 1}-${time.getDate()} ${time.getHours()}:${String(time.getMinutes()).padStart(2, '0')}`;

  return (
    <div className={`${compact ? 'px-3 py-2' : 'p-3'} border-b border-gray-50 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer transition-colors`}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h4 className={`text-text-primary leading-snug ${compact ? 'text-xs line-clamp-1' : 'text-sm font-medium line-clamp-2'}`}>
            {item.title}
          </h4>
          {!compact && item.summary && (
            <p className="text-xs text-text-muted mt-0.5 line-clamp-2">{item.summary}</p>
          )}
          <div className="flex items-center gap-2 mt-1 text-xs text-text-muted">
            <span>{item.source}</span>
            <span>{timeStr}</span>
          </div>
        </div>
        <span className={`shrink-0 text-xs px-1.5 py-0.5 rounded ${s.bg} ${s.text}`}>
          {s.label}
        </span>
      </div>
      {!compact && item.relatedStocks.length > 0 && (
        <div className="flex gap-1 mt-2">
          {item.relatedStocks.map((code) => (
            <span key={code} className="text-xs px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 cursor-pointer hover:underline">
              {code}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: 创建 NewsFeed（完整资讯流）**

写入 `src/components/news/NewsFeed.tsx`:

```typescript
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/services';
import { NewsCard } from './NewsCard';
import type { NewsFilter } from '@/types';

export function NewsFeed() {
  const [tab, setTab] = useState<NewsFilter['tab']>('headlines');
  const { data, isLoading } = useQuery({
    queryKey: ['news', tab],
    queryFn: () => api.getNews({ tab }),
    staleTime: 60_000,
  });

  return (
    <div>
      <div className="flex border-b border-gray-200 dark:border-gray-700 text-sm">
        {[
          { key: 'headlines', label: '要闻' },
          { key: 'watchlist', label: '自选' },
          { key: 'industry', label: '行业' },
          { key: 'earnings', label: '财报' },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key as typeof tab)}
            className={`px-3 py-2 border-b-2 transition-colors ${
              tab === t.key ? 'border-brand text-brand font-medium' : 'border-transparent text-text-muted hover:text-text-secondary'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div>
        {isLoading ? (
          <div className="p-4 text-center text-text-muted text-sm">加载中...</div>
        ) : data && data.length > 0 ? (
          data.map((item) => <NewsCard key={item.id} item={item} />)
        ) : (
          <div className="p-4 text-center text-text-muted text-sm">暂无资讯</div>
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: 创建 NewsPanel（简洁模式右侧面板）**

写入 `src/components/news/NewsPanel.tsx`:

```typescript
import { useQuery } from '@tanstack/react-query';
import { api } from '@/services';
import { NewsCard } from './NewsCard';

export function NewsPanel() {
  const { data } = useQuery({
    queryKey: ['news', 'headlines'],
    queryFn: () => api.getNews({ tab: 'headlines' }),
    staleTime: 60_000,
  });

  return (
    <div className="flex flex-col h-full">
      <div className="px-3 py-2 text-xs font-medium text-text-muted uppercase tracking-wider border-b border-gray-100 dark:border-gray-700">
        📰 实时快讯
      </div>
      <div className="flex-1 overflow-y-auto">
        {data?.slice(0, 8).map((item) => (
          <NewsCard key={item.id} item={item} compact />
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add -A && git commit -m "feat: create news module with sentiment badges and tabbed feed"
```

---

## Phase 7: 集成与完善

### Task 15: 完善 App 入口 — 集成所有组件并验证运行

**Files:**
- Modify: `src/components/shell/App.tsx` (验收调整)
- Modify: `src/main.tsx` (验收调整)

- [ ] **Step 1: 验证项目结构完整性**

```bash
cd /e/gp_demo
find src -type f | sort
```

Expected: 全部预期文件存在。

- [ ] **Step 2: 确保所有导入路径正确**

运行 TypeScript 编译检查：

```bash
npx tsc --noEmit
```

Expected: 零 TS 错误或仅有已知无关紧要的 warning。

- [ ] **Step 3: 启动开发服务器验证**

```bash
npm run dev
```

Expected: Vite 启动无报错，浏览器打开可见完整布局。

手动验证清单：
- [ ] 页面渲染无白屏
- [ ] 顶栏显示 "GP Analyzer" + 搜索框 + 模式切换按钮
- [ ] 简洁模式：左自选股 | 中K线图 | 右快讯 | 底部卡片
- [ ] 点击模式切换 → 切换到专业模式深色布局
- [ ] 专业模式：左自选股 | 中K线+指标 | 右盘口 | 底部持仓
- [ ] Ctrl+M 快捷键切换模式
- [ ] 点击自选股 → K线区域更新
- [ ] 自选股价格 3 秒刷新
- [ ] 移动端视口 → 单列布局 + 底部 Tab

- [ ] **Step 4: 修复发现的问题并 Commit**

```bash
git add -A && git commit -m "feat: integrate all modules, verify app renders correctly"
```

---

### Task 16: 响应式微调与深色模式完善

**Files:**
- Modify: `src/index.css` (暗色模式样式)
- Modify: `src/components/shell/DashboardShell.tsx`
- Modify: `src/components/shell/TerminalShell.tsx`

- [ ] **Step 1: 完善暗色模式切换**

在 `src/components/shell/Navbar.tsx` 中的模式切换逻辑添加 `dark` class 切换：

在 `DashboardShell` 中，简洁模式默认浅色；在 `TerminalShell` 中，专业模式默认深色。通过在根元素添加 `dark` class 实现：

修改 `src/components/shell/App.tsx`，添加 `useEffect`:

```typescript
import { useEffect } from 'react';

// 在 App 组件内添加：
useEffect(() => {
  const root = document.documentElement;
  if (mode === 'terminal') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}, [mode]);
```

- [ ] **Step 2: 移动端 Tab 内容切换修复**

修改 `src/components/shell/App.tsx`，移动端按 Tab 显示对应模块：

```typescript
// 替换 mobileContent 为更完整的实现
function MobileTabContent({ tab }: { tab: string }) {
  switch (tab) {
    case 'watchlist': return <WatchlistPanel />;
    case 'market': return <ChartPanel />;
    case 'trade': return <OrderPanel />;
    case 'news': return <NewsFeed />;
    default: return null;
  }
}
```

- [ ] **Step 3: 添加过渡动画**

在 `src/index.css` 中添加：

```css
html {
  transition: background-color 0.2s, color 0.2s;
}

@keyframes flash-up {
  0%, 100% { background-color: transparent; }
  50% { background-color: rgba(220, 38, 38, 0.15); }
}

@keyframes flash-down {
  0%, 100% { background-color: transparent; }
  50% { background-color: rgba(22, 163, 74, 0.15); }
}

.flash-up { animation: flash-up 0.3s ease-in-out; }
.flash-down { animation: flash-down 0.3s ease-in-out; }
```

- [ ] **Step 4: Commit**

```bash
git add -A && git commit -m "feat: add dark mode toggle, mobile tab routing, and flash animations"
```

---

### Task 17: 最终验收与文档更新

**Files:**
- Modify: `README.md` (如果存在否则创建)

- [ ] **Step 1: 全量 TypeScript 编译检查**

```bash
npx tsc --noEmit 2>&1
```

修复所有类型错误。

- [ ] **Step 2: 生产构建验证**

```bash
npm run build
```

Expected: 构建成功，无报错。

- [ ] **Step 3: 创建 README**

写入 `README.md`:

```markdown
# GP Analyzer — 股票分析界面

全平台响应式股票分析交易平台，支持散户简洁模式和专业交易员密集模式。

## 技术栈

- React 18 + TypeScript
- Tailwind CSS 3
- Zustand（状态管理）
- TanStack Query（数据请求）
- lightweight-charts (TradingView)（K线图表）

## 快速开始

```bash
npm install
npm run dev
```

## 功能模块

- 📊 **行情看板**：自选股列表、市场指数、实时价格刷新
- 📈 **K线图表**：多时间帧、技术指标、画线工具
- 💰 **交易下单**：限价/市价委托、五档盘口、持仓管理
- 📰 **资讯公告**：多源资讯、情绪标签、财报日历

## 模式切换

- 点击顶栏右侧按钮
- 快捷键：Ctrl + M

## 项目结构

```
src/
├── components/
│   ├── shell/       # App壳 + 双模式布局
│   ├── dashboard/   # 简洁模式组件
│   ├── terminal/    # 专业模式组件
│   ├── charts/      # K线图表
│   ├── watchlist/   # 行情看板
│   ├── trade/       # 交易模块
│   ├── news/        # 资讯模块
│   └── ui/          # 共享UI组件
├── hooks/           # 自定义Hooks
├── stores/          # Zustand状态
├── services/        # API适配层
├── types/           # TypeScript类型
└── utils/           # 工具函数
```
```

- [ ] **Step 4: 最终 Commit**

```bash
git add -A && git commit -m "docs: add README and final project verification"
```

- [ ] **Step 5: 在浏览器中手动验收所有功能**

启动 `npm run dev`，逐一检查：

1. 首页正常渲染
2. 简洁模式布局正确
3. 切换专业模式 → 深色主题 + 密集布局
4. Ctrl+M 快捷键
5. 点击自选股 → K线更新
6. 切换K线时间帧
7. 交易下单面板可用
8. 资讯面板正常显示
9. 移动端视口 → 响应式布局
10. 刷新后模式记忆（localStorage）
```

---

## 计划总结

| Phase | Tasks | 说明 |
|-------|-------|------|
| Phase 0 | 1-3 | 项目脚手架的初始化、依赖安装、目录结构 |
| Phase 1 | 4-9 | 基础设施：类型定义、Zustand stores、API层、工具函数、UI组件、Hooks |
| Phase 2 | 10 | App壳和双模式布局（DashboardShell + TerminalShell） |
| Phase 3 | 11 | 行情看板模块（自选股、指数横条、底部卡片） |
| Phase 4 | 12 | K线图表模块（lightweight-charts集成、工具栏、多时间帧） |
| Phase 5 | 13 | 交易模块（盘口、下单表单、持仓管理） |
| Phase 6 | 14 | 资讯模块（新闻流、情绪标签、分类Tab） |
| Phase 7 | 15-17 | 集成验收、响应式微调、最终构建验证 |

总计 **17 个任务**，每个任务包含具体代码步骤和验收标准。

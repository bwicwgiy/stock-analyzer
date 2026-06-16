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
    ] as PendingOrder[];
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

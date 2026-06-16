import type { StockQuote, MarketIndex, KlineData, KPeriod, OrderParams, OrderResult, Position, PendingOrder, AssetSummary, NewsItem, Announcement, NewsFilter, FundamentalData, DepthData } from '@/types';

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
  getFundamental(code: string): Promise<FundamentalData>;
  getDepth(code: string): Promise<DepthData[]>;
}

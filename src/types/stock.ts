export interface StockQuote {
  code: string;
  name: string;
  market: Market;
  price: number;
  open: number;
  high: number;
  low: number;
  preClose: number;
  volume: number;
  amount: number;
  change: number;
  changePercent: number;
  turnover: number;
  amplitude: number;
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

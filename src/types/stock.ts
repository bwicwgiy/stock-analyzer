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

export interface FundamentalData {
  pe: number;              // 市盈率
  pb: number;              // 市净率
  marketCap: number;       // 总市值（亿）
  circulatingCap: number;  // 流通市值（亿）
  high52w: number;         // 52周最高
  low52w: number;          // 52周最低
  dividendYield: number;   // 股息率 %
  volumeRatio: number;     // 量比
  eps: number;             // 每股收益
  roe: number;             // ROE %
  totalShares: number;     // 总股本（亿股）
  industry: string;        // 所属行业
}

export interface DepthData {
  time: string;
  price: number;
  volume: number;  // 累积量
  type: 'bid' | 'ask';
}

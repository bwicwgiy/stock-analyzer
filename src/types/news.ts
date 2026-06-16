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

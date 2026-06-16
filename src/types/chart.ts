export interface KlineData {
  time: string;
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
  params: Record<string, number>;
  visible: boolean;
}

export type DrawingTool = 'trendLine' | 'horizontalLine' | 'fibonacci' | 'rectangle';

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

import { create } from 'zustand';
import type { Position, PendingOrder, AssetSummary } from '@/types';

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

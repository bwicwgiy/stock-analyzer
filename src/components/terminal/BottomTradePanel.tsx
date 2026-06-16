import { useState, useEffect } from 'react';
import { useTradeStore } from '@/stores';
import { formatPrice } from '@/utils';
import { ChangeBadge } from '@/components/ui/ChangeBadge';
import { api } from '@/services';

export function BottomTradePanel() {
  const [tab, setTab] = useState<'positions' | 'orders' | 'history'>('positions');
  const { positions, pendingOrders, setPositions, setAsset, addPendingOrder } = useTradeStore();

  // 启动时加载持仓和委托数据
  useEffect(() => {
    api.getPositions().then(setPositions);
    api.getAssetSummary().then(setAsset);
    api.getPendingOrders().then((orders) => {
      orders.forEach((o) => addPendingOrder(o));
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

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

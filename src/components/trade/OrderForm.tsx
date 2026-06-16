import { useState } from 'react';
import type { OrderDirection, OrderType } from '@/types';
import { useStockStore } from '@/stores';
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
    addToast('success', `${direction === 'buy' ? '买入' : '卖出'}委托已提交`);
    setShowConfirm(false);
  };

  const quickFill = (ratio: number) => {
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

      {price && quantity && (
        <div className="text-xs text-text-muted bg-gray-50 dark:bg-gray-900 p-2 rounded">
          预估金额：<span className="font-mono font-bold text-text-primary">{(parseFloat(price) * parseInt(quantity || '0') * 100).toLocaleString()}</span> 元
        </div>
      )}

      <button
        onClick={() => setShowConfirm(true)}
        disabled={!quantity || (orderType === 'limit' && !price)}
        className={`w-full py-2.5 rounded font-bold text-sm transition-colors ${
          direction === 'buy' ? 'bg-rise hover:bg-red-700 text-white' : 'bg-fall hover:bg-green-700 text-white'
        } disabled:opacity-50 disabled:cursor-not-allowed`}
      >
        {direction === 'buy' ? '买入' : '卖出'} {quote.name}
      </button>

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

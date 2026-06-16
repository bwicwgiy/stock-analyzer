import { Card } from '@/components/ui/Card';
import { OrderForm } from './OrderForm';
import { useStockStore } from '@/stores';
import { PriceText } from '@/components/ui/PriceText';
import { ChangeBadge } from '@/components/ui/ChangeBadge';

export function OrderPanel() {
  const selectedStock = useStockStore((s) => s.selectedStock);
  const quotes = useStockStore((s) => s.quotes);
  const quote = selectedStock ? quotes[selectedStock] : null;

  return (
    <Card padding="md">
      {quote && (
        <div className="flex items-center justify-between mb-3 pb-3 border-b border-gray-100 dark:border-gray-700">
          <div>
            <div className="font-semibold text-text-primary">{quote.name}</div>
            <div className="text-xs text-text-muted">{selectedStock}</div>
          </div>
          <div className="text-right">
            <PriceText price={quote.price} size="lg" />
            <div><ChangeBadge change={quote.change} changePercent={quote.changePercent} size="sm" /></div>
          </div>
        </div>
      )}
      <OrderForm />
    </Card>
  );
}

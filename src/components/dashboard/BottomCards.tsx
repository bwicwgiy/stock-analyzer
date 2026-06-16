import { Card } from '@/components/ui/Card';
import { useTradeStore } from '@/stores';
import { formatAmount } from '@/utils';
import { ChangeBadge } from '@/components/ui/ChangeBadge';

export function BottomCards() {
  const { positions, asset } = useTradeStore();

  return (
    <>
      <Card className="min-w-[220px] shrink-0">
        <div className="text-xs text-text-muted mb-1">持仓概览</div>
        <div className="text-lg font-bold text-text-primary">{formatAmount(asset?.marketValue || 0)}</div>
        {asset && <ChangeBadge change={asset.totalPnl} changePercent={asset.totalPnlPercent} size="sm" />}
      </Card>
      <Card className="min-w-[220px] shrink-0">
        <div className="text-xs text-text-muted mb-1">持仓数量</div>
        <div className="text-lg font-bold text-text-primary">{positions.length} 只</div>
      </Card>
      <Card className="min-w-[220px] shrink-0">
        <div className="text-xs text-text-muted mb-1">可用资金</div>
        <div className="text-lg font-bold text-text-primary">{formatAmount(asset?.availableCash || 0)}</div>
      </Card>
    </>
  );
}

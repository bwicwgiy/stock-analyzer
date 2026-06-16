import { useMemo } from 'react';
import { useStockStore } from '@/stores';
import { generateReport } from '@/services/adapters/analysis';
import type { EnhancedReport } from '@/types';

function Row({ label, value, emphasis }: { label: string; value: string; emphasis?: boolean }) {
  return (
    <div className="flex justify-between py-[1px] text-[11px]">
      <span className="text-[#666]">{label}</span>
      <span className={`font-mono tabular-nums ${emphasis ? 'text-[#EEE] font-semibold' : 'text-[#AAA]'}`}>{value}</span>
    </div>
  );
}

function Badge({ text, color }: { text: string; color: 'red' | 'green' | 'yellow' | 'gray' }) {
  const c = { red: 'bg-red-900/30 text-red-400', green: 'bg-green-900/30 text-green-400', yellow: 'bg-yellow-900/30 text-yellow-400', gray: 'bg-gray-800 text-gray-400' }[color];
  return <span className={`text-[10px] px-1.5 py-[1px] rounded font-medium ${c}`}>{text}</span>;
}

export function AnalysisPanel() {
  const selectedStock = useStockStore((s) => s.selectedStock);
  const quotes = useStockStore((s) => s.quotes);
  const quote = selectedStock ? quotes[selectedStock] : null;

  const report: EnhancedReport | null = useMemo(() => {
    if (!quote) return null;
    return generateReport(quote.code, quote.name, quote.price, quote.changePercent);
  }, [quote?.code, quote?.price]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!report) {
    return (
      <div className="flex-1 flex items-center justify-center text-[11px] text-[#555] p-2">
        选择股票后显示增强分析报告
      </div>
    );
  }

  const ratingColor = {
    'A. 积极加仓': 'text-green-400',
    'B. 持有不动': 'text-blue-400',
    'C. 分批减仓': 'text-yellow-400',
    'D. 立即清仓': 'text-red-400',
  }[report.rating];

  return (
    <div className="flex flex-col text-[11px] overflow-y-auto border-t border-[#252525]">
      {/* 标题 */}
      <div className="px-2 py-1.5 bg-[#111] border-b border-[#1A1A1A] font-medium text-[#CCC] flex items-center justify-between">
        <span>{report.stockName} 增强报告</span>
        <span className={`font-bold ${ratingColor}`}>{report.rating}</span>
      </div>

      {/* 一、估值定位 */}
      <div className="px-2 py-1 border-b border-[#1A1A1A] bg-[#0F0F0F]">
        <div className="text-[#888] text-[10px] mb-0.5">一、估值历史分位</div>
        <Row label="PE(当前)" value={`${report.valuation.currentPE}`} emphasis />
        <Row label="PE 近5年分位" value={`${report.valuation.pePct5y}%`} />
        <Row label="PE 近10年分位" value={`${report.valuation.pePct10y}%`} />
        <Row label="PB" value={`${report.valuation.currentPB} (近5年 ${report.valuation.pbPct5y}%)`} />
        <Row label="股息率" value={`${report.valuation.dividendYield}%`} />
        <div className="mt-1">
          <Badge
            text={report.valuation.valuationLevel}
            color={['严重低估', '合理偏低'].includes(report.valuation.valuationLevel) ? 'green' : ['合理偏高', '泡沫区间'].includes(report.valuation.valuationLevel) ? 'red' : 'yellow'}
          />
        </div>
      </div>

      {/* 二、宏观仓位 */}
      <div className="px-2 py-1 border-b border-[#1A1A1A] bg-[#0F0F0F]">
        <div className="text-[#888] text-[10px] mb-0.5">二、宏观流动性水位</div>
        <Row label="10年国债" value={`${report.macro.treasury10y}%`} />
        <Row label="沪深300股息率" value={`${report.macro.csi300DividendYield}%`} />
        <Row label="股债性价比(ERP)" value={`${report.macro.erp}%（近3年 ${report.macro.erpPct3y}% 分位）`} emphasis />
        <Row label="建议仓位上限" value={`${report.macro.suggestedPosition} 成`} emphasis />
        <div className="mt-1"><Badge text={report.macro.signal} color={report.macro.signal === '战略加仓' ? 'green' : report.macro.signal === '减仓防守' ? 'red' : 'yellow'} /></div>
      </div>

      {/* 三、资金筹码 */}
      <div className="px-2 py-1 border-b border-[#1A1A1A] bg-[#0F0F0F]">
        <div className="text-[#888] text-[10px] mb-0.5">三、资金博弈与筹码</div>
        <Row label="北向近1月" value={`${report.capital.northboundDirection} ${Math.abs(report.capital.northboundNet)} 亿元`} emphasis />
        <Row label="股东户数" value={`${(report.capital.shareholderCount / 10000).toFixed(1)}万（环比 ${report.capital.shareholderChange > 0 ? '+' : ''}${report.capital.shareholderChange}%）`} />
        <div className="mt-1"><Badge text={report.capital.concentrationSignal} color={report.capital.concentrationSignal === '主力吸筹' ? 'green' : report.capital.concentrationSignal === '主力派发' ? 'red' : 'gray'} /></div>
      </div>

      {/* 四、风控预警 */}
      <div className="px-2 py-1 border-b border-[#1A1A1A] bg-[#0F0F0F]">
        <div className="text-[#888] text-[10px] mb-0.5">四、持仓风控锚点</div>
        <Row label="偏离60日均线" value={`${report.position.priceToMA60 > 0 ? '+' : ''}${report.position.priceToMA60}%`} />
        <Row label="偏离250日年线" value={`${report.position.priceToMA250 > 0 ? '+' : ''}${report.position.priceToMA250}%`} emphasis />
        <Row label="ROE趋势" value={`${report.position.roeTrend}（与估值${report.position.roeValuationMatch}）`} />
        <div className="mt-0.5 text-[10px] text-[#888]">+ {report.position.addSignal}</div>
        <div className="text-[10px] text-red-400">! 止损：{report.position.stopLoss} 元（-{report.position.stopLossPct}%）</div>
      </div>

      {/* 五、板块环境 */}
      <div className="px-2 py-1 border-b border-[#1A1A1A] bg-[#0F0F0F]">
        <div className="text-[#888] text-[10px] mb-0.5">五、板块相对强度</div>
        <Row label="所属板块" value={`${report.sector.sectorName}`} />
        <Row label="今日涨幅排名" value={`第${report.sector.sectorRank}/${report.sector.totalSectors}`} />
        <Row label="板块上涨占比" value={`${report.sector.upRatio}%`} />
        <Row label="个股 vs 板块" value={report.sector.stockVsSector} emphasis />
        <div className="mt-1"><Badge text={report.sector.riskType} color={report.sector.riskType === '个股自身风险' ? 'red' : report.sector.riskType === '系统性风险' ? 'yellow' : 'green'} /></div>
      </div>

      {/* 综合结论 */}
      <div className="px-2 py-1.5 bg-[#0A0A0A] border-t border-[#333]">
        <div className={`text-xs font-bold mb-1 ${ratingColor}`}>综合评级：{report.rating}</div>
        <div className="text-[10px] text-[#AAA] leading-relaxed mb-1">{report.coreLogic}</div>
        <div className="text-[10px] text-red-400 leading-relaxed border-t border-[#1A1A1A] pt-1 mt-1">
          ! 第一警戒线：{report.firstAlert}
        </div>
      </div>
    </div>
  );
}

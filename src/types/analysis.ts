// ===== 维度一：估值历史分位点 =====
export interface ValuationPercentile {
  currentPE: number;
  pePct5y: number;          // PE 在近5年的分位点 %
  pePct10y: number;         // PE 在近10年的分位点 %
  currentPB: number;
  pbPct5y: number;
  pbPct10y: number;
  dividendYield: number;
  valuationLevel: '严重低估' | '合理偏低' | '合理' | '合理偏高' | '泡沫区间';
}

// ===== 维度二：宏观流动性水位 =====
export interface MacroLiquidity {
  treasury10y: number;       // 10年期国债收益率 %
  csi300DividendYield: number; // 沪深300股息率 %
  erp: number;               // 股债性价比 ERP
  erpPct3y: number;          // ERP 在近3年的分位点
  suggestedPosition: number; // 建议仓位上限（成）
  signal: '战略加仓' | '中性' | '减仓防守';
}

// ===== 维度三：资金博弈与筹码集中度 =====
export interface CapitalFlow {
  northboundNet: number;     // 北向资金近1月净额（亿元）
  northboundDirection: '流入' | '流出';
  shareholderCount: number;  // 最新股东户数
  shareholderChange: number; // 股东户数环比变化率 %
  concentrationSignal: '主力吸筹' | '主力派发' | '多空平衡';
}

// ===== 维度四：持仓逻辑追踪与预警 =====
export interface PositionAlert {
  priceToMA60: number;       // 偏离 60 日均线 %
  priceToMA250: number;      // 偏离 250 日年线 %
  roeTrend: '向上' | '向下' | '持平';
  roeValuationMatch: '匹配' | '背离';
  addSignal: string;         // 右侧加仓信号描述
  stopLoss: number;          // 止损价格
  stopLossPct: number;       // 止损亏损 %
}

// ===== 维度五：板块相对强度 =====
export interface SectorStrength {
  sectorName: string;
  sectorRank: number;        // 今日行业涨幅排名
  totalSectors: number;      // 总行业数
  upRatio: number;           // 板块内上涨占比 %
  stockVsSector: '强于板块' | '与板块同步' | '弱于板块';
  riskType: '个股自身风险' | '系统性风险' | '无显著风险';
}

// ===== 综合报告 =====
export type OverallRating = 'A. 积极加仓' | 'B. 持有不动' | 'C. 分批减仓' | 'D. 立即清仓';

export interface EnhancedReport {
  stockCode: string;
  stockName: string;
  valuation: ValuationPercentile;
  macro: MacroLiquidity;
  capital: CapitalFlow;
  position: PositionAlert;
  sector: SectorStrength;
  rating: OverallRating;
  coreLogic: string;         // 3句话核心逻辑
  firstAlert: string;        // 第一警戒线
}

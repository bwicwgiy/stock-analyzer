/**
 * GP Analyzer — 5维增强分析引擎
 *
 * 维度一：估值历史分位点
 * 维度二：宏观流动性水位
 * 维度三：资金博弈与筹码集中度
 * 维度四：持仓逻辑追踪与预警锚
 * 维度五：板块相对强度与产业链联动
 */

import type {
  ValuationPercentile, MacroLiquidity, CapitalFlow,
  PositionAlert, SectorStrength, EnhancedReport, OverallRating,
} from '@/types';

// ============================================================
// Mock 历史估值数据（基于公开历史区间的合理估算）
// ============================================================
const VALUATION_DB: Record<string, {
  pe5y: { min: number; max: number; current: number };
  pe10y: { min: number; max: number; current: number };
  pb5y: { min: number; max: number; current: number };
  pb10y: { min: number; max: number; current: number };
  dividendYield: number;
  roeTrend: '向上' | '向下' | '持平';
}> = {
  '600519': {
    pe5y: { min: 20, max: 60, current: 32.5 },
    pe10y: { min: 15, max: 65, current: 32.5 },
    pb5y: { min: 6, max: 16, current: 9.8 },
    pb10y: { min: 4, max: 18, current: 9.8 },
    dividendYield: 2.1, roeTrend: '向上',
  },
  '300750': {
    pe5y: { min: 15, max: 80, current: 25.8 },
    pe10y: { min: 15, max: 120, current: 25.8 },
    pb5y: { min: 3, max: 12, current: 4.2 },
    pb10y: { min: 3, max: 15, current: 4.2 },
    dividendYield: 0.8, roeTrend: '向上',
  },
  '002594': {
    pe5y: { min: 18, max: 70, current: 28.3 },
    pe10y: { min: 18, max: 80, current: 28.3 },
    pb5y: { min: 3.5, max: 10, current: 5.1 },
    pb10y: { min: 3, max: 12, current: 5.1 },
    dividendYield: 1.2, roeTrend: '向上',
  },
  '000858': {
    pe5y: { min: 15, max: 45, current: 22.1 },
    pe10y: { min: 10, max: 50, current: 22.1 },
    pb5y: { min: 3, max: 10, current: 4.8 },
    pb10y: { min: 2, max: 12, current: 4.8 },
    dividendYield: 3.2, roeTrend: '持平',
  },
  '601318': {
    pe5y: { min: 6, max: 15, current: 8.5 },
    pe10y: { min: 5, max: 20, current: 8.5 },
    pb5y: { min: 0.8, max: 2.5, current: 1.1 },
    pb10y: { min: 0.7, max: 3.0, current: 1.1 },
    dividendYield: 4.8, roeTrend: '向下',
  },
  '600036': {
    pe5y: { min: 4.5, max: 10, current: 6.2 },
    pe10y: { min: 4, max: 12, current: 6.2 },
    pb5y: { min: 0.6, max: 1.5, current: 0.9 },
    pb10y: { min: 0.5, max: 1.8, current: 0.9 },
    dividendYield: 5.2, roeTrend: '向下',
  },
};

function pctRank(current: number, min: number, max: number): number {
  if (max <= min) return 50;
  const val = ((current - min) / (max - min)) * 100;
  return Math.round(Math.max(0, Math.min(100, val)));
}

function valuationLevel(pePct5: number, pbPct5: number): ValuationPercentile['valuationLevel'] {
  const avg = (pePct5 + pbPct5) / 2;
  if (avg < 20) return '严重低估';
  if (avg < 40) return '合理偏低';
  if (avg < 60) return '合理';
  if (avg < 80) return '合理偏高';
  return '泡沫区间';
}

// ============================================================
// Mock 宏观数据
// ============================================================
function getMacroData(): MacroLiquidity {
  // 模拟：10年期国债 2.85%，沪深300股息率 3.15%
  const treasury10y = 2.85;
  const csi300DY = 3.15;
  const erp = +(csi300DY - treasury10y).toFixed(2); // 0.30

  // 近3年 ERP 历史范围估算：-0.5 ~ 1.2
  const erpMin3y = -0.5, erpMax3y = 1.2;
  const erpPct = pctRank(erp, erpMin3y, erpMax3y);

  // ERP > 历史均值 0.35 + 1σ(0.3) = 加仓；< 均值 - 1σ = 减仓
  const signal: MacroLiquidity['signal'] =
    erp > 0.65 ? '战略加仓' : erp < 0.05 ? '减仓防守' : '中性';
  const position = erp > 0.65 ? 8 : erp < 0.05 ? 4 : 6;

  return { treasury10y, csi300DividendYield: csi300DY, erp, erpPct3y: erpPct, suggestedPosition: position, signal };
}

// ============================================================
// Mock 资金流向数据
// ============================================================
function getCapitalFlow(code: string): CapitalFlow {
  const db: Record<string, { nb: number; dir: '流入' | '流出'; sh: number; shChg: number }> = {
    '600519': { nb: 23.5, dir: '流入', sh: 182000, shChg: -3.2 },
    '300750': { nb: 15.8, dir: '流入', sh: 256000, shChg: -5.1 },
    '002594': { nb: 8.2, dir: '流入', sh: 312000, shChg: -2.8 },
    '000858': { nb: -3.5, dir: '流出', sh: 198000, shChg: 1.5 },
    '601318': { nb: -12.3, dir: '流出', sh: 450000, shChg: 4.2 },
    '600036': { nb: -8.7, dir: '流出', sh: 520000, shChg: 2.1 },
  };
  const d = db[code] || { nb: 0, dir: '流入' as const, sh: 200000, shChg: 0 };
  const signal: CapitalFlow['concentrationSignal'] =
    d.dir === '流入' && d.shChg < -2 ? '主力吸筹' :
    d.dir === '流出' && d.shChg > 2 ? '主力派发' : '多空平衡';
  return {
    northboundNet: d.nb, northboundDirection: d.dir,
    shareholderCount: d.sh, shareholderChange: d.shChg,
    concentrationSignal: signal,
  };
}

// ============================================================
// Mock 持仓预警数据
// ============================================================
function getPositionAlert(code: string, price: number): PositionAlert {
  const db: Record<string, { ma60: number; ma250: number; stopBase: number }> = {
    '600519': { ma60: 1780, ma250: 1680, stopBase: 1680 },
    '300750': { ma60: 200, ma250: 185, stopBase: 185 },
    '002594': { ma60: 275, ma250: 255, stopBase: 255 },
    '000858': { ma60: 150, ma250: 140, stopBase: 140 },
    '601318': { ma60: 49, ma250: 46, stopBase: 44 },
    '600036': { ma60: 39, ma250: 36, stopBase: 34 },
  };
  const d = db[code] || { ma60: price * 0.95, ma250: price * 0.88, stopBase: price * 0.85 };
  const toMA60 = +(((price - d.ma60) / d.ma60) * 100).toFixed(1);
  const toMA250 = +(((price - d.ma250) / d.ma250) * 100).toFixed(1);
  const v = VALUATION_DB[code];
  const roeTrend = v?.roeTrend || '持平';
  const pePct = v ? pctRank(v.pe5y.current, v.pe5y.min, v.pe5y.max) : 50;
  const match: PositionAlert['roeValuationMatch'] =
    (roeTrend === '向上' && pePct < 40) || (roeTrend === '向下' && pePct > 60) ? '匹配' : '背离';

  return {
    priceToMA60: toMA60, priceToMA250: toMA250,
    roeTrend, roeValuationMatch: match,
    addSignal: `放量站上 ${d.ma60.toFixed(0)} 元（60日均线）可右侧加仓`,
    stopLoss: d.stopBase,
    stopLossPct: +(((price - d.stopBase) / price) * 100).toFixed(1),
  };
}

// ============================================================
// Mock 板块数据
// ============================================================
const SECTOR_DB: Record<string, { name: string; rank: number; upRatio: number }> = {
  '600519': { name: '白酒', rank: 3, upRatio: 83 },
  '000858': { name: '白酒', rank: 3, upRatio: 83 },
  '300750': { name: '新能源电池', rank: 8, upRatio: 72 },
  '002594': { name: '新能源汽车', rank: 6, upRatio: 68 },
  '601318': { name: '保险', rank: 15, upRatio: 45 },
  '600036': { name: '银行', rank: 22, upRatio: 38 },
};

function getSectorStrength(code: string, stockChange: number): SectorStrength {
  const d = SECTOR_DB[code] || { name: '综合', rank: 30, upRatio: 50 };
  let vs: SectorStrength['stockVsSector'] = '与板块同步';
  if (stockChange > 0 && d.upRatio > 60) vs = '强于板块';
  else if (stockChange < 0 && d.upRatio < 40) vs = '弱于板块';
  else if (stockChange < 0 && d.upRatio > 60) vs = '弱于板块';
  else if (stockChange > 0 && d.upRatio < 40) vs = '强于板块';

  const riskType: SectorStrength['riskType'] =
    stockChange < 0 && d.upRatio > 60 ? '个股自身风险' :
    stockChange < 0 && d.upRatio < 40 ? '系统性风险' : '无显著风险';

  return {
    sectorName: d.name, sectorRank: d.rank, totalSectors: 31,
    upRatio: d.upRatio, stockVsSector: vs, riskType,
  };
}

// ============================================================
// 综合报告生成
// ============================================================
export function generateReport(code: string, name: string, price: number, changePct: number): EnhancedReport {
  // 维度一
  const v = VALUATION_DB[code] || { pe5y: { min: 15, max: 50, current: 25 }, pe10y: { min: 12, max: 55, current: 25 }, pb5y: { min: 2, max: 8, current: 3 }, pb10y: { min: 1.5, max: 10, current: 3 }, dividendYield: 1.5, roeTrend: '持平' as const };
  const pe5pct = pctRank(v.pe5y.current, v.pe5y.min, v.pe5y.max);
  const pe10pct = pctRank(v.pe10y.current, v.pe10y.min, v.pe10y.max);
  const pb5pct = pctRank(v.pb5y.current, v.pb5y.min, v.pb5y.max);
  const pb10pct = pctRank(v.pb10y.current, v.pb10y.min, v.pb10y.max);
  const valuation: ValuationPercentile = {
    currentPE: v.pe5y.current, pePct5y: pe5pct, pePct10y: pe10pct,
    currentPB: v.pb5y.current, pbPct5y: pb5pct, pbPct10y: pb10pct,
    dividendYield: v.dividendYield,
    valuationLevel: valuationLevel(pe5pct, pb5pct),
  };

  // 维度二
  const macro = getMacroData();

  // 维度三
  const capital = getCapitalFlow(code);

  // 维度四
  const position = getPositionAlert(code, price);

  // 维度五
  const sector = getSectorStrength(code, changePct);

  // 综合评级
  let rating: OverallRating = 'B. 持有不动';
  const valBad = valuation.valuationLevel === '泡沫区间' || valuation.valuationLevel === '合理偏高';
  const valGood = valuation.valuationLevel === '严重低估' || valuation.valuationLevel === '合理偏低';
  const flowBad = capital.concentrationSignal === '主力派发';
  const flowGood = capital.concentrationSignal === '主力吸筹';
  const posGood = position.roeValuationMatch === '匹配' && position.priceToMA250 < 5;
  const secBad = sector.riskType === '个股自身风险';

  if (valGood && flowGood && posGood) rating = 'A. 积极加仓';
  else if (valBad && flowBad && secBad) rating = 'D. 立即清仓';
  else if ((valBad && flowBad) || secBad) rating = 'C. 分批减仓';

  // 核心逻辑（3句话）
  const logic = [
    `估值：PE ${valuation.currentPE}，近5年 ${pe5pct}% 分位，${valuation.valuationLevel}`,
    `资金：北向近1月${capital.northboundDirection}${Math.abs(capital.northboundNet)}亿元，${capital.concentrationSignal}`,
    `风控：偏离60日均线${position.priceToMA60 > 0 ? '+' : ''}${position.priceToMA60}%，ROE趋势${position.roeTrend}、与估值${position.roeValuationMatch}`,
  ].join('；');

  // 第一警戒线
  const alert = position.priceToMA250 > 30
    ? `跌破 ${position.stopLoss} 元（年线支撑，-${position.stopLossPct}%）立即止损`
    : capital.concentrationSignal === '主力派发'
    ? `北向连续3日净流出超5亿或跌破 ${position.stopLoss} 元即减仓`
    : `跌破 ${position.stopLoss} 元（-${position.stopLossPct}%）或 ROE 连续两季下滑即离场`;

  return { stockCode: code, stockName: name, valuation, macro, capital, position, sector, rating, coreLogic: logic, firstAlert: alert };
}

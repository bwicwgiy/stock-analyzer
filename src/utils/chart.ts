import type { KlineData } from '@/types';

export function calcMA(data: KlineData[], period: number): (number | null)[] {
  const result: (number | null)[] = [];
  for (let i = 0; i < data.length; i++) {
    if (i < period - 1) {
      result.push(null);
    } else {
      let sum = 0;
      for (let j = i - period + 1; j <= i; j++) sum += data[j].close;
      result.push(+(sum / period).toFixed(2));
    }
  }
  return result;
}

export function calcMACD(data: KlineData[], fast = 12, slow = 26, signal = 9): { dif: number; dea: number; macd: number }[] {
  const emaFast = calcEMA(data.map((d) => d.close), fast);
  const emaSlow = calcEMA(data.map((d) => d.close), slow);
  const dif = emaFast.map((v, i) => +(v - emaSlow[i]).toFixed(4));
  const dea = calcEMA(dif, signal);
  return dif.map((d, i) => ({
    dif: +d.toFixed(4),
    dea: +dea[i].toFixed(4),
    macd: +((d - dea[i]) * 2).toFixed(4),
  }));
}

export function calcRSI(data: KlineData[], period = 14): (number | null)[] {
  const result: (number | null)[] = [];
  let avgGain = 0, avgLoss = 0;
  for (let i = 1; i < data.length; i++) {
    const change = data[i].close - data[i - 1].close;
    if (i <= period) {
      avgGain += Math.max(change, 0);
      avgLoss += Math.max(-change, 0);
      if (i === period) {
        avgGain /= period;
        avgLoss /= period;
        result.push(+(100 - 100 / (1 + avgGain / (avgLoss || 0.001))).toFixed(2));
      } else {
        result.push(null);
      }
    } else {
      avgGain = (avgGain * (period - 1) + Math.max(change, 0)) / period;
      avgLoss = (avgLoss * (period - 1) + Math.max(-change, 0)) / period;
      result.push(+(100 - 100 / (1 + avgGain / (avgLoss || 0.001))).toFixed(2));
    }
  }
  return result;
}

function calcEMA(values: number[], period: number): number[] {
  const k = 2 / (period + 1);
  const result: number[] = [values[0]];
  for (let i = 1; i < values.length; i++) {
    result.push(+(values[i] * k + result[i - 1] * (1 - k)).toFixed(4));
  }
  return result;
}

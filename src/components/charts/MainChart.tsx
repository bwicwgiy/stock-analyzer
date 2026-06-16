import { useEffect, useRef, useState } from 'react';
import { createChart, ColorType, CandlestickSeries, HistogramSeries, LineSeries, type IChartApi, type ISeriesApi, type CandlestickData, type HistogramData, type LineData } from 'lightweight-charts';
import type { KlineData, IndicatorType } from '@/types';
import { calcMA } from '@/utils';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';

interface MainChartProps {
  data: KlineData[];
  indicators: IndicatorType[];
  darkMode: boolean;
}

const MA_COLORS = ['#F59E0B', '#8B5CF6', '#06B6D4', '#10B981', '#F97316', '#EC4899'];

function MainChartInner({ data, indicators, darkMode }: MainChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const volumeRef = useRef<ISeriesApi<'Histogram'> | null>(null);
  const maRefs = useRef<ISeriesApi<'Line'>[]>([]);
  const [retry, setRetry] = useState(0);
  const [ready, setReady] = useState(false);

  // Init chart — retry counter in deps ensures re-run after layout
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    if ((rect.width === 0 || rect.height === 0) && retry < 10) {
      // Chrome 首次渲染 flex 容器可能高度为 0，最多重试 10 次
      const raf = requestAnimationFrame(() => setRetry((r) => r + 1));
      return () => cancelAnimationFrame(raf);
    }
    if (rect.width === 0 || rect.height === 0) {
      return; // 放弃，避免死循环
    }

    if (chartRef.current) {
      try { chartRef.current.remove(); } catch (_) {}
    }

    try {
      const chart = createChart(container, {
        width: rect.width, height: rect.height,
        layout: {
          background: { type: ColorType.Solid, color: darkMode ? '#000' : '#FFFFFF' },
          textColor: darkMode ? '#94A3B8' : '#475569',
        },
        grid: {
          vertLines: { color: darkMode ? '#1E293B' : '#E2E8F0' },
          horzLines: { color: darkMode ? '#1E293B' : '#E2E8F0' },
        },
        crosshair: { mode: 0 },
        rightPriceScale: { borderColor: darkMode ? '#334155' : '#CBD5E1' },
        timeScale: { borderColor: darkMode ? '#334155' : '#CBD5E1', timeVisible: true },
      });

      const cs = chart.addSeries(CandlestickSeries, {
        upColor: '#DC2626', downColor: '#16A34A',
        borderUpColor: '#DC2626', borderDownColor: '#16A34A',
        wickUpColor: '#DC2626', wickDownColor: '#16A34A',
      });
      const vs = chart.addSeries(HistogramSeries, { priceFormat: { type: 'volume' }, priceScaleId: '' });

      chartRef.current = chart;
      candleRef.current = cs;
      volumeRef.current = vs;
      maRefs.current = [];
      setReady(true);

      const onResize = () => {
        if (containerRef.current) {
          chart.applyOptions({ width: containerRef.current.clientWidth, height: containerRef.current.clientHeight });
        }
      };
      window.addEventListener('resize', onResize);

      return () => {
        window.removeEventListener('resize', onResize);
        try { chart.remove(); } catch (_) {}
        chartRef.current = null;
        candleRef.current = null;
        volumeRef.current = null;
        maRefs.current = [];
        setReady(false);
      };
    } catch (_) {
      return undefined;
    }
  }, [darkMode, retry]);

  // Update candle + volume data
  useEffect(() => {
    if (!ready || !data.length) return;
    try {
      const cd: CandlestickData[] = data.map((d) => ({
        time: d.time, open: d.open, high: d.high, low: d.low, close: d.close,
      }));
      candleRef.current?.setData(cd);

      const vd: HistogramData[] = data.map((d) => ({
        time: d.time, value: d.volume,
        color: d.close >= d.open ? '#DC262633' : '#16A34A33',
      }));
      volumeRef.current?.setData(vd);
    } catch (_) {}
  }, [data, ready]);

  // Draw MA lines
  useEffect(() => {
    const chart = chartRef.current;
    if (!ready || !chart || !data.length) return;

    // Remove old MA
    maRefs.current.forEach((s) => { try { chart.removeSeries(s); } catch (_) {} });
    maRefs.current = [];

    if (!indicators.includes('MA')) return;

    try {
      [5, 10, 20, 60].forEach((period, idx) => {
        const vals = calcMA(data, period);
        const ld: LineData[] = [];
        for (let i = 0; i < data.length; i++) {
          if (vals[i] !== null) ld.push({ time: data[i].time, value: vals[i]! });
        }
        if (ld.length > 0) {
          const ls = chart.addSeries(LineSeries, {
            color: MA_COLORS[idx % MA_COLORS.length],
            lineWidth: 1 as any, priceLineVisible: false, lastValueVisible: true,
          });
          ls.setData(ld);
          maRefs.current.push(ls);
        }
      });
    } catch (_) {}
  }, [data, indicators, ready]);

  return <div ref={containerRef} className="w-full h-full" />;
}

export function MainChart(props: MainChartProps) {
  return <ErrorBoundary><MainChartInner {...props} /></ErrorBoundary>;
}

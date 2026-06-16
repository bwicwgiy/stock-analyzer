import { useEffect, useRef, useState } from 'react';
import { createChart, ColorType, HistogramSeries, LineSeries, type IChartApi, type ISeriesApi, type HistogramData, type LineData } from 'lightweight-charts';
import type { KlineData, IndicatorType } from '@/types';
import { calcMACD, calcRSI } from '@/utils';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';

interface IndicatorChartProps {
  data: KlineData[];
  indicator: IndicatorType;
  darkMode: boolean;
}

function IndicatorChartInner({ data, indicator, darkMode }: IndicatorChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRefs = useRef<ISeriesApi<any>[]>([]);
  const [retry, setRetry] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    if (rect.width === 0 && retry < 10) {
      const raf = requestAnimationFrame(() => setRetry((r) => r + 1));
      return () => cancelAnimationFrame(raf);
    }
    if (rect.width === 0) return;

    if (chartRef.current) {
      try { chartRef.current.remove(); } catch (_) {}
      chartRef.current = null;
    }

    try {
      const chart = createChart(container, {
        width: rect.width,
        height: 120,
        layout: {
          background: { type: ColorType.Solid, color: darkMode ? '#000' : '#FFFFFF' },
          textColor: darkMode ? '#64748B' : '#64748B',
        },
        grid: {
          vertLines: { color: darkMode ? '#1E293B' : '#E2E8F0' },
          horzLines: { color: darkMode ? '#1E293B' : '#E2E8F0' },
        },
        crosshair: { mode: 0 },
        rightPriceScale: { borderColor: darkMode ? '#334155' : '#CBD5E1', scaleMargins: { top: 0.1, bottom: 0.1 } },
        timeScale: { visible: false },
      });

      chartRef.current = chart;
      seriesRefs.current = [];
      setReady(true);

      const handleResize = () => {
        if (containerRef.current) {
          chart.applyOptions({ width: containerRef.current.clientWidth });
        }
      };
      window.addEventListener('resize', handleResize);

      return () => {
        window.removeEventListener('resize', handleResize);
        try { chart.remove(); } catch (_) {}
        chartRef.current = null;
        setReady(false);
      };
    } catch (_) {
      return undefined;
    }
  }, [darkMode, retry]);

  useEffect(() => {
    const chart = chartRef.current;
    if (!ready || !chart || !data.length) return;

    // Remove old series
    seriesRefs.current.forEach((s) => { try { chart.removeSeries(s); } catch (_) {} });
    seriesRefs.current = [];

    try {
      if (indicator === 'MACD') {
        const macdData = calcMACD(data);
        const histData: HistogramData[] = macdData.map((d, i) => ({
          time: data[i].time, value: d.macd,
          color: d.macd >= 0 ? '#DC262644' : '#16A34A44',
        }));
        const hs = chart.addSeries(HistogramSeries, {});
        hs.setData(histData);
        seriesRefs.current.push(hs);

        const difData: LineData[] = macdData.map((d, i) => ({ time: data[i].time, value: d.dif }));
        const ds = chart.addSeries(LineSeries, { color: '#F59E0B', lineWidth: 1 as any, priceLineVisible: false });
        ds.setData(difData);
        seriesRefs.current.push(ds);

        const deaData: LineData[] = macdData.map((d, i) => ({ time: data[i].time, value: d.dea }));
        const es = chart.addSeries(LineSeries, { color: '#8B5CF6', lineWidth: 1 as any, priceLineVisible: false });
        es.setData(deaData);
        seriesRefs.current.push(es);
      } else if (indicator === 'RSI') {
        const rsiData = calcRSI(data);
        const lineData: LineData[] = [];
        for (let i = 0; i < data.length; i++) {
          if (rsiData[i] !== null) lineData.push({ time: data[i].time, value: rsiData[i]! });
        }
        const rs = chart.addSeries(LineSeries, { color: '#06B6D4', lineWidth: 1 as any, priceLineVisible: false });
        rs.setData(lineData);
        seriesRefs.current.push(rs);
      }
      chart.timeScale().fitContent();
    } catch (_) { /* chart error */ }
  }, [data, indicator, ready]);

  return <div ref={containerRef} className="w-full" />;
}

export function IndicatorChart(props: IndicatorChartProps) {
  return (
    <ErrorBoundary>
      <IndicatorChartInner {...props} />
    </ErrorBoundary>
  );
}

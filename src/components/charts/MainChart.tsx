import { useEffect, useRef } from 'react';
import { createChart, ColorType, CandlestickSeries, HistogramSeries, type IChartApi, type ISeriesApi, type CandlestickData, type HistogramData } from 'lightweight-charts';
import type { KlineData, IndicatorType } from '@/types';

interface MainChartProps {
  data: KlineData[];
  indicators: IndicatorType[];
  darkMode: boolean;
}

export function MainChart({ data, indicators: _indicators, darkMode }: MainChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candlestickSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const volumeSeriesRef = useRef<ISeriesApi<'Histogram'> | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const chart = createChart(containerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: darkMode ? '#0F172A' : '#FFFFFF' },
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

    const candlestickSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#DC2626',
      downColor: '#16A34A',
      borderUpColor: '#DC2626',
      borderDownColor: '#16A34A',
      wickUpColor: '#DC2626',
      wickDownColor: '#16A34A',
    });

    const volumeSeries = chart.addSeries(HistogramSeries, {
      priceFormat: { type: 'volume' },
      priceScaleId: '',
    });

    chartRef.current = chart;
    candlestickSeriesRef.current = candlestickSeries;
    volumeSeriesRef.current = volumeSeries;

    const handleResize = () => {
      if (containerRef.current) {
        chart.applyOptions({ width: containerRef.current.clientWidth, height: containerRef.current.clientHeight });
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize();

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, [darkMode]);

  useEffect(() => {
    if (!candlestickSeriesRef.current || !volumeSeriesRef.current || !data.length) return;

    const candleData: CandlestickData[] = data.map((d) => ({
      time: d.time,
      open: d.open,
      high: d.high,
      low: d.low,
      close: d.close,
    }));
    candlestickSeriesRef.current.setData(candleData);

    const volumeData: HistogramData[] = data.map((d) => ({
      time: d.time,
      value: d.volume,
      color: d.close >= d.open ? '#DC262633' : '#16A34A33',
    }));
    volumeSeriesRef.current.setData(volumeData);
  }, [data]);

  return <div ref={containerRef} className="w-full h-full" />;
}

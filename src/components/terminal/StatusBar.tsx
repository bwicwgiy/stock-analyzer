import { useEffect, useRef } from 'react';
import { useStockStore } from '@/stores';
import { useMarketIndices } from '@/hooks/useMarketIndices';
import type { MarketIndex } from '@/types';

function renderIndices(el: HTMLElement, indices: MarketIndex[]) {
  let html = '';
  indices.forEach((idx) => {
    const pct = idx.change >= 0 ? `+${idx.changePercent.toFixed(2)}%` : `${idx.changePercent.toFixed(2)}%`;
    const color = idx.change >= 0 ? '#DC2626' : '#16A34A';
    html += `<span style="display:inline-flex;align-items:center;gap:2px;padding:0 6px;flex-shrink:0">
      <span style="color:#888">${idx.name}</span>
      <span style="font-family:monospace;color:#CCC">${idx.price.toFixed(0)}</span>
      <span style="font-family:monospace;color:${color}">${pct}</span>
    </span>`;
  });
  el.innerHTML = html;
}

function renderBreadth(el: HTMLElement, indices: MarketIndex[]) {
  const up = indices.filter((i) => i.change >= 0).length;
  const down = indices.filter((i) => i.change < 0).length;
  el.innerHTML = `涨<span style="color:#DC2626;margin:0 2px">${up}</span>跌<span style="color:#16A34A;margin:0 2px">${down}</span>`;
}

export function StatusBar() {
  useMarketIndices();
  const indices = useStockStore((s) => s.indices);
  const stripRef = useRef<HTMLDivElement>(null);
  const breadthRef = useRef<HTMLSpanElement>(null);
  const clockRef = useRef<HTMLSpanElement>(null);

  // 直接用 DOM 更新指数，避开 React 协调
  useEffect(() => {
    if (stripRef.current) renderIndices(stripRef.current, indices);
  }, [indices]);

  useEffect(() => {
    if (breadthRef.current) renderBreadth(breadthRef.current, indices);
  }, [indices]);

  useEffect(() => {
    const el = clockRef.current;
    if (!el) return;
    const t = setInterval(() => {
      const now = new Date();
      el.textContent = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')} ${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}:${String(now.getSeconds()).padStart(2,'0')}`;
    }, 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="h-6 flex items-center px-2 bg-[#0D0D0D] border-b border-[#252525] text-[11px] shrink-0 gap-1 overflow-hidden select-none">
      <div ref={stripRef} className="flex items-center gap-1" />
      <span className="flex-1" />
      <span ref={breadthRef} className="text-[#666] shrink-0" />
      <span className="text-[#555] mx-1">|</span>
      <span ref={clockRef} className="text-[#888] font-mono shrink-0 w-[135px]" />
      <span className="text-[#555] mx-1">|</span>
      <span className="text-[#4A4] shrink-0">
        <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#4A4] mr-1 align-middle" />
        已连接
      </span>
    </div>
  );
}

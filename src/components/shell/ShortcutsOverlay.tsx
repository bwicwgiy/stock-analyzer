import { useEffect } from 'react';

interface ShortcutsOverlayProps {
  open: boolean;
  onClose: () => void;
}

const SHORTCUTS = [
  { key: 'Ctrl+M', desc: '切换 简洁/专业 模式' },
  { key: '?', desc: '显示/隐藏快捷键帮助' },
  { key: 'F', desc: '基本面数据面板' },
  { key: '1-8', desc: '切换时间帧 (分时→月K)' },
  { key: 'Esc', desc: '关闭弹窗/面板' },
];

export function ShortcutsOverlay({ open, onClose }: ShortcutsOverlayProps) {
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === '?') { e.preventDefault(); onClose(); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70" onClick={onClose}>
      <div className="bg-card-dark border border-border-dark rounded-lg shadow-2xl p-6 max-w-sm w-full mx-4" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-lg font-bold text-text-primary mb-4">⌨ 快捷键</h2>
        <div className="space-y-1.5">
          {SHORTCUTS.map((s) => (
            <div key={s.key} className="flex justify-between text-sm">
              <kbd className="px-2 py-0.5 bg-gray-800 rounded text-xs font-mono text-brand min-w-[70px] text-center">{s.key}</kbd>
              <span className="text-text-secondary">{s.desc}</span>
            </div>
          ))}
        </div>
        <p className="text-xs text-text-muted mt-4">按 Esc 或 ? 关闭</p>
      </div>
    </div>
  );
}

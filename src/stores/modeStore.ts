import { create } from 'zustand';

type Mode = 'dashboard' | 'terminal';

interface ModeState {
  mode: Mode;
  toggle: () => void;
  setMode: (mode: Mode) => void;
}

const savedMode = (localStorage.getItem('app-mode') as Mode) || 'dashboard';

export const useModeStore = create<ModeState>((set) => ({
  mode: savedMode,
  toggle: () =>
    set((state) => {
      const next = state.mode === 'dashboard' ? 'terminal' : 'dashboard';
      localStorage.setItem('app-mode', next);
      return { mode: next };
    }),
  setMode: (mode) => {
    localStorage.setItem('app-mode', mode);
    set({ mode });
  },
}));

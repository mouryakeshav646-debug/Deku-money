import { create } from 'zustand';

interface BetPanelState {
  active: boolean;
  initialAmount: number;
  win: number | null;
  autoAt: number | undefined;
}

interface AviatorState {
  multiplier: number;
  isPlaying: boolean;
  isCrashed: boolean;
  history: number[];
  countdown: number;
  panel1: BetPanelState;
  panel2: BetPanelState;
  
  // Actions
  setMultiplier: (m: number) => void;
  setGameState: (isPlaying: boolean, isCrashed: boolean) => void;
  addToHistory: (val: number) => void;
  setCountdown: (c: number) => void;
  setPanelBet: (panel: 1 | 2, amount: number, auto?: number) => void;
  setPanelWin: (panel: 1 | 2, winAmount: number) => void;
  cancelPanelBet: (panel: 1 | 2) => void;
  resetPanels: () => void;
  startNewRound: () => void;
}

const initialBetPanel: BetPanelState = {
  active: false,
  initialAmount: 0,
  win: null,
  autoAt: undefined,
};

export const useAviatorStore = create<AviatorState>((set) => ({
  multiplier: 1.0,
  isPlaying: false,
  isCrashed: false,
  history: [],
  countdown: 0,
  panel1: { ...initialBetPanel },
  panel2: { ...initialBetPanel },

  setMultiplier: (m) => set({ multiplier: m }),
  setGameState: (isPlaying, isCrashed) => set({ isPlaying, isCrashed }),
  addToHistory: (val) => set((state) => ({ 
    history: [val, ...state.history].slice(0, 20) 
  })),
  setCountdown: (c) => set({ countdown: c }),
  
  setPanelBet: (panel, amount, auto) => set((state) => ({
    [panel === 1 ? 'panel1' : 'panel2']: {
      active: true,
      initialAmount: amount,
      win: null,
      autoAt: auto,
    }
  })),

  cancelPanelBet: (panel) => set((state) => ({
    [panel === 1 ? 'panel1' : 'panel2']: { ...initialBetPanel }
  })),

  setPanelWin: (panel, winAmount) => set((state) => ({
    [panel === 1 ? 'panel1' : 'panel2']: {
      ...state[panel === 1 ? 'panel1' : 'panel2'],
      win: winAmount,
    }
  })),

  resetPanels: () => set({
    panel1: { ...initialBetPanel },
    panel2: { ...initialBetPanel },
  }),

  startNewRound: () => set({
    multiplier: 1.0,
    isPlaying: true,
    isCrashed: false,
    countdown: 0,
    // We don't reset panels here because win/active status should persist until crash or next bet
  }),
}));

import { create } from 'zustand';
import type { Timeframe, TickerUpdate, OHLCVBar } from '@/types/market';
import { INSTRUMENTS } from '@/lib/utils/instruments';

interface MarketState {
  selectedInstrumentId: string;
  timeframe: Timeframe;
  tickers: Record<string, TickerUpdate>;
  bars: Record<string, OHLCVBar[]>; // keyed by "instrumentId_timeframe"

  setSelectedInstrument: (id: string) => void;
  setTimeframe: (tf: Timeframe) => void;
  updateTicker: (id: string, tick: TickerUpdate) => void;
  setBars: (key: string, bars: OHLCVBar[]) => void;
  appendBar: (key: string, bar: OHLCVBar) => void;
  updateLastBar: (key: string, bar: OHLCVBar) => void;
}

export const useMarketStore = create<MarketState>((set) => ({
  selectedInstrumentId: 'XAUUSD',
  timeframe: '5m',
  tickers: {},
  bars: {},

  setSelectedInstrument: (id) => set({ selectedInstrumentId: id }),
  setTimeframe: (tf) => set({ timeframe: tf }),

  updateTicker: (id, tick) =>
    set((state) => ({
      tickers: { ...state.tickers, [id]: tick },
    })),

  setBars: (key, bars) =>
    set((state) => ({
      bars: { ...state.bars, [key]: bars },
    })),

  appendBar: (key, bar) =>
    set((state) => ({
      bars: {
        ...state.bars,
        [key]: [...(state.bars[key] || []), bar],
      },
    })),

  updateLastBar: (key, bar) =>
    set((state) => {
      const existing = state.bars[key] || [];
      if (existing.length === 0) return { bars: { ...state.bars, [key]: [bar] } };
      const updated = [...existing];
      updated[updated.length - 1] = bar;
      return { bars: { ...state.bars, [key]: updated } };
    }),
}));

// Selectors
export const useSelectedInstrument = () => {
  const id = useMarketStore((s) => s.selectedInstrumentId);
  return INSTRUMENTS.find((i) => i.id === id) || INSTRUMENTS[0];
};

export const useTicker = (instrumentId: string) =>
  useMarketStore((s) => s.tickers[instrumentId]);

export const useBarsKey = (instrumentId: string, timeframe: Timeframe) =>
  `${instrumentId}_${timeframe}`;

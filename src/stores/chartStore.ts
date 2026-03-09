import { create } from 'zustand';
import type { ChartConfig } from '@/types/chart';
import { DEFAULT_CHART_CONFIG } from '@/types/chart';

interface ChartState extends ChartConfig {
  toggleVWAP: () => void;
  toggleVolume: () => void;
  toggleVolumeProfile: () => void;
  toggleStdDevBands: () => void;
  toggleLevels: () => void;
  toggleSessionHighlight: () => void;
  setConfig: (config: Partial<ChartConfig>) => void;
}

export const useChartStore = create<ChartState>((set) => ({
  ...DEFAULT_CHART_CONFIG,

  toggleVWAP: () => set((s) => ({ showVWAP: !s.showVWAP })),
  toggleVolume: () => set((s) => ({ showVolume: !s.showVolume })),
  toggleVolumeProfile: () => set((s) => ({ showVolumeProfile: !s.showVolumeProfile })),
  toggleStdDevBands: () => set((s) => ({ showStdDevBands: !s.showStdDevBands })),
  toggleLevels: () => set((s) => ({ showLevels: !s.showLevels })),
  toggleSessionHighlight: () => set((s) => ({ showSessionHighlight: !s.showSessionHighlight })),
  setConfig: (config) => set(config),
}));

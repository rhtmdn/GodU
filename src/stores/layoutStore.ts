import { create } from 'zustand';
import type { ResponsiveLayouts } from 'react-grid-layout';

interface LayoutState {
  layouts: ResponsiveLayouts;
  panelVisibility: Record<string, boolean>;

  setResponsiveLayouts: (layouts: ResponsiveLayouts) => void;
  togglePanel: (id: string) => void;
  setPanelVisible: (id: string, visible: boolean) => void;
}

const DEFAULT_VISIBILITY: Record<string, boolean> = {
  chart: true,
  watchlist: true,
  keyLevels: true,
  posCalc: true,
  journal: true,
  calendar: true,
  notepad: true,
  correlation: true,
};

export const useLayoutStore = create<LayoutState>((set) => ({
  layouts: {},
  panelVisibility: DEFAULT_VISIBILITY,

  setResponsiveLayouts: (layouts) => {
    set({ layouts });
    if (typeof window !== 'undefined') {
      localStorage.setItem('dashboard-layouts', JSON.stringify(layouts));
    }
  },

  togglePanel: (id) =>
    set((s) => ({
      panelVisibility: {
        ...s.panelVisibility,
        [id]: !s.panelVisibility[id],
      },
    })),

  setPanelVisible: (id, visible) =>
    set((s) => ({
      panelVisibility: { ...s.panelVisibility, [id]: visible },
    })),
}));

export interface PanelConfig {
  id: string;
  title: string;
  visible: boolean;
  minimized: boolean;
}

export const DEFAULT_PANELS: PanelConfig[] = [
  { id: 'chart', title: 'Chart', visible: true, minimized: false },
  { id: 'watchlist', title: 'Watchlist', visible: true, minimized: false },
  { id: 'keyLevels', title: 'Key Levels', visible: true, minimized: false },
  { id: 'posCalc', title: 'Position Calculator', visible: true, minimized: false },
  { id: 'journal', title: 'Trade Journal', visible: true, minimized: false },
  { id: 'calendar', title: 'Economic Calendar', visible: true, minimized: false },
  { id: 'notepad', title: 'Session Notes', visible: true, minimized: false },
  { id: 'correlation', title: 'Correlation', visible: true, minimized: false },
];

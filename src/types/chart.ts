import type { Timeframe } from './market';

export interface ChartConfig {
  timeframe: Timeframe;
  showVWAP: boolean;
  showVolume: boolean;
  showVolumeProfile: boolean;
  showStdDevBands: boolean;
  showLevels: boolean;
  showSessionHighlight: boolean;
}

export const DEFAULT_CHART_CONFIG: ChartConfig = {
  timeframe: '5m',
  showVWAP: true,
  showVolume: true,
  showVolumeProfile: true,
  showStdDevBands: true,
  showLevels: true,
  showSessionHighlight: true,
};

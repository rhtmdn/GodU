'use client';

import { useChartStore } from '@/stores/chartStore';
import { cn } from '@/lib/utils';
import {
  TrendingUp,
  BarChart3,
  BarChartHorizontal,
  Layers,
  Grid3X3,
  Clock,
} from 'lucide-react';

const TOGGLES = [
  { key: 'showVWAP' as const, label: 'VWAP', icon: TrendingUp, toggle: 'toggleVWAP' as const },
  { key: 'showVolume' as const, label: 'Vol', icon: BarChart3, toggle: 'toggleVolume' as const },
  { key: 'showVolumeProfile' as const, label: 'VP', icon: BarChartHorizontal, toggle: 'toggleVolumeProfile' as const },
  { key: 'showStdDevBands' as const, label: 'StdDev', icon: Layers, toggle: 'toggleStdDevBands' as const },
  { key: 'showLevels' as const, label: 'Levels', icon: Grid3X3, toggle: 'toggleLevels' as const },
  { key: 'showSessionHighlight' as const, label: 'Sessions', icon: Clock, toggle: 'toggleSessionHighlight' as const },
];

export function ChartToolbar() {
  const store = useChartStore();

  return (
    <div className="flex items-center gap-1">
      {TOGGLES.map(({ key, label, icon: Icon, toggle }) => (
        <button
          key={key}
          onClick={() => store[toggle]()}
          className={cn(
            'flex items-center gap-1 px-2 py-1 text-xs font-mono rounded transition-colors',
            store[key]
              ? 'bg-accent text-accent-foreground'
              : 'text-muted-foreground/50 hover:text-muted-foreground',
          )}
          title={label}
        >
          <Icon className="w-3 h-3" />
          <span className="hidden sm:inline">{label}</span>
        </button>
      ))}
    </div>
  );
}

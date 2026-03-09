'use client';

import { useMarketStore } from '@/stores/marketStore';
import { TIMEFRAME_MAP } from '@/lib/constants';
import type { Timeframe } from '@/types/market';
import { cn } from '@/lib/utils';

const TIMEFRAMES = Object.entries(TIMEFRAME_MAP) as [Timeframe, typeof TIMEFRAME_MAP[Timeframe]][];

export function TimeframeSelector() {
  const timeframe = useMarketStore((s) => s.timeframe);
  const setTimeframe = useMarketStore((s) => s.setTimeframe);

  return (
    <div className="flex items-center gap-1">
      {TIMEFRAMES.map(([tf, config]) => (
        <button
          key={tf}
          onClick={() => setTimeframe(tf)}
          className={cn(
            'px-2 py-1 text-xs font-mono rounded transition-colors',
            timeframe === tf
              ? 'bg-primary text-primary-foreground'
              : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
          )}
        >
          {config.label}
        </button>
      ))}
    </div>
  );
}

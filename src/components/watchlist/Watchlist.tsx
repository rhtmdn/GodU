'use client';

import { useMemo } from 'react';
import { INSTRUMENTS } from '@/lib/utils/instruments';
import { useMarketStore } from '@/stores/marketStore';
import { formatPrice, formatPercent, formatVolume } from '@/lib/utils/formatters';
import { Sparkline } from './Sparkline';
import { cn } from '@/lib/utils';

export function Watchlist() {
  const selectedId = useMarketStore((s) => s.selectedInstrumentId);
  const setSelected = useMarketStore((s) => s.setSelectedInstrument);
  const tickers = useMarketStore((s) => s.tickers);
  const allBars = useMarketStore((s) => s.bars);

  // Build sparkline data for each instrument (last 30 bars of whatever TF is loaded)
  const sparklines = useMemo(() => {
    const result: Record<string, number[]> = {};
    for (const inst of INSTRUMENTS) {
      const anyKey = Object.keys(allBars).find(k => k.startsWith(inst.id));
      if (anyKey && allBars[anyKey]?.length > 2) {
        result[inst.id] = allBars[anyKey].slice(-30).map(b => b.close);
      }
    }
    return result;
  }, [allBars]);

  return (
    <div className="h-full overflow-auto">
      <table className="w-full text-xs font-mono">
        <thead>
          <tr className="text-muted-foreground border-b border-border sticky top-0 bg-card">
            <th className="text-left py-1.5 px-2">Symbol</th>
            <th className="text-right py-1.5 px-2">Price</th>
            <th className="text-right py-1.5 px-2">Chg%</th>
            <th className="text-center py-1.5 px-2">Trend</th>
            <th className="text-right py-1.5 px-2 hidden sm:table-cell">Vol</th>
          </tr>
        </thead>
        <tbody>
          {INSTRUMENTS.map((inst) => {
            const tick = tickers[inst.id];
            const isSelected = selectedId === inst.id;
            const isUp = (tick?.changePercent || 0) >= 0;
            const sparkData = sparklines[inst.id];

            return (
              <tr
                key={inst.id}
                onClick={() => setSelected(inst.id)}
                className={cn(
                  'cursor-pointer transition-colors border-b border-border/50',
                  isSelected
                    ? 'bg-accent'
                    : 'hover:bg-accent/50',
                )}
              >
                <td className="py-1.5 px-2">
                  <div className="flex flex-col">
                    <span className="font-semibold text-foreground">{inst.id}</span>
                    <span className="text-[10px] text-muted-foreground">{inst.displayName}</span>
                  </div>
                </td>
                <td className="text-right py-1.5 px-2 tabular-nums">
                  {tick ? formatPrice(tick.price, inst.decimals) : '—'}
                </td>
                <td className={cn(
                  'text-right py-1.5 px-2 tabular-nums',
                  isUp ? 'text-green-500' : 'text-red-500',
                )}>
                  {tick ? formatPercent(tick.changePercent) : '—'}
                </td>
                <td className="py-1 px-2">
                  <div className="flex justify-center">
                    {sparkData ? (
                      <Sparkline data={sparkData} width={56} height={18} />
                    ) : (
                      <span className="text-muted-foreground/30 text-[9px]">—</span>
                    )}
                  </div>
                </td>
                <td className="text-right py-1.5 px-2 tabular-nums text-muted-foreground hidden sm:table-cell">
                  {tick ? formatVolume(tick.volume) : '—'}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

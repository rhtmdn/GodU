'use client';

import type { KeyLevel } from '@/types/market';
import { formatPrice } from '@/lib/utils/formatters';
import { cn } from '@/lib/utils';

interface KeyLevelsProps {
  levels: KeyLevel[];
  currentPrice?: number;
}

const TYPE_LABELS: Record<string, string> = {
  pdh: 'Previous Day High',
  pdl: 'Previous Day Low',
  weekly_high: 'Weekly High',
  weekly_low: 'Weekly Low',
  monthly_high: 'Monthly High',
  monthly_low: 'Monthly Low',
  round: 'Round Number',
};

export function KeyLevelsPanel({ levels, currentPrice }: KeyLevelsProps) {
  const sorted = [...levels].sort((a, b) => b.price - a.price);

  return (
    <div className="p-2 overflow-auto h-full">
      <table className="w-full text-xs font-mono">
        <thead>
          <tr className="text-muted-foreground border-b border-border">
            <th className="text-left py-1 px-1">Level</th>
            <th className="text-right py-1 px-1">Price</th>
            <th className="text-right py-1 px-1">Dist</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((level, i) => {
            const dist = currentPrice
              ? ((level.price - currentPrice) / currentPrice * 100)
              : 0;
            const isAbove = dist > 0;

            return (
              <tr key={`${level.type}-${i}`} className="border-b border-border/30">
                <td className="py-1 px-1">
                  <div className="flex items-center gap-1.5">
                    <div
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: level.color }}
                    />
                    <span className="text-muted-foreground truncate" title={TYPE_LABELS[level.type]}>
                      {level.label}
                    </span>
                  </div>
                </td>
                <td className="text-right py-1 px-1 tabular-nums">
                  {formatPrice(level.price)}
                </td>
                <td className={cn(
                  'text-right py-1 px-1 tabular-nums',
                  isAbove ? 'text-green-500/70' : 'text-red-500/70',
                )}>
                  {currentPrice ? `${dist >= 0 ? '+' : ''}${dist.toFixed(2)}%` : '—'}
                </td>
              </tr>
            );
          })}
          {sorted.length === 0 && (
            <tr>
              <td colSpan={3} className="text-center text-muted-foreground py-4">
                No levels available
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

'use client';

import { useMemo } from 'react';
import { useMarketStore } from '@/stores/marketStore';
import { INSTRUMENTS } from '@/lib/utils/instruments';
import { computeCorrelationMatrix } from '@/lib/indicators/correlation';
import { cn } from '@/lib/utils';

function getCorrelationColor(value: number): string {
  if (value >= 0.7) return 'bg-green-600/80';
  if (value >= 0.3) return 'bg-green-600/40';
  if (value >= -0.3) return 'bg-muted';
  if (value >= -0.7) return 'bg-red-600/40';
  return 'bg-red-600/80';
}

export function CorrelationHeatmap() {
  const bars = useMarketStore((s) => s.bars);

  const { instruments, matrix } = useMemo(() => {
    const data: Record<string, number[]> = {};

    for (const inst of INSTRUMENTS) {
      const key = `${inst.id}_1d`;
      const instBars = bars[key];
      if (instBars && instBars.length > 10) {
        data[inst.id] = instBars.map(b => b.close);
      }
    }

    if (Object.keys(data).length < 2) {
      // Use available bars from any timeframe
      for (const inst of INSTRUMENTS) {
        if (data[inst.id]) continue;
        const anyKey = Object.keys(bars).find(k => k.startsWith(inst.id));
        if (anyKey && bars[anyKey].length > 10) {
          data[inst.id] = bars[anyKey].map(b => b.close);
        }
      }
    }

    return computeCorrelationMatrix(data);
  }, [bars]);

  if (instruments.length < 2) {
    return (
      <div className="p-4 text-center text-xs text-muted-foreground">
        Loading correlation data...
      </div>
    );
  }

  return (
    <div className="p-2 overflow-auto h-full">
      <table className="w-full text-[10px] font-mono">
        <thead>
          <tr>
            <th className="p-1"></th>
            {instruments.map((id) => (
              <th key={id} className="p-1 text-center text-muted-foreground">
                {id.replace('USD', '').slice(0, 3)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {instruments.map((rowId, i) => (
            <tr key={rowId}>
              <td className="p-1 text-muted-foreground">{rowId.replace('USD', '').slice(0, 3)}</td>
              {instruments.map((_, j) => (
                <td key={j} className="p-0.5 text-center">
                  <div
                    className={cn(
                      'rounded px-1 py-0.5',
                      i === j ? 'bg-primary/20' : getCorrelationColor(matrix[i][j]),
                    )}
                  >
                    {i === j ? '1.00' : matrix[i][j].toFixed(2)}
                  </div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

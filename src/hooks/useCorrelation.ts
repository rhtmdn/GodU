'use client';

import { useMemo } from 'react';
import { useMarketStore } from '@/stores/marketStore';
import { INSTRUMENTS } from '@/lib/utils/instruments';
import { computeCorrelationMatrix } from '@/lib/indicators/correlation';

/**
 * Hook that computes the Pearson correlation matrix between all instruments.
 */
export function useCorrelation() {
    const bars = useMarketStore((s) => s.bars);

    const { instruments, matrix } = useMemo(() => {
        const data: Record<string, number[]> = {};

        // Prefer daily bars for correlation
        for (const inst of INSTRUMENTS) {
            const dailyKey = `${inst.id}_1d`;
            const instBars = bars[dailyKey];
            if (instBars && instBars.length > 10) {
                data[inst.id] = instBars.map(b => b.close);
            }
        }

        // Fallback to whatever bars are available
        if (Object.keys(data).length < 2) {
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

    return { instruments, matrix };
}

'use client';

import { useMemo } from 'react';
import type { OHLCVBar, VWAPPoint, StdDevBands } from '@/types/market';
import { computeStdDevBands } from '@/lib/indicators/stddev';

/**
 * Computes ±1σ and ±2σ standard deviation bands from VWAP.
 */
export function useStdDevBands(bars: OHLCVBar[], vwapValues: VWAPPoint[]): StdDevBands {
    return useMemo(() => computeStdDevBands(bars, vwapValues), [bars, vwapValues]);
}

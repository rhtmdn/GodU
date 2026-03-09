'use client';

import { useMemo } from 'react';
import type { OHLCVBar, VolumeBucket } from '@/types/market';
import { computeVolumeProfile, findPOC, findValueArea } from '@/lib/indicators/volumeProfile';

/**
 * Computes volume profile with POC and value area from OHLCV bars.
 */
export function useVolumeProfile(bars: OHLCVBar[], bucketCount: number = 40) {
    return useMemo(() => {
        const buckets = computeVolumeProfile(bars, bucketCount);
        const poc = findPOC(buckets);
        const valueArea = findValueArea(buckets);
        return { buckets, poc, valueArea };
    }, [bars, bucketCount]);
}

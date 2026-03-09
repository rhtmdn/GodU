import type { OHLCVBar, VolumeBucket } from '@/types/market';

export function computeVolumeProfile(
  bars: OHLCVBar[],
  bucketCount: number = 40,
): VolumeBucket[] {
  if (bars.length === 0) return [];

  let maxPrice = -Infinity;
  let minPrice = Infinity;

  for (const bar of bars) {
    if (bar.high > maxPrice) maxPrice = bar.high;
    if (bar.low < minPrice) minPrice = bar.low;
  }

  const range = maxPrice - minPrice;
  if (range <= 0) return [];

  const bucketSize = range / bucketCount;
  const buckets: VolumeBucket[] = Array.from({ length: bucketCount }, (_, i) => ({
    priceLevel: minPrice + (i + 0.5) * bucketSize,
    volume: 0,
    priceLow: minPrice + i * bucketSize,
    priceHigh: minPrice + (i + 1) * bucketSize,
  }));

  for (const bar of bars) {
    const barRange = bar.high - bar.low;
    for (const bucket of buckets) {
      const overlap = Math.max(
        0,
        Math.min(bar.high, bucket.priceHigh) - Math.max(bar.low, bucket.priceLow),
      );
      if (overlap > 0) {
        const proportion = barRange > 0 ? overlap / barRange : 1 / bucketCount;
        bucket.volume += bar.volume * proportion;
      }
    }
  }

  return buckets;
}

export function findPOC(buckets: VolumeBucket[]): VolumeBucket | null {
  if (buckets.length === 0) return null;
  return buckets.reduce((max, b) => (b.volume > max.volume ? b : max), buckets[0]);
}

export function findValueArea(
  buckets: VolumeBucket[],
  percentage: number = 0.7,
): { high: number; low: number } {
  const totalVolume = buckets.reduce((sum, b) => sum + b.volume, 0);
  const targetVolume = totalVolume * percentage;

  const sorted = [...buckets].sort((a, b) => b.volume - a.volume);
  let cumVolume = 0;
  let high = -Infinity;
  let low = Infinity;

  for (const bucket of sorted) {
    cumVolume += bucket.volume;
    if (bucket.priceHigh > high) high = bucket.priceHigh;
    if (bucket.priceLow < low) low = bucket.priceLow;
    if (cumVolume >= targetVolume) break;
  }

  return { high, low };
}

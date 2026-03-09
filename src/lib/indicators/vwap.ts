import type { OHLCVBar, VWAPPoint } from '@/types/market';

export function computeVWAP(bars: OHLCVBar[]): VWAPPoint[] {
  if (bars.length === 0) return [];

  let cumTPV = 0;
  let cumVol = 0;
  let lastDay = -1;
  const result: VWAPPoint[] = [];

  for (const bar of bars) {
    const date = new Date(bar.time * 1000);
    const day = date.getUTCDate();

    // Reset at new day
    if (day !== lastDay && lastDay !== -1) {
      cumTPV = 0;
      cumVol = 0;
    }
    lastDay = day;

    const tp = (bar.high + bar.low + bar.close) / 3;
    cumTPV += tp * bar.volume;
    cumVol += bar.volume;

    result.push({
      time: bar.time,
      value: cumVol > 0 ? cumTPV / cumVol : tp,
    });
  }

  return result;
}

export function computeVWAPFromPoint(
  bars: OHLCVBar[],
  anchorTime: number,
): VWAPPoint[] {
  const startIdx = bars.findIndex(b => b.time >= anchorTime);
  if (startIdx === -1) return [];
  return computeVWAP(bars.slice(startIdx));
}

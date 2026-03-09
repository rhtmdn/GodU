import type { OHLCVBar, VWAPPoint, StdDevBands } from '@/types/market';

export function computeStdDevBands(
  bars: OHLCVBar[],
  vwapValues: VWAPPoint[],
): StdDevBands {
  const upper2: VWAPPoint[] = [];
  const upper1: VWAPPoint[] = [];
  const lower1: VWAPPoint[] = [];
  const lower2: VWAPPoint[] = [];

  if (bars.length === 0 || vwapValues.length === 0) {
    return { upper2, upper1, lower1, lower2 };
  }

  let cumWeightedSqDev = 0;
  let cumVol = 0;
  let lastDay = -1;

  for (let i = 0; i < bars.length && i < vwapValues.length; i++) {
    const bar = bars[i];
    const vwap = vwapValues[i];
    const date = new Date(bar.time * 1000);
    const day = date.getUTCDate();

    if (day !== lastDay && lastDay !== -1) {
      cumWeightedSqDev = 0;
      cumVol = 0;
    }
    lastDay = day;

    const tp = (bar.high + bar.low + bar.close) / 3;
    cumWeightedSqDev += bar.volume * Math.pow(tp - vwap.value, 2);
    cumVol += bar.volume;

    const variance = cumVol > 0 ? cumWeightedSqDev / cumVol : 0;
    const stdDev = Math.sqrt(variance);

    upper2.push({ time: bar.time, value: vwap.value + 2 * stdDev });
    upper1.push({ time: bar.time, value: vwap.value + stdDev });
    lower1.push({ time: bar.time, value: vwap.value - stdDev });
    lower2.push({ time: bar.time, value: vwap.value - 2 * stdDev });
  }

  return { upper2, upper1, lower1, lower2 };
}

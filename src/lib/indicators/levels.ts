import type { OHLCVBar, KeyLevel } from '@/types/market';
import { CHART_COLORS } from '@/lib/constants';

export function computeKeyLevels(
  dailyBars: OHLCVBar[],
  currentPrice: number,
): KeyLevel[] {
  const levels: KeyLevel[] = [];

  if (dailyBars.length < 2) return levels;

  // Previous day high/low (most recent completed day)
  const prevDay = dailyBars[dailyBars.length - 2];
  if (prevDay) {
    levels.push({ label: 'PDH', price: prevDay.high, type: 'pdh', color: CHART_COLORS.pdh });
    levels.push({ label: 'PDL', price: prevDay.low, type: 'pdl', color: CHART_COLORS.pdl });
  }

  // Weekly high/low (last 5 trading days)
  const weekBars = dailyBars.slice(-6, -1);
  if (weekBars.length > 0) {
    const weekHigh = Math.max(...weekBars.map(b => b.high));
    const weekLow = Math.min(...weekBars.map(b => b.low));
    levels.push({ label: 'WH', price: weekHigh, type: 'weekly_high', color: CHART_COLORS.weeklyHigh });
    levels.push({ label: 'WL', price: weekLow, type: 'weekly_low', color: CHART_COLORS.weeklyLow });
  }

  // Monthly high/low (last ~22 trading days)
  const monthBars = dailyBars.slice(-23, -1);
  if (monthBars.length > 0) {
    const monthHigh = Math.max(...monthBars.map(b => b.high));
    const monthLow = Math.min(...monthBars.map(b => b.low));
    levels.push({ label: 'MH', price: monthHigh, type: 'monthly_high', color: CHART_COLORS.monthlyHigh });
    levels.push({ label: 'ML', price: monthLow, type: 'monthly_low', color: CHART_COLORS.monthlyLow });
  }

  // Round numbers near current price
  if (currentPrice > 0) {
    const magnitude = Math.pow(10, Math.floor(Math.log10(currentPrice)) - 1);
    const roundStep = magnitude * 5;
    const nearestRound = Math.round(currentPrice / roundStep) * roundStep;
    for (let i = -2; i <= 2; i++) {
      const roundPrice = nearestRound + i * roundStep;
      if (Math.abs(roundPrice - currentPrice) / currentPrice < 0.05) {
        levels.push({
          label: roundPrice.toFixed(0),
          price: roundPrice,
          type: 'round',
          color: '#6b728050',
        });
      }
    }
  }

  return levels;
}

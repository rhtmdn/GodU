import type { OHLCVBar } from '@/types/market';

function generateMockDailyBars(symbol: string): OHLCVBar[] {
  const basePrices: Record<string, number> = {
    'GC=F': 2935,
    'SI=F': 32.8,
    'ES=F': 5720,
    'CL=F': 67.8,
    'BTC-USD': 68800,
    'ETH-USD': 2020,
  };

  const base = basePrices[symbol] || 100;
  const volatility = base * 0.012;
  const now = Math.floor(Date.now() / 1000);
  const daySeconds = 86400;
  const count = 90;
  const bars: OHLCVBar[] = [];
  let price = base;

  let seed = symbol.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const random = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };

  for (let i = 0; i < count; i++) {
    const time = now - (count - i) * daySeconds;
    const change = (random() - 0.48) * volatility;
    const open = price;
    const close = open + change;
    const high = Math.max(open, close) + random() * volatility * 0.3;
    const low = Math.min(open, close) - random() * volatility * 0.3;

    bars.push({
      time,
      open: parseFloat(open.toFixed(2)),
      high: parseFloat(high.toFixed(2)),
      low: parseFloat(low.toFixed(2)),
      close: parseFloat(close.toFixed(2)),
      volume: Math.floor(50000 + random() * 200000),
    });

    price = close;
  }

  return bars;
}

/**
 * Fetches historical data from Yahoo Finance.
 * Falls back to mock data on static hosting or when Yahoo is blocked.
 */
export async function fetchYahooHistory(
  symbol: string,
  interval: string = '1d',
  range: string = '3mo',
): Promise<OHLCVBar[]> {
  // Try API route first (works in dev mode)
  try {
    const res = await fetch(
      `/api/market/history?symbol=${encodeURIComponent(symbol)}&interval=${interval}&range=${range}`,
    );
    if (res.ok) {
      const data = await res.json();
      if (data.bars && data.bars.length > 0) return data.bars;
    }
  } catch {
    // API route not available — fall through to mock
  }

  // Return mock data
  return generateMockDailyBars(symbol);
}

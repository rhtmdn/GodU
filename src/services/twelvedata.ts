import type { OHLCVBar } from '@/types/market';

// ---- Mock data generator (used when API keys are unavailable or on static hosting) ----

function generateMockCandles(symbol: string, interval: string, count: number): OHLCVBar[] {
  const basePrices: Record<string, number> = {
    'XAU/USD': 2935,
    'XAG/USD': 32.8,
    'SPX': 5720,
    'CL': 67.8,
  };

  const volatilities: Record<string, number> = {
    'XAU/USD': 5,
    'XAG/USD': 0.15,
    'SPX': 15,
    'CL': 0.4,
  };

  const basePrice = basePrices[symbol] || 100;
  const volatility = volatilities[symbol] || basePrice * 0.002;

  const intervalMap: Record<string, number> = {
    '1min': 60,
    '5min': 300,
    '15min': 900,
    '1h': 3600,
    '4h': 14400,
    '1day': 86400,
  };
  const barSeconds = intervalMap[interval] || 300;

  const now = Math.floor(Date.now() / 1000);
  const startTime = now - count * barSeconds;

  let currentPrice = basePrice;
  const bars: OHLCVBar[] = [];

  let seed = symbol.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const random = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };

  for (let i = 0; i < count; i++) {
    const time = startTime + i * barSeconds;
    const trend = Math.sin(i / 50) * volatility * 0.3;
    const noise = (random() - 0.5) * 2 * volatility;
    const change = trend + noise;

    const open = currentPrice;
    const close = open + change;
    const high = Math.max(open, close) + random() * volatility * 0.5;
    const low = Math.min(open, close) - random() * volatility * 0.5;
    const volume = Math.floor(100 + random() * 2000);

    bars.push({
      time,
      open: parseFloat(open.toFixed(2)),
      high: parseFloat(high.toFixed(2)),
      low: parseFloat(low.toFixed(2)),
      close: parseFloat(close.toFixed(2)),
      volume,
    });

    currentPrice = close;
  }

  return bars;
}

function getMockQuote(symbol: string) {
  const mockPrices: Record<string, { price: number; open: number; high: number; low: number }> = {
    'XAU/USD': { price: 2935.50, open: 2928.00, high: 2942.30, low: 2921.10 },
    'XAG/USD': { price: 32.85, open: 32.60, high: 33.10, low: 32.45 },
    'SPX': { price: 5720.30, open: 5705.00, high: 5735.50, low: 5698.20 },
    'CL': { price: 67.85, open: 67.40, high: 68.20, low: 67.10 },
  };

  const mock = mockPrices[symbol];
  if (mock) {
    return {
      price: mock.price,
      open: mock.open,
      high: mock.high,
      low: mock.low,
      change: mock.price - mock.open,
      percent_change: ((mock.price - mock.open) / mock.open * 100),
      volume: 0,
    };
  }
  return { price: 0, open: 0, high: 0, low: 0, change: 0, percent_change: 0, volume: 0 };
}

// ---- Twelve Data fetching (direct + fallback) ----

/**
 * Fetches candles from Twelve Data.
 * In static export mode (GitHub Pages), uses mock data since API routes aren't available.
 * In dev mode with API key, proxies through API route.
 */
export async function fetchTwelveDataCandles(
  symbol: string,
  interval: string,
  outputsize: number = 500,
): Promise<OHLCVBar[]> {
  // Try API route first (works in dev mode)
  try {
    const res = await fetch(
      `/api/market/candles?symbol=${encodeURIComponent(symbol)}&interval=${interval}&outputsize=${outputsize}`,
    );
    if (res.ok) {
      const data = await res.json();
      if (data.bars && data.bars.length > 0) return data.bars;
    }
  } catch {
    // API route not available (static hosting) — fall through to mock
  }

  // Return mock data
  return generateMockCandles(symbol, interval, outputsize);
}

/**
 * Fetches quote from Twelve Data.
 * Falls back to mock data on static hosting.
 */
export async function fetchTwelveDataQuote(symbol: string): Promise<{
  price: number;
  open: number;
  high: number;
  low: number;
  change: number;
  percent_change: number;
  volume: number;
}> {
  try {
    const res = await fetch(
      `/api/market/quotes?symbol=${encodeURIComponent(symbol)}`,
    );
    if (res.ok) {
      const data = await res.json();
      if (data.price) return data;
    }
  } catch {
    // API route not available — fall through to mock
  }

  return getMockQuote(symbol);
}

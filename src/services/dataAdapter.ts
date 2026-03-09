import type { OHLCVBar, TickerUpdate, Instrument, Timeframe } from '@/types/market';
import { fetchBinanceKlines } from './binance';
import { fetchTwelveDataCandles } from './twelvedata';
import { fetchYahooHistory } from './yahoo';
import { TIMEFRAME_MAP } from '@/lib/constants';

export async function fetchHistoricalBars(
  instrument: Instrument,
  timeframe: Timeframe,
  limit: number = 500,
): Promise<OHLCVBar[]> {
  const tf = TIMEFRAME_MAP[timeframe];

  switch (instrument.source) {
    case 'binance':
      if (!instrument.binanceSymbol) throw new Error(`No Binance symbol for ${instrument.id}`);
      return fetchBinanceKlines(
        instrument.binanceSymbol.toUpperCase(),
        tf.binance,
        limit,
      );

    case 'twelvedata':
      if (!instrument.twelveDataSymbol) throw new Error(`No TwelveData symbol for ${instrument.id}`);
      return fetchTwelveDataCandles(instrument.twelveDataSymbol, tf.twelvedata, limit);

    default:
      // Fallback to Yahoo for daily data
      if (instrument.yahooSymbol) {
        return fetchYahooHistory(instrument.yahooSymbol);
      }
      throw new Error(`No data source for ${instrument.id}`);
  }
}

export async function fetchDailyBars(instrument: Instrument): Promise<OHLCVBar[]> {
  if (instrument.yahooSymbol) {
    return fetchYahooHistory(instrument.yahooSymbol, '1d', '3mo');
  }
  if (instrument.source === 'binance' && instrument.binanceSymbol) {
    return fetchBinanceKlines(instrument.binanceSymbol.toUpperCase(), '1d', 90);
  }
  if (instrument.twelveDataSymbol) {
    return fetchTwelveDataCandles(instrument.twelveDataSymbol, '1day', 90);
  }
  return [];
}

export function binanceTickerToUpdate(
  instrumentId: string,
  data: { c: string; o: string; h: string; l: string; v: string; P: string },
): TickerUpdate {
  return {
    instrumentId,
    price: parseFloat(data.c),
    open: parseFloat(data.o),
    high: parseFloat(data.h),
    low: parseFloat(data.l),
    change: parseFloat(data.c) - parseFloat(data.o),
    changePercent: parseFloat(data.P),
    volume: parseFloat(data.v),
    timestamp: Date.now(),
  };
}

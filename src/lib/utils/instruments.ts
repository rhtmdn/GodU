import type { Instrument } from '@/types/market';

export const INSTRUMENTS: Instrument[] = [
  {
    id: 'XAUUSD',
    symbol: 'XAU/USD',
    displayName: 'Gold',
    source: 'twelvedata',
    type: 'metal',
    decimals: 2,
    twelveDataSymbol: 'XAU/USD',
    yahooSymbol: 'GC=F',
  },
  {
    id: 'XAGUSD',
    symbol: 'XAG/USD',
    displayName: 'Silver',
    source: 'twelvedata',
    type: 'metal',
    decimals: 3,
    twelveDataSymbol: 'XAG/USD',
    yahooSymbol: 'SI=F',
  },
  {
    id: 'SPX',
    symbol: 'SPX',
    displayName: 'S&P 500',
    source: 'twelvedata',
    type: 'index',
    decimals: 2,
    twelveDataSymbol: 'SPX',
    yahooSymbol: 'ES=F',
  },
  {
    id: 'BTCUSD',
    symbol: 'BTC/USD',
    displayName: 'Bitcoin',
    source: 'binance',
    type: 'crypto',
    decimals: 2,
    binanceSymbol: 'btcusdt',
    yahooSymbol: 'BTC-USD',
  },
  {
    id: 'ETHUSD',
    symbol: 'ETH/USD',
    displayName: 'Ethereum',
    source: 'binance',
    type: 'crypto',
    decimals: 2,
    binanceSymbol: 'ethusdt',
    yahooSymbol: 'ETH-USD',
  },
  {
    id: 'USOUSD',
    symbol: 'USO/USD',
    displayName: 'Crude Oil',
    source: 'twelvedata',
    type: 'commodity',
    decimals: 2,
    twelveDataSymbol: 'CL',
    yahooSymbol: 'CL=F',
  },
];

export function getInstrument(id: string): Instrument | undefined {
  return INSTRUMENTS.find(i => i.id === id);
}

export function getInstrumentsBySource(source: string): Instrument[] {
  return INSTRUMENTS.filter(i => i.source === source);
}

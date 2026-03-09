'use client';

import { useMemo } from 'react';
import { ResponsiveGridLayout, useContainerWidth, verticalCompactor, type ResponsiveLayouts, type Layout } from 'react-grid-layout';
import { PanelWrapper } from './PanelWrapper';
import { Header } from './Header';
import { ChartPanel } from '@/components/chart/ChartContainer';
import { TimeframeSelector } from '@/components/chart/TimeframeSelector';
import { ChartToolbar } from '@/components/chart/ChartToolbar';
import { Watchlist } from '@/components/watchlist/Watchlist';
import { PositionCalculator } from '@/components/panels/PositionCalculator';
import { KeyLevelsPanel } from '@/components/panels/KeyLevels';
import { EconomicCalendar } from '@/components/panels/EconomicCalendar';
import { SessionNotepad } from '@/components/panels/SessionNotepad';
import { CorrelationHeatmap } from '@/components/panels/CorrelationHeatmap';
import { TradeJournal } from '@/components/panels/TradeJournal';
import { useMarketStore, useSelectedInstrument, useBarsKey } from '@/stores/marketStore';
import { useMarketData } from '@/hooks/useMarketData';
import { useHistoricalData } from '@/hooks/useHistoricalData';
import { useKeyLevels } from '@/hooks/useKeyLevels';
import { useLayoutPersistence } from '@/hooks/useLayoutPersistence';
import { useBinanceTickers } from '@/hooks/useBinanceTicker';
import { useTwelveDataTickers } from '@/hooks/useTwelveDataTickers';
import { INSTRUMENTS } from '@/lib/utils/instruments';
import { ErrorBoundary } from './ErrorBoundary';

import 'react-grid-layout/css/styles.css';

const DEFAULT_LAYOUTS: ResponsiveLayouts = {
  lg: [
    { i: 'chart', x: 0, y: 0, w: 8, h: 14, minW: 4, minH: 8 },
    { i: 'watchlist', x: 8, y: 0, w: 4, h: 7, minW: 3, minH: 4 },
    { i: 'keyLevels', x: 8, y: 7, w: 4, h: 7, minW: 3, minH: 4 },
    { i: 'posCalc', x: 0, y: 14, w: 4, h: 8, minW: 3, minH: 6 },
    { i: 'journal', x: 4, y: 14, w: 4, h: 8, minW: 3, minH: 5 },
    { i: 'calendar', x: 8, y: 14, w: 4, h: 8, minW: 3, minH: 5 },
    { i: 'notepad', x: 0, y: 22, w: 4, h: 6, minW: 3, minH: 4 },
    { i: 'correlation', x: 4, y: 22, w: 4, h: 6, minW: 3, minH: 4 },
  ],
  md: [
    { i: 'chart', x: 0, y: 0, w: 6, h: 12, minW: 4, minH: 8 },
    { i: 'watchlist', x: 6, y: 0, w: 4, h: 6, minW: 3, minH: 4 },
    { i: 'keyLevels', x: 6, y: 6, w: 4, h: 6, minW: 3, minH: 4 },
    { i: 'posCalc', x: 0, y: 12, w: 5, h: 8, minW: 3, minH: 6 },
    { i: 'journal', x: 5, y: 12, w: 5, h: 8, minW: 3, minH: 5 },
    { i: 'calendar', x: 0, y: 20, w: 5, h: 7, minW: 3, minH: 5 },
    { i: 'notepad', x: 5, y: 20, w: 5, h: 7, minW: 3, minH: 4 },
    { i: 'correlation', x: 0, y: 27, w: 10, h: 6, minW: 3, minH: 4 },
  ],
  sm: [
    { i: 'chart', x: 0, y: 0, w: 6, h: 10, minW: 3, minH: 6 },
    { i: 'watchlist', x: 0, y: 10, w: 6, h: 6, minW: 3, minH: 4 },
    { i: 'keyLevels', x: 0, y: 16, w: 6, h: 6, minW: 3, minH: 4 },
    { i: 'posCalc', x: 0, y: 22, w: 6, h: 8, minW: 3, minH: 6 },
    { i: 'journal', x: 0, y: 30, w: 6, h: 8, minW: 3, minH: 5 },
    { i: 'calendar', x: 0, y: 38, w: 6, h: 7, minW: 3, minH: 5 },
    { i: 'notepad', x: 0, y: 45, w: 6, h: 6, minW: 3, minH: 4 },
    { i: 'correlation', x: 0, y: 51, w: 6, h: 6, minW: 3, minH: 4 },
  ],
};

export function DashboardShell() {
  const instrument = useSelectedInstrument();
  const timeframe = useMarketStore((s) => s.timeframe);
  const key = useBarsKey(instrument.id, timeframe);
  const barsFromStore = useMarketStore((s) => s.bars[key]);
  const bars = useMemo(() => barsFromStore || [], [barsFromStore]);
  const ticker = useMarketStore((s) => s.tickers[instrument.id]);

  // Connect to data sources
  useMarketData(instrument, timeframe);
  const { isConnected } = useBinanceTickers();
  useTwelveDataTickers();

  // Fetch daily bars for all instruments (for key levels + correlation)
  const { dailyBars } = useHistoricalData(instrument);

  // Also fetch daily bars for other instruments (for correlation heatmap)
  const otherInstruments = useMemo(
    () => INSTRUMENTS.filter(i => i.id !== instrument.id),
    [instrument.id],
  );

  return (
    <div className="h-screen flex flex-col bg-background">
      <Header wsConnected={isConnected} />

      <DashboardGrid
        instrument={instrument}
        bars={bars}
        dailyBars={dailyBars}
        ticker={ticker}
        otherInstruments={otherInstruments}
      />
    </div>
  );
}

// Separate component to avoid re-mounting grid on every bar update
function DashboardGrid({
  instrument,
  bars,
  dailyBars,
  ticker,
  otherInstruments,
}: {
  instrument: ReturnType<typeof useSelectedInstrument>;
  bars: import('@/types/market').OHLCVBar[];
  dailyBars: import('@/types/market').OHLCVBar[];
  ticker: import('@/types/market').TickerUpdate | undefined;
  otherInstruments: import('@/types/market').Instrument[];
}) {
  // Compute key levels from actual daily data
  const levels = useKeyLevels(dailyBars, ticker?.price);

  // Layout persistence
  const { layouts, onLayoutChange } = useLayoutPersistence(DEFAULT_LAYOUTS);
  const { width, containerRef } = useContainerWidth({ initialWidth: 1200 });

  // Fetch daily data for other instruments (for correlation)
  for (const inst of otherInstruments) {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useHistoricalData(inst);
  }

  return (
    <div className="flex-1 overflow-auto p-2" ref={containerRef}>
      {width > 0 && (
        <ResponsiveGridLayout
          className="layout"
          width={width}
          layouts={layouts}
          breakpoints={{ lg: 1200, md: 996, sm: 768 }}
          cols={{ lg: 12, md: 10, sm: 6 }}
          rowHeight={30}
          dragConfig={{ handle: '.drag-handle', enabled: true, bounded: false, threshold: 3 }}
          onLayoutChange={onLayoutChange}
          compactor={verticalCompactor}
          margin={[8, 8]}
        >
          <div key="chart">
            <PanelWrapper
              title={`${instrument.id} — ${instrument.displayName}`}
              headerRight={
                <div className="flex items-center gap-2">
                  <ChartToolbar />
                  <TimeframeSelector />
                </div>
              }
            >
              <ErrorBoundary fallback={<div className="p-4 text-xs text-red-400">Chart error</div>}>
                <ChartPanel bars={bars} levels={levels} />
              </ErrorBoundary>
            </PanelWrapper>
          </div>

          <div key="watchlist">
            <PanelWrapper title="Watchlist">
              <ErrorBoundary fallback={<div className="p-4 text-xs text-red-400">Watchlist error</div>}>
                <Watchlist />
              </ErrorBoundary>
            </PanelWrapper>
          </div>

          <div key="keyLevels">
            <PanelWrapper title="Key Levels">
              <ErrorBoundary fallback={<div className="p-4 text-xs text-red-400">Key Levels error</div>}>
                <KeyLevelsPanel levels={levels} currentPrice={ticker?.price} />
              </ErrorBoundary>
            </PanelWrapper>
          </div>

          <div key="posCalc">
            <PanelWrapper title="Position Calculator">
              <ErrorBoundary fallback={<div className="p-4 text-xs text-red-400">Calculator error</div>}>
                <PositionCalculator />
              </ErrorBoundary>
            </PanelWrapper>
          </div>

          <div key="journal">
            <PanelWrapper title="Trade Journal">
              <ErrorBoundary fallback={<div className="p-4 text-xs text-red-400">Journal error</div>}>
                <TradeJournal />
              </ErrorBoundary>
            </PanelWrapper>
          </div>

          <div key="calendar">
            <PanelWrapper title="Economic Calendar">
              <ErrorBoundary fallback={<div className="p-4 text-xs text-red-400">Calendar error</div>}>
                <EconomicCalendar />
              </ErrorBoundary>
            </PanelWrapper>
          </div>

          <div key="notepad">
            <PanelWrapper title="Session Notes">
              <ErrorBoundary fallback={<div className="p-4 text-xs text-red-400">Notepad error</div>}>
                <SessionNotepad />
              </ErrorBoundary>
            </PanelWrapper>
          </div>

          <div key="correlation">
            <PanelWrapper title="Correlation">
              <ErrorBoundary fallback={<div className="p-4 text-xs text-red-400">Correlation error</div>}>
                <CorrelationHeatmap />
              </ErrorBoundary>
            </PanelWrapper>
          </div>
        </ResponsiveGridLayout>
      )}
    </div>
  );
}

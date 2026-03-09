'use client';

import { useRef, useEffect, memo } from 'react';
import {
  createChart,
  createSeriesMarkers,
  type IChartApi,
  type ISeriesApi,
  type ISeriesMarkersPluginApi,
  type CandlestickData,
  type HistogramData,
  type LineData,
  type SeriesMarker,
  type Time,
  ColorType,
  CrosshairMode,
  CandlestickSeries,
  HistogramSeries,
  LineSeries,
} from 'lightweight-charts';
import type { OHLCVBar, KeyLevel } from '@/types/market';
import { computeVWAP } from '@/lib/indicators/vwap';
import { computeStdDevBands } from '@/lib/indicators/stddev';
import { computeVolumeProfile, findPOC, findValueArea } from '@/lib/indicators/volumeProfile';
import { CHART_COLORS, SESSIONS } from '@/lib/constants';
import { useChartStore } from '@/stores/chartStore';

interface ChartContainerProps {
  bars: OHLCVBar[];
  levels?: KeyLevel[];
  width?: number;
  height?: number;
}

function ChartContainerInner({ bars, levels = [], width, height }: ChartContainerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const volumeSeriesRef = useRef<ISeriesApi<'Histogram'> | null>(null);
  const vwapSeriesRef = useRef<ISeriesApi<'Line'> | null>(null);
  const stdDevSeriesRefs = useRef<ISeriesApi<'Line'>[]>([]);
  const pocLineRef = useRef<ISeriesApi<'Line'> | null>(null);
  const vaHighLineRef = useRef<ISeriesApi<'Line'> | null>(null);
  const vaLowLineRef = useRef<ISeriesApi<'Line'> | null>(null);
  const priceLineRefs = useRef<ReturnType<ISeriesApi<'Candlestick'>['createPriceLine']>[]>([]);
  const vpOverlayRef = useRef<HTMLCanvasElement | null>(null);
  const markersPluginRef = useRef<ISeriesMarkersPluginApi<Time> | null>(null);

  const showVWAP = useChartStore((s) => s.showVWAP);
  const showVolume = useChartStore((s) => s.showVolume);
  const showStdDevBands = useChartStore((s) => s.showStdDevBands);
  const showLevels = useChartStore((s) => s.showLevels);
  const showVolumeProfile = useChartStore((s) => s.showVolumeProfile);
  const showSessionHighlight = useChartStore((s) => s.showSessionHighlight);

  // Initialize chart
  useEffect(() => {
    if (!containerRef.current) return;

    const chart = createChart(containerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: CHART_COLORS.background },
        textColor: CHART_COLORS.text,
        fontFamily: 'var(--font-geist-mono)',
        fontSize: 11,
      },
      grid: {
        vertLines: { color: CHART_COLORS.grid },
        horzLines: { color: CHART_COLORS.grid },
      },
      crosshair: { mode: CrosshairMode.Normal },
      rightPriceScale: {
        borderColor: CHART_COLORS.grid,
        scaleMargins: { top: 0.05, bottom: 0.25 },
      },
      timeScale: {
        borderColor: CHART_COLORS.grid,
        timeVisible: true,
        secondsVisible: false,
      },
    });

    // Candlestick series
    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: CHART_COLORS.upCandle,
      downColor: CHART_COLORS.downCandle,
      borderUpColor: CHART_COLORS.upCandle,
      borderDownColor: CHART_COLORS.downCandle,
      wickUpColor: CHART_COLORS.upCandle,
      wickDownColor: CHART_COLORS.downCandle,
    });

    // Volume series
    const volumeSeries = chart.addSeries(HistogramSeries, {
      priceFormat: { type: 'volume' },
      priceScaleId: 'volume',
    });
    chart.priceScale('volume').applyOptions({
      scaleMargins: { top: 0.8, bottom: 0 },
    });

    // VWAP line
    const vwapSeries = chart.addSeries(LineSeries, {
      color: CHART_COLORS.vwap,
      lineWidth: 2,
      priceLineVisible: false,
      lastValueVisible: false,
    });

    // Std dev bands (4 lines)
    const stdDevColors = [
      CHART_COLORS.stdDev1,
      CHART_COLORS.stdDev2,
      CHART_COLORS.stdDev1,
      CHART_COLORS.stdDev2,
    ];
    const stdDevSeries = stdDevColors.map((color) =>
      chart.addSeries(LineSeries, {
        color,
        lineWidth: 1,
        lineStyle: 2,
        priceLineVisible: false,
        lastValueVisible: false,
      }),
    );

    // Volume Profile lines (POC + Value Area)
    const pocLine = chart.addSeries(LineSeries, {
      color: '#f59e0b80',
      lineWidth: 2,
      lineStyle: 0,
      priceLineVisible: false,
      lastValueVisible: false,
    });

    const vaHighLine = chart.addSeries(LineSeries, {
      color: '#3b82f650',
      lineWidth: 1,
      lineStyle: 2,
      priceLineVisible: false,
      lastValueVisible: false,
    });

    const vaLowLine = chart.addSeries(LineSeries, {
      color: '#3b82f650',
      lineWidth: 1,
      lineStyle: 2,
      priceLineVisible: false,
      lastValueVisible: false,
    });

    chartRef.current = chart;
    candleSeriesRef.current = candleSeries;
    volumeSeriesRef.current = volumeSeries;
    vwapSeriesRef.current = vwapSeries;
    stdDevSeriesRefs.current = stdDevSeries;
    pocLineRef.current = pocLine;
    vaHighLineRef.current = vaHighLine;
    vaLowLineRef.current = vaLowLine;

    // Create VP overlay canvas
    const canvas = document.createElement('canvas');
    canvas.style.position = 'absolute';
    canvas.style.top = '0';
    canvas.style.right = '0';
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = '2';
    containerRef.current.style.position = 'relative';
    containerRef.current.appendChild(canvas);
    vpOverlayRef.current = canvas;

    return () => {
      chart.remove();
      chartRef.current = null;
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    };
  }, []);

  // Resize
  useEffect(() => {
    if (!chartRef.current || !containerRef.current) return;

    const w = width || containerRef.current.clientWidth;
    const h = height || containerRef.current.clientHeight;
    chartRef.current.applyOptions({ width: w, height: h });

    // Resize VP overlay canvas
    if (vpOverlayRef.current) {
      vpOverlayRef.current.width = w;
      vpOverlayRef.current.height = h;
      vpOverlayRef.current.style.width = `${w}px`;
      vpOverlayRef.current.style.height = `${h}px`;
    }

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: ow, height: oh } = entry.contentRect;
        chartRef.current?.applyOptions({ width: ow, height: oh });
        if (vpOverlayRef.current) {
          vpOverlayRef.current.width = ow;
          vpOverlayRef.current.height = oh;
          vpOverlayRef.current.style.width = `${ow}px`;
          vpOverlayRef.current.style.height = `${oh}px`;
        }
      }
    });

    if (!width && !height) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, [width, height]);

  // Update data
  useEffect(() => {
    if (!candleSeriesRef.current || bars.length === 0) return;

    const candleData: CandlestickData[] = bars.map((b) => ({
      time: b.time as Time,
      open: b.open,
      high: b.high,
      low: b.low,
      close: b.close,
    }));

    const volumeData: HistogramData[] = bars.map((b) => ({
      time: b.time as Time,
      value: b.volume,
      color: b.close >= b.open ? CHART_COLORS.upCandle + '40' : CHART_COLORS.downCandle + '40',
    }));

    candleSeriesRef.current.setData(candleData);

    if (showVolume && volumeSeriesRef.current) {
      volumeSeriesRef.current.setData(volumeData);
    }

    // VWAP
    if (showVWAP && vwapSeriesRef.current) {
      const vwapData = computeVWAP(bars);
      const lineData: LineData[] = vwapData.map((v) => ({
        time: v.time as Time,
        value: v.value,
      }));
      vwapSeriesRef.current.setData(lineData);

      // Std dev bands
      if (showStdDevBands && stdDevSeriesRefs.current.length === 4) {
        const bands = computeStdDevBands(bars, vwapData);
        const bandData = [bands.upper1, bands.upper2, bands.lower1, bands.lower2];
        bandData.forEach((band, i) => {
          const data: LineData[] = band.map((v) => ({
            time: v.time as Time,
            value: v.value,
          }));
          stdDevSeriesRefs.current[i]?.setData(data);
        });
      }
    }

    // Volume Profile (POC + Value Area as lines spanning chart)
    if (showVolumeProfile && pocLineRef.current && vaHighLineRef.current && vaLowLineRef.current) {
      const profile = computeVolumeProfile(bars);
      const poc = findPOC(profile);
      const va = findValueArea(profile);
      const firstTime = bars[0].time as Time;
      const lastTime = bars[bars.length - 1].time as Time;

      if (poc) {
        pocLineRef.current.setData([
          { time: firstTime, value: poc.priceLevel },
          { time: lastTime, value: poc.priceLevel },
        ]);
      }

      vaHighLineRef.current.setData([
        { time: firstTime, value: va.high },
        { time: lastTime, value: va.high },
      ]);
      vaLowLineRef.current.setData([
        { time: firstTime, value: va.low },
        { time: lastTime, value: va.low },
      ]);

      // Draw volume profile histogram overlay on canvas
      drawVolumeProfileOverlay(bars, profile);
    } else {
      // Clear VP lines if disabled
      pocLineRef.current?.setData([]);
      vaHighLineRef.current?.setData([]);
      vaLowLineRef.current?.setData([]);
      clearVPOverlay();
    }

    // Levels
    if (showLevels && candleSeriesRef.current) {
      priceLineRefs.current.forEach((pl) => {
        try {
          candleSeriesRef.current?.removePriceLine(pl);
        } catch { /* ignore */ }
      });
      priceLineRefs.current = [];

      levels.forEach((level) => {
        const priceLine = candleSeriesRef.current!.createPriceLine({
          price: level.price,
          color: level.color,
          lineWidth: 1,
          lineStyle: 2,
          axisLabelVisible: true,
          title: level.label,
        });
        priceLineRefs.current.push(priceLine);
      });
    }

    // Session highlight markers via background coloring on time axis
    // We add session background using canvas overlay
    if (showSessionHighlight) {
      drawSessionHighlights(bars);
    }

    // Fit content on first load
    chartRef.current?.timeScale().fitContent();
  }, [bars, levels, showVWAP, showVolume, showStdDevBands, showLevels, showVolumeProfile, showSessionHighlight]);

  // Volume Profile overlay drawing
  const drawVolumeProfileOverlay = (barsData: OHLCVBar[], profile: ReturnType<typeof computeVolumeProfile>) => {
    const canvas = vpOverlayRef.current;
    const chart = chartRef.current;
    if (!canvas || !chart || !candleSeriesRef.current || profile.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const maxVol = Math.max(...profile.map(b => b.volume));
    if (maxVol <= 0) return;

    const poc = findPOC(profile);
    const maxBarWidth = Math.min(canvas.width * 0.15, 120); // Cap at 15% of chart width or 120px

    const priceScale = chart.priceScale('right');
    if (!priceScale) return;

    for (const bucket of profile) {
      try {
        const yTop = candleSeriesRef.current.priceToCoordinate(bucket.priceHigh);
        const yBottom = candleSeriesRef.current.priceToCoordinate(bucket.priceLow);

        if (yTop === null || yBottom === null) continue;

        const barWidth = (bucket.volume / maxVol) * maxBarWidth;
        const barHeight = Math.max(Math.abs(yBottom - yTop), 1);
        const y = Math.min(yTop, yBottom);

        // Position from right edge (before price scale)
        const x = canvas.width - barWidth - 55; // 55px offset for price scale

        const isPOC = poc && bucket.priceLevel === poc.priceLevel;

        if (isPOC) {
          ctx.fillStyle = 'rgba(245, 158, 11, 0.35)';
        } else {
          ctx.fillStyle = 'rgba(99, 102, 241, 0.20)';
        }

        ctx.fillRect(x, y, barWidth, barHeight);

        // Thin border
        ctx.strokeStyle = isPOC ? 'rgba(245, 158, 11, 0.5)' : 'rgba(99, 102, 241, 0.3)';
        ctx.lineWidth = 0.5;
        ctx.strokeRect(x, y, barWidth, barHeight);
      } catch {
        // priceToCoordinate can throw if price is out of range
      }
    }
  };

  const clearVPOverlay = () => {
    const canvas = vpOverlayRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
  };

  // Session highlight background drawing
  const drawSessionHighlights = (barsData: OHLCVBar[]) => {
    if (!chartRef.current || !candleSeriesRef.current || barsData.length === 0) return;

    const markers: SeriesMarker<Time>[] = [];
    const sessionEntries = Object.entries(SESSIONS);
    const seenSessions = new Set<string>();

    for (const bar of barsData) {
      const date = new Date(bar.time * 1000);
      const utcHour = date.getUTCHours();
      const utcMinute = date.getUTCMinutes();

      // Mark session opens (within first 5 minutes of session start)
      for (const [id, session] of sessionEntries) {
        if (utcHour === session.start && utcMinute < 5) {
          const dayKey = `${id}_${date.getUTCDate()}`;
          if (!seenSessions.has(dayKey)) {
            seenSessions.add(dayKey);
            markers.push({
              time: bar.time as Time,
              position: 'belowBar',
              shape: 'circle',
              color: session.textColor,
              text: session.label.charAt(0),
              size: 0.5,
            });
          }
        }
      }
    }

    if (markers.length > 0) {
      markers.sort((a, b) => (a.time as number) - (b.time as number));
      // Use v5 createSeriesMarkers API
      if (markersPluginRef.current) {
        markersPluginRef.current.setMarkers(markers);
      } else {
        markersPluginRef.current = createSeriesMarkers(candleSeriesRef.current, markers);
      }
    }
  };

  // Toggle visibility
  useEffect(() => {
    vwapSeriesRef.current?.applyOptions({ visible: showVWAP });
  }, [showVWAP]);

  useEffect(() => {
    volumeSeriesRef.current?.applyOptions({ visible: showVolume });
  }, [showVolume]);

  useEffect(() => {
    stdDevSeriesRefs.current.forEach((s) => {
      s.applyOptions({ visible: showStdDevBands && showVWAP });
    });
  }, [showStdDevBands, showVWAP]);

  useEffect(() => {
    pocLineRef.current?.applyOptions({ visible: showVolumeProfile });
    vaHighLineRef.current?.applyOptions({ visible: showVolumeProfile });
    vaLowLineRef.current?.applyOptions({ visible: showVolumeProfile });
    if (!showVolumeProfile) clearVPOverlay();
  }, [showVolumeProfile]);

  // Re-render VP overlay on chart scroll, zoom etc.
  useEffect(() => {
    const chart = chartRef.current;
    if (!chart || !showVolumeProfile) return;

    const handler = () => {
      if (bars.length > 0 && showVolumeProfile) {
        const profile = computeVolumeProfile(bars);
        drawVolumeProfileOverlay(bars, profile);
      }
    };

    chart.timeScale().subscribeVisibleLogicalRangeChange(handler);

    return () => {
      chart.timeScale().unsubscribeVisibleLogicalRangeChange(handler);
    };
  }, [bars, showVolumeProfile]);

  return (
    <div ref={containerRef} className="w-full h-full min-h-[300px]" />
  );
}

export const ChartPanel = memo(ChartContainerInner);

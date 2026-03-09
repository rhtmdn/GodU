'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { calculatePositionSize, type PositionSizeResult } from '@/lib/utils/positionSize';
import { useMarketStore } from '@/stores/marketStore';
import { INSTRUMENTS } from '@/lib/utils/instruments';
import { formatPrice } from '@/lib/utils/formatters';

export function PositionCalculator() {
  const selectedId = useMarketStore((s) => s.selectedInstrumentId);
  const ticker = useMarketStore((s) => s.tickers[s.selectedInstrumentId]);

  const [accountSize, setAccountSize] = useState('10000');
  const [riskPercent, setRiskPercent] = useState('1');
  const [entryPrice, setEntryPrice] = useState('');
  const [stopLoss, setStopLoss] = useState('');
  const [takeProfit, setTakeProfit] = useState('');
  const [result, setResult] = useState<PositionSizeResult | null>(null);

  const calculate = () => {
    const entry = parseFloat(entryPrice) || (ticker?.price ?? 0);
    const sl = parseFloat(stopLoss);
    const tp = parseFloat(takeProfit) || undefined;

    if (!entry || !sl) return;

    const res = calculatePositionSize(
      parseFloat(accountSize),
      parseFloat(riskPercent),
      entry,
      sl,
      tp,
    );
    setResult(res);
  };

  // Auto-fill entry price from ticker
  const autoFillEntry = () => {
    if (ticker) setEntryPrice(ticker.price.toString());
  };

  return (
    <div className="p-3 space-y-3 text-xs">
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-muted-foreground block mb-1">Account Size ($)</label>
          <Input
            value={accountSize}
            onChange={(e) => setAccountSize(e.target.value)}
            className="h-7 text-xs font-mono"
            type="number"
          />
        </div>
        <div>
          <label className="text-muted-foreground block mb-1">Risk (%)</label>
          <Input
            value={riskPercent}
            onChange={(e) => setRiskPercent(e.target.value)}
            className="h-7 text-xs font-mono"
            type="number"
            step="0.5"
          />
        </div>
      </div>

      <div>
        <label className="text-muted-foreground block mb-1">
          Entry Price
          {ticker && (
            <button onClick={autoFillEntry} className="ml-2 text-primary hover:underline">
              ({formatPrice(ticker.price, INSTRUMENTS.find(i => i.id === selectedId)?.decimals)})
            </button>
          )}
        </label>
        <Input
          value={entryPrice}
          onChange={(e) => setEntryPrice(e.target.value)}
          className="h-7 text-xs font-mono"
          type="number"
          placeholder="Entry price"
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-muted-foreground block mb-1">Stop Loss</label>
          <Input
            value={stopLoss}
            onChange={(e) => setStopLoss(e.target.value)}
            className="h-7 text-xs font-mono"
            type="number"
            placeholder="SL price"
          />
        </div>
        <div>
          <label className="text-muted-foreground block mb-1">Take Profit</label>
          <Input
            value={takeProfit}
            onChange={(e) => setTakeProfit(e.target.value)}
            className="h-7 text-xs font-mono"
            type="number"
            placeholder="TP price"
          />
        </div>
      </div>

      <Button onClick={calculate} size="sm" className="w-full h-7 text-xs">
        Calculate
      </Button>

      {result && (
        <div className="bg-accent/50 rounded p-2 space-y-1 font-mono">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Units:</span>
            <span>{result.units.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Lots:</span>
            <span>{result.lots.toFixed(4)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Risk $:</span>
            <span className="text-red-400">${result.riskAmount.toFixed(2)}</span>
          </div>
          {result.rewardAmount > 0 && (
            <>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Reward $:</span>
                <span className="text-green-400">${result.rewardAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">R:R:</span>
                <span>1:{result.riskRewardRatio.toFixed(2)}</span>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

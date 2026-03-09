export interface PositionSizeResult {
  units: number;
  lots: number;
  riskAmount: number;
  rewardAmount: number;
  riskRewardRatio: number;
}

export function calculatePositionSize(
  accountSize: number,
  riskPercent: number,
  entryPrice: number,
  stopLossPrice: number,
  takeProfitPrice?: number,
): PositionSizeResult {
  const riskAmount = accountSize * (riskPercent / 100);
  const stopDistance = Math.abs(entryPrice - stopLossPrice);
  const units = stopDistance > 0 ? riskAmount / stopDistance : 0;
  const lots = units / 100; // Standard lot = 100 units for forex

  let rewardAmount = 0;
  let riskRewardRatio = 0;
  if (takeProfitPrice) {
    const rewardDistance = Math.abs(takeProfitPrice - entryPrice);
    rewardAmount = units * rewardDistance;
    riskRewardRatio = stopDistance > 0 ? rewardDistance / stopDistance : 0;
  }

  return { units, lots, riskAmount, rewardAmount, riskRewardRatio };
}

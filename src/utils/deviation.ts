import type { PowerCurve, WeatherNote, DeviationEvent, MaintenanceTask, Severity } from '../types';

export function calculateDeviationRate(expected: number, actual: number): number {
  if (expected === 0) return 0;
  return Math.round(((actual - expected) / expected) * 10000) / 100;
}

export function groupDeviationByArray(curves: PowerCurve[]): Record<string, {
  totalExpected: number;
  totalActual: number;
  avgDeviationRate: number;
  curveCount: number;
}> {
  const groups: Record<string, {
    totalExpected: number;
    totalActual: number;
    deviationRates: number[];
    curveCount: number;
  }> = {};

  curves.forEach(curve => {
    if (!groups[curve.arrayId]) {
      groups[curve.arrayId] = {
        totalExpected: 0,
        totalActual: 0,
        deviationRates: [],
        curveCount: 0
      };
    }
    groups[curve.arrayId].totalExpected += curve.expectedOutput;
    groups[curve.arrayId].totalActual += curve.actualOutput;
    groups[curve.arrayId].deviationRates.push(curve.deviationRate);
    groups[curve.arrayId].curveCount += 1;
  });

  const result: Record<string, {
    totalExpected: number;
    totalActual: number;
    avgDeviationRate: number;
    curveCount: number;
  }> = {};

  Object.entries(groups).forEach(([arrayId, data]) => {
    const avgDeviation = data.deviationRates.reduce((a, b) => a + b, 0) / data.deviationRates.length;
    result[arrayId] = {
      totalExpected: Math.round(data.totalExpected * 100) / 100,
      totalActual: Math.round(data.totalActual * 100) / 100,
      avgDeviationRate: Math.round(avgDeviation * 100) / 100,
      curveCount: data.curveCount
    };
  });

  return result;
}

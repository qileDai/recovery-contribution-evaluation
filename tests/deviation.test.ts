import { describe, it, expect } from 'vitest';
import { calculateDeviationRate, groupDeviationByArray } from '../src/utils/deviation';
import type { PowerCurve } from '../src/types';

describe('Deviation Calculation', () => {
  it('should calculate deviation rate correctly', () => {
    const result = calculateDeviationRate(1000, 800);
    expect(result).toBe(-20);
  });

  it('should return 0 when expected is 0', () => {
    const result = calculateDeviationRate(0, 100);
    expect(result).toBe(0);
  });

  it('should handle positive deviation', () => {
    const result = calculateDeviationRate(1000, 1200);
    expect(result).toBe(20);
  });
});

describe('Array Grouping', () => {
  it('should group curves by array ID', () => {
    const curves: PowerCurve[] = [
      { id: '1', date: '2024-01-01', arrayId: 'A', arrayName: 'A区', expectedOutput: 1000, actualOutput: 800, deviationRate: -20, peakHour: 12, curveData: [], status: 'normal', lastUpdateTime: '', createTime: '' },
      { id: '2', date: '2024-01-01', arrayId: 'A', arrayName: 'A区', expectedOutput: 1000, actualOutput: 900, deviationRate: -10, peakHour: 12, curveData: [], status: 'normal', lastUpdateTime: '', createTime: '' },
      { id: '3', date: '2024-01-01', arrayId: 'B', arrayName: 'B区', expectedOutput: 500, actualOutput: 400, deviationRate: -20, peakHour: 12, curveData: [], status: 'normal', lastUpdateTime: '', createTime: '' }
    ];
    const result = groupDeviationByArray(curves);
    expect(Object.keys(result)).toHaveLength(2);
    expect(result['A'].curveCount).toBe(2);
    expect(result['B'].curveCount).toBe(1);
  });
});

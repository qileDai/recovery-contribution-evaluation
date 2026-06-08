import { describe, it, expect } from 'vitest';
import { calculateRecoveryAmount, calculateRecoveryRate, calculateRecoveryFromTask } from '../src/utils/recovery';

describe('Recovery Calculation', () => {
  it('should calculate recovery amount correctly', () => {
    const result = calculateRecoveryAmount(800, 1200);
    expect(result).toBe(400);
  });

  it('should calculate recovery rate correctly', () => {
    const result = calculateRecoveryRate(400, 800);
    expect(result).toBe(50);
  });

  it('should handle zero expected output', () => {
    const result = calculateRecoveryAmount(0, 100);
    expect(result).toBe(100);
  });

  it('should calculate recovery from task', () => {
    const task = {
      id: '1',
      taskCode: 'T001',
      name: '测试任务',
      type: 'inverter_fix' as const,
      priority: 'high' as const,
      arrayId: 'A',
      arrayName: 'A区',
      assignee: '张三',
      estimatedHours: 10,
      notes: '',
      status: 'completed' as const,
      lastUpdateTime: '',
      createTime: ''
    };
    const result = calculateRecoveryFromTask(task, 800, 1200);
    expect(result.recoveryAmount).toBe(400);
    expect(result.recoveryRate).toBe(40);
    expect(result.evaluation).toBe('poor');
  });
});

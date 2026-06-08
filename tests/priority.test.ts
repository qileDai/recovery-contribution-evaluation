import { describe, it, expect } from 'vitest';
import { getPriorityLabel, getEventTypeLabel, getStatusLabel, sortByPriority } from '../src/utils/priority';
import type { DeviationEvent } from '../src/types';

describe('Priority Utils', () => {
  it('should return correct priority label', () => {
    expect(getPriorityLabel('critical')).toBe('紧急');
    expect(getPriorityLabel('high')).toBe('高');
    expect(getPriorityLabel('medium')).toBe('中');
    expect(getPriorityLabel('low')).toBe('低');
  });

  it('should return correct event type label', () => {
    expect(getEventTypeLabel('offline')).toBe('逆变器离线');
    expect(getEventTypeLabel('power_drop')).toBe('功率骤降');
    expect(getEventTypeLabel('efficiency_low')).toBe('组件低效');
    expect(getEventTypeLabel('curtailed')).toBe('限电');
  });

  it('should return correct status label', () => {
    expect(getStatusLabel('pending')).toBe('待处理');
    expect(getStatusLabel('processing')).toBe('处理中');
    expect(getStatusLabel('resolved')).toBe('已解决');
    expect(getStatusLabel('closed')).toBe('已关闭');
  });

  it('should sort events by priority', () => {
    const events: DeviationEvent[] = [
      { id: '1', eventCode: 'E001', timeWindow: { start: '', end: '' }, arrayId: 'A', arrayName: 'A区', inverterId: 'I1', inverterName: 'INV1', deviationType: 'power_drop', severity: 'low', expectedLoss: 100, actualLoss: 80, attribution: 'device', status: 'pending', lastUpdateTime: '', createTime: '' },
      { id: '2', eventCode: 'E002', timeWindow: { start: '', end: '' }, arrayId: 'A', arrayName: 'A区', inverterId: 'I1', inverterName: 'INV1', deviationType: 'offline', severity: 'critical', expectedLoss: 1000, actualLoss: 1000, attribution: 'device', status: 'pending', lastUpdateTime: '', createTime: '' },
      { id: '3', eventCode: 'E003', timeWindow: { start: '', end: '' }, arrayId: 'B', arrayName: 'B区', inverterId: 'I2', inverterName: 'INV2', deviationType: 'efficiency_low', severity: 'medium', expectedLoss: 500, actualLoss: 300, attribution: 'weather', status: 'pending', lastUpdateTime: '', createTime: '' }
    ];
    const sorted = sortByPriority(events);
    expect(sorted[0].severity).toBe('critical');
    expect(sorted[1].severity).toBe('medium');
    expect(sorted[2].severity).toBe('low');
  });
});
